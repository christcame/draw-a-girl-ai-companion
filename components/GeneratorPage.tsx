
import React, { useState, useEffect, useCallback } from 'react';
import { DiceConfig, DiceRolls, GeneratedImage, Message, LoadingStates, GeneratedContent, VideoGenerationStatus } from '../types';
import * as aiService from '../services/aiService';
import { IMGBB_API_KEY, MAX_PROMPT_HISTORY } from '../constants';
import MessageBox from './MessageBox';
import DiceDisplay from './DiceDisplay';
import DiceAnimation from './DiceAnimation';
import ActionButton from './ActionButton';
import ContentSection from './ContentSection';

import { db } from '../services/db';

interface GeneratorPageProps {
  diceConfig: DiceConfig;
  initialState: {
    id: number | null;
    prompt: string;
    images: GeneratedImage[];
    rolls: DiceRolls | null;
    content: GeneratedContent;
  };
  onStateChange: (state: {
    id: number | null;
    prompt: string;
    images: GeneratedImage[];
    rolls: DiceRolls | null;
    content: GeneratedContent;
  }) => void;
  onSwitchToSettings: () => void;
  onSwitchToGallery: () => void;
}

const GeneratorPage: React.FC<GeneratorPageProps> = ({ diceConfig, initialState, onStateChange, onSwitchToSettings, onSwitchToGallery }) => {
  const [diceRolls, setDiceRolls] = useState<DiceRolls | null>(initialState.rolls);
  const [lastGeneratedPrompt, setLastGeneratedPrompt] = useState<string>(initialState.prompt);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>(initialState.images);
  const [imgbbLinks, setImgbbLinks] = useState<Record<number, string>>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingStates, setLoadingStates] = useState<LoadingStates>({
    isGeneratingImages: false, isRewritingPrompt: false, isGeneratingStory: false, isGeneratingTraits: false, isGeneratingDetails: false, isGeneratingDialogue: false, isGeneratingSocial: false, isGeneratingVideo: false, isGeneratingPoem: false,
  });
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent>(initialState.content);
  const [activeEntryId, setActiveEntryId] = useState<number | null>(initialState.id);
  const [selectedFullscreenImage, setSelectedFullscreenImage] = useState<string | null>(null);
  const pollingRef = React.useRef<number | null>(null);

  // Sync state to parent for persistence
  useEffect(() => {
    onStateChange({
        id: activeEntryId,
        prompt: lastGeneratedPrompt,
        images: generatedImages,
        rolls: diceRolls,
        content: generatedContent
    });
  }, [activeEntryId, lastGeneratedPrompt, generatedImages, diceRolls, generatedContent, onStateChange]);

  // Handle video task restoration
  useEffect(() => {
    if (activeEntryId && !generatedContent.videoUrl && !loadingStates.isGeneratingVideo) {
        const checkPendingVideo = async () => {
            const entry = await db.generations.get(activeEntryId);
            if (entry?.videoTaskId && !generatedContent.videoUrl) {
                console.log("Restoring background video task:", entry.videoTaskId);
                startPolling(entry.videoTaskId);
            }
        };
        checkPendingVideo();
    }
  }, [activeEntryId]);

  // No longer need localStorage history here as we have the Gallery
  const saveToDb = async (prompt: string, images: GeneratedImage[], rolls: DiceRolls) => {
    if (!images || images.length === 0) return;
    try {
        const id = await db.generations.add({
            timestamp: Date.now(),
            prompt,
            images,
            diceRolls: rolls,
            content: { story: '', traits: '', details: [], dialogue: '', social: '', videoUrl: '', poem: '' }
        });
        setActiveEntryId(id as number);
    } catch (e) {
        console.error("Failed to save to DB", e);
    }
  };

  const isAnythingLoading = Object.values(loadingStates).some(Boolean);

  const addMessage = useCallback((text: string, type: 'info' | 'error' = 'info') => {
    const id = Date.now();
    setMessages(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setMessages(prev => prev.filter(m => m.id !== id));
    }, 7000);
  }, []);

  const rollDiceAndSet = useCallback(() => {
    const getRandomItem = (arr: string[]) => arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : 'N/A';
    const rolls: DiceRolls = {
      selectedHair: getRandomItem(diceConfig.hairColors),
      selectedHairStyle: getRandomItem(diceConfig.hairStyles),
      selectedBuild: getRandomItem(diceConfig.builds),
      selectedOutfit: getRandomItem(diceConfig.outfits),
      selectedAccessories: getRandomItem(diceConfig.accessories),
      selectedTattoos: getRandomItem(diceConfig.tattoos),
      selectedHeight: getRandomItem(diceConfig.heights),
      selectedActivity: getRandomItem(diceConfig.activities),
      selectedDimensions: getRandomItem(diceConfig.imageDimensions),
      selectedPhotoType: getRandomItem(diceConfig.photoTypes),
      selectedVariations: 4,
    };
    setDiceRolls(rolls);
    return rolls;
  }, [diceConfig]);

  useEffect(() => {
    if (!diceRolls) {
        rollDiceAndSet();
    }
  }, [rollDiceAndSet, diceRolls]);

  const clearPreviousContent = () => {
    setGeneratedImages([]);
    setImgbbLinks({});
    setGeneratedContent({ story: '', traits: '', details: [], dialogue: '', social: '', videoUrl: '', poem: ''});
  };
  
  const performImageGeneration = useCallback(async (useLastPrompt = false) => {
    clearPreviousContent();
    setLoadingStates(prev => ({ ...prev, isGeneratingImages: true }));
    addMessage('Rolling the dice...');

    let currentPrompt: string;
    let currentRolls: DiceRolls;

    if (useLastPrompt && lastGeneratedPrompt) {
        currentPrompt = lastGeneratedPrompt;
        currentRolls = diceRolls || rollDiceAndSet();
    } else {
        currentRolls = rollDiceAndSet();
        currentPrompt = aiService.constructFinalPrompt(currentRolls);
    }
    
    setLastGeneratedPrompt(currentPrompt);

    let attempts = 0;
    const maxAttempts = 3;
    let success = false;

    while (attempts < maxAttempts && !success) {
      try {
          // Always request 4 variations now as per user request
          const imageBytesArray = await aiService.generateImages(currentPrompt, 4);
          const newImages = imageBytesArray.map((bytes, index) => {
              const filename = `dag_${Date.now()}_${index + 1}.png`;
              return { url: `data:image/png;base64,${bytes}`, filename };
          });

          setGeneratedImages(newImages);
          addMessage(`Success! ${newImages.length} image(s) generated.`, 'info');
          await saveToDb(currentPrompt, newImages, currentRolls);
          success = true;
      } catch (error) {
          const errorMsg = error instanceof Error ? error.message.toLowerCase() : '';
          const isFilterError = errorMsg.includes('filter') || errorMsg.includes('safety') || errorMsg.includes('policy') || errorMsg.includes('sensitive') || errorMsg.includes('unsafe');
          
          attempts++;
          if (isFilterError && attempts < maxAttempts) {
              addMessage(`Content filter hit. Sanitizing and retrying (Attempt ${attempts + 1}/${maxAttempts})...`, 'info');
              try {
                  currentPrompt = await aiService.sanitizePrompt(currentPrompt);
                  setLastGeneratedPrompt(currentPrompt);
              } catch (sanitizeError) {
                  console.error('Error sanitizing prompt:', sanitizeError);
                  // If sanitization fails, just re-throw original error
                  throw error;
              }
          } else {
              console.error('Error generating image:', error);
              addMessage(error instanceof Error ? error.message : 'An unknown error occurred.', 'error');
              break; // Stop retrying on non-filter errors or max attempts reached
          }
      }
    }

    setLoadingStates(prev => ({ ...prev, isGeneratingImages: false }));
  }, [lastGeneratedPrompt, diceRolls, addMessage, rollDiceAndSet, generatedContent, activeEntryId]);

  const handleRewriteAndGenerate = async () => {
    if (!lastGeneratedPrompt) {
        addMessage('Roll the dice first!', 'error');
        return;
    }
    setLoadingStates(prev => ({ ...prev, isRewritingPrompt: true }));
    addMessage('AI is refining your prompt...');
    try {
        const improvedPrompt = await aiService.rewritePrompt(lastGeneratedPrompt);
        addMessage('Prompt improved! Generating new images...', 'info');
        setLastGeneratedPrompt(improvedPrompt);
        await performImageGeneration(true);
    } catch (error) {
        console.error('Error rewriting prompt:', error);
        addMessage(error instanceof Error ? error.message : 'Failed to rewrite prompt.', 'error');
    } finally {
        setLoadingStates(prev => ({...prev, isRewritingPrompt: false}));
    }
  }

  const handleGenerateContent = async (
    key: keyof LoadingStates,
    contentKey: keyof GeneratedContent,
    generatorFn: (prompt: string, context?: string) => Promise<any>,
    loadingText: string
  ) => {
      if (!lastGeneratedPrompt) {
          addMessage(`Generate a character first!`, 'error');
          return;
      }
      setLoadingStates(prev => ({...prev, [key]: true}));
      addMessage(loadingText);
      try {
          let context = '';
          if (contentKey === 'social') {
              context = [generatedContent.story, generatedContent.traits, generatedContent.details.map(d => `${d.name}: ${d.briefOccupation}`).join(', ')].filter(Boolean).join(' ');
          }
          const result = await generatorFn(lastGeneratedPrompt, context);
          setGeneratedContent(prev => {
              const newContent = {...prev, [contentKey]: result};
              // Save update to DB inside the functional update or immediately after
              if (activeEntryId) {
                  db.generations.update(activeEntryId, { content: newContent });
              }
              return newContent;
          });
      } catch (error) {
          console.error(`Error generating ${contentKey}:`, error);
          addMessage(error instanceof Error ? error.message : `Failed to generate ${contentKey}.`, 'error');
      } finally {
          setLoadingStates(prev => ({...prev, [key]: false}));
      }
  };

  const startPolling = (taskId: string) => {
    setLoadingStates(prev => ({...prev, isGeneratingVideo: true}));
    const maxPolls = 60;
    let polls = 0;
    
    const poll = async () => {
        polls++;
        if (polls >= maxPolls) {
            setLoadingStates(prev => ({...prev, isGeneratingVideo: false}));
            addMessage('Video generation timed out.', 'error');
            return;
        }

        try {
            const status = await aiService.checkVideoGenerationStatus(taskId);
            if (status.done) {
                setLoadingStates(prev => ({...prev, isGeneratingVideo: false}));
                if (status.downloadUrl) {
                    setGeneratedContent(prev => {
                        const newContent = {...prev, videoUrl: status.downloadUrl!};
                        if (activeEntryId) {
                            db.generations.update(activeEntryId, { content: newContent, videoTaskId: undefined });
                        }
                        return newContent;
                    });
                    addMessage('Cinematic Video Ready!', 'info');
                } else {
                    addMessage(status.error || 'Generation failed.', 'error');
                    if (activeEntryId) {
                        db.generations.update(activeEntryId, { videoTaskId: undefined });
                    }
                }
            } else {
                pollingRef.current = window.setTimeout(poll, 7000);
            }
        } catch (err) {
            setLoadingStates(prev => ({...prev, isGeneratingVideo: false}));
            addMessage('Error checking status.', 'error');
            console.error("Polling error:", err);
        }
    };

    pollingRef.current = window.setTimeout(poll, 5000);
  };

  const handleGenerateVideo = async (imageBase64?: string) => {
    if (!lastGeneratedPrompt) {
        addMessage('Roll the dice first!', 'error');
        return;
    }
    setLoadingStates(prev => ({...prev, isGeneratingVideo: true}));
    addMessage(imageBase64 ? 'Creating cinematic animation...' : 'Drafting AI Video Reel...');
    
    try {
        let taskId: string;
        if (imageBase64) {
            taskId = await aiService.startImageToVideoGeneration(lastGeneratedPrompt, imageBase64);
        } else {
            taskId = await aiService.startVideoGeneration(lastGeneratedPrompt);
        }
        
        if (activeEntryId) {
            await db.generations.update(activeEntryId, { videoTaskId: taskId });
        }
        
        startPolling(taskId);

    } catch (error) {
        console.error('Error starting video:', error);
        setLoadingStates(prev => ({...prev, isGeneratingVideo: false}));
        addMessage(error instanceof Error ? error.message : 'Failed to start video.', 'error');
    }
  };

  const downloadImage = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    addMessage(`${filename} downloaded!`);
  };

  const uploadToImgBB = async (url: string, index: number) => {
    if (!IMGBB_API_KEY || IMGBB_API_KEY.includes("YOUR_")) {
        addMessage('ImgBB API Key is missing.', 'error');
        return;
    }
    const base64Data = url.split(',')[1];
    if (!base64Data) return;

    addMessage(`Uploading image ${index + 1}...`);
    try {
        const formData = new FormData();
        formData.append('key', IMGBB_API_KEY);
        formData.append('image', base64Data);

        const response = await fetch('https://api.imgbb.com/1/upload', { method: 'POST', body: formData });
        const result = await response.json();

        if (result.success) {
            setImgbbLinks(prev => ({...prev, [index]: result.data.url}));
            addMessage(`Image ${index + 1} uploaded!`, 'info');
        } else {
            throw new Error(result.error?.message || 'Upload failed');
        }
    } catch (error) {
        console.error('Error uploading to ImgBB:', error);
        addMessage(error instanceof Error ? error.message : 'Upload failed.', 'error');
    }
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(lastGeneratedPrompt)
      .then(() => addMessage('Prompt copied!'))
      .catch(() => addMessage('Copy failed.', 'error'));
  };

  // No longer need inline ActionButton as it is now imported.


  // History view is now the GalleryPage, so this block is removed.

  return (
    <div className="w-full max-w-2xl mx-auto bg-white p-6 sm:p-10 rounded-3xl shadow-2xl text-center border-t-8 border-[#E05A32]">
      <MessageBox messages={messages} onDismiss={(id) => setMessages(prev => prev.filter(m => m.id !== id))} />
      
      <div className="relative group">
        <img 
          src="https://raw.githubusercontent.com/ToughFootJpg/DAG/5f212655ce80ba92522f6ad5bf1e257ba937551e/dag-logo.png" 
          alt="Draw-A-Girl Logo" 
          className="mx-auto mb-8 w-full max-w-[300px] hover:scale-105 transition-transform duration-500 drop-shadow-2xl"
        />
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-[#E05A32] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">Premium AI Generator</div>
      </div>
      
      <DiceDisplay rolls={diceRolls} />

      <div className="mt-8 space-y-4">
        <ActionButton 
            disabled={loadingStates.isGeneratingImages}
            onClick={() => performImageGeneration()} 
            className="text-xl py-5 shadow-[0_8px_0_rgb(194,79,42)] active:shadow-none active:translate-y-1 transition-all"
        >
            Roll The Dice! 🎲
        </ActionButton>
        
        <div className="grid grid-cols-2 gap-3">
          <button 
              onClick={onSwitchToSettings} 
              className="bg-[#4D2C2C] hover:bg-[#3A1F1F] text-[#E1AF6A] font-bold py-3 px-4 rounded-xl transition-all text-xs uppercase tracking-widest border-2 border-[#E1AF6A]/10 shadow-md">
              Settings ⚙️
          </button>
          <button 
              onClick={onSwitchToGallery} 
              className="bg-[#4D2C2C] hover:bg-[#3A1F1F] text-[#E1AF6A] font-bold py-3 px-4 rounded-xl transition-all text-xs uppercase tracking-widest border-2 border-[#E1AF6A]/10 shadow-md">
              Gallery 🎞️
          </button>
        </div>

        {lastGeneratedPrompt && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ActionButton 
                disabled={loadingStates.isGeneratingImages}
                onClick={() => performImageGeneration(true)} 
                className="bg-[#5C3A3A] hover:bg-[#4D2C2C] text-xs py-3 border-b-4 border-black/20"
            >
              Roll Same Prompt
            </ActionButton>
            <ActionButton 
                disabled={loadingStates.isRewritingPrompt || loadingStates.isGeneratingImages}
                onClick={handleRewriteAndGenerate} 
                className="bg-[#7D5A5A] hover:bg-[#5C3A3A] text-xs py-3 border-b-4 border-black/20"
            >
              AI Enhance ✨
            </ActionButton>
            <button 
                onClick={copyPrompt} 
                className="w-full bg-[#FDF5F2] hover:bg-[#FBE9E2] text-[#4D2C2C] font-black text-xs py-3 px-4 rounded-xl transition-all border-2 border-[#E1AF6A]/20 shadow-sm uppercase tracking-tighter">
                Copy Prompt
            </button>
          </div>
        )}
      </div>

      <DiceAnimation isLoading={loadingStates.isGeneratingImages || loadingStates.isRewritingPrompt} />

      {lastGeneratedPrompt && !loadingStates.isGeneratingImages && (
          <div className="mt-8 p-6 bg-gradient-to-br from-[#5C3A3A] to-[#4D2C2C] text-[#E1AF6A] rounded-3xl border-4 border-[#E1AF6A]/20 shadow-inner text-left relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-3 bg-[#E1AF6A] text-[#4D2C2C] rounded-bl-2xl text-[10px] uppercase font-black tracking-tighter shadow-md">Active Prompt</div>
              <p className="text-sm font-bold leading-relaxed mt-2 italic opacity-90">
                "{lastGeneratedPrompt}"
              </p>
          </div>
      )}
      
      {generatedImages.length > 0 && (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-8 animate-fade-in mb-10">
              {generatedImages.map((image, index) => (
                  <div key={index} className="flex flex-col space-y-3">
                      <div className="relative group overflow-hidden rounded-3xl shadow-2xl bg-[#5C3A3A] aspect-square border-4 border-white cursor-zoom-in">
                          <img 
                            src={image.url} 
                            alt={image.filename} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                            onClick={() => setSelectedFullscreenImage(image.url)}
                          />
                          
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-6 gap-4">
                              <div className="flex gap-4 items-center justify-center">
                                <button 
                                  onClick={() => downloadImage(image.url, image.filename)}
                                  className="bg-[#E05A32] hover:bg-white hover:text-[#E05A32] text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all transform hover:scale-110 active:scale-95"
                                  title="Download Image"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                  </svg>
                                </button>
                                
                                <button 
                                  onClick={() => handleGenerateVideo(image.url)}
                                  className="bg-purple-600 hover:bg-white hover:text-purple-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all transform hover:scale-110 active:scale-95"
                                  title="Animate This Image"
                                  disabled={loadingStates.isGeneratingVideo}
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                  </svg>
                                </button>
                                
                                <button 
                                  onClick={() => uploadToImgBB(image.url, index)}
                                  className="bg-white/20 hover:bg-white text-white hover:text-[#4D2C2C] w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-md shadow-2xl transition-all transform hover:scale-110 active:scale-95"
                                  title="Share Link"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                  </svg>
                                </button>
                              </div>
                              <p className="text-white/60 text-[10px] uppercase font-black tracking-widest text-center">Export Options</p>
                          </div>
                      </div>
                      
                      {imgbbLinks[index] && (
                        <div 
                          className="px-4 py-3 bg-blue-50 text-blue-700 text-[10px] font-black rounded-2xl border-2 border-blue-100 truncate cursor-pointer hover:bg-blue-100 transition-all shadow-sm flex items-center gap-2" 
                          onClick={() => window.open(imgbbLinks[index], '_blank')}
                        >
                            <span className="bg-blue-600 text-white p-1 rounded-md">LINK</span>
                            <span className="flex-1 truncate uppercase">{imgbbLinks[index]}</span>
                        </div>
                      )}
                  </div>
              ))}
          </div>
      )}

      {(generatedImages.length > 0) && (
          <div className="mt-10 mb-10 overflow-hidden text-left">
            <ContentSection 
                title="Cinematic AI Video"
                content={
                    generatedContent.videoUrl ? (
                        <div className="mt-4 rounded-3xl overflow-hidden border-4 border-[#E1AF6A]/30 shadow-2xl bg-black aspect-video flex items-center justify-center relative">
                            <video key={generatedContent.videoUrl} controls className="w-full h-full">
                                <source src={generatedContent.videoUrl} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                            <button 
                                onClick={() => setSelectedFullscreenImage(generatedContent.videoUrl)}
                                className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 p-2 rounded-full backdrop-blur-md transition-all text-white"
                                title="Fullscreen"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                </svg>
                            </button>
                        </div>
                    ) : null
                }
                isLoading={loadingStates.isGeneratingVideo}
                loadingText="Directing masterpieces..."
                isVisible={!!generatedContent.videoUrl}
                actionButton={
                    <ActionButton 
                        disabled={loadingStates.isGeneratingVideo}
                        onClick={() => handleGenerateVideo()}
                    >
                        {generatedContent.videoUrl ? 'Re-generate Video (Prompt)' : 'Generate Video 🎬'}
                    </ActionButton>
                }
            />
          </div>
      )}

      {generatedImages.length > 0 && !loadingStates.isGeneratingImages && (
        <div className="mt-12 space-y-10 animate-fade-in border-t-4 border-[#FDF5F2] pt-12 text-left">
            <h2 className="text-[#A06A3A] font-black uppercase tracking-widest text-lg mb-8 text-center flex items-center justify-center gap-4">
              <span className="h-[2px] w-8 bg-[#A06A3A]/20"></span>
              Expansion Packs
              <span className="h-[2px] w-8 bg-[#A06A3A]/20"></span>
            </h2>

            <ContentSection 
                title="Short Story"
                content={generatedContent.story}
                isLoading={loadingStates.isGeneratingStory}
                loadingText="Writing the legend..."
                isVisible={!!generatedContent.story}
                actionButton={
                    <ActionButton onClick={() => handleGenerateContent('isGeneratingStory', 'story', aiService.generateStory, 'Writing story...')}>
                        {generatedContent.story ? 'Rewrite Story' : 'Generate Story 📖'}
                    </ActionButton>
                }
            />

            <ContentSection 
                title="Deep Poem / Haiku"
                content={generatedContent.poem}
                isLoading={loadingStates.isGeneratingPoem}
                loadingText="Finding the rhythm..."
                isVisible={!!generatedContent.poem}
                actionButton={
                    <ActionButton onClick={() => handleGenerateContent('isGeneratingPoem', 'poem', aiService.generatePoem, 'Composing poem...')}>
                        {generatedContent.poem ? 'Rewrite Poem' : 'Generate Poem ✒️'}
                    </ActionButton>
                }
            />

            <ContentSection 
                title="Character Traits"
                content={generatedContent.traits}
                isLoading={loadingStates.isGeneratingTraits}
                loadingText="Unlocking secrets..."
                isVisible={!!generatedContent.traits}
                actionButton={
                    <ActionButton onClick={() => handleGenerateContent('isGeneratingTraits', 'traits', aiService.generateTraits, 'Discovering personality...')}>
                        {generatedContent.traits ? 'Refresh Traits' : 'Generate Traits 🎭'}
                    </ActionButton>
                }
            />

            <ContentSection 
                title="Official Profiles"
                content={
                    <div className="grid grid-cols-1 gap-4 mt-4">
                        {generatedContent.details.map((detail, i) => (
                            <div key={i} className="p-5 bg-white rounded-2xl border-2 border-[#E1AF6A]/20 shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 px-3 py-1 bg-[#E1AF6A]/10 text-[#A06A3A] text-[10px] font-black uppercase">Identity {i+1}</div>
                                <p className="font-black text-[#4D2C2C] text-lg">{detail.name}</p>
                                <div className="flex gap-2 mt-2">
                                  <span className="px-2 py-1 bg-[#FDF5F2] text-[#E05A32] text-[10px] font-bold rounded uppercase">{detail.briefOccupation}</span>
                                  <span className="px-2 py-1 bg-[#FDF5F2] text-[#A06A3A] text-[10px] font-bold rounded uppercase">{detail.distinctHobby}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                }
                isLoading={loadingStates.isGeneratingDetails}
                loadingText="Scanning records..."
                isVisible={generatedContent.details.length > 0}
                actionButton={
                    <ActionButton onClick={() => handleGenerateContent('isGeneratingDetails', 'details', aiService.generateDetails, 'Creating profiles...')}>
                        {generatedContent.details.length > 0 ? 'Regenerate Profiles' : 'Generate Profiles 📇'}
                    </ActionButton>
                }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <ContentSection 
                  title="Dialogue"
                  content={generatedContent.dialogue}
                  isLoading={loadingStates.isGeneratingDialogue}
                  loadingText="Capturing voice..."
                  isVisible={!!generatedContent.dialogue}
                  actionButton={
                      <ActionButton onClick={() => handleGenerateContent('isGeneratingDialogue', 'dialogue', aiService.generateDialogue, 'Recording dialogue...')}>
                          {generatedContent.dialogue ? 'New Snippet' : 'Dialogue 💬'}
                      </ActionButton>
                  }
              />

              <ContentSection 
                  title="Persona"
                  content={generatedContent.social}
                  isLoading={loadingStates.isGeneratingSocial}
                  loadingText="Syncing feeds..."
                  isVisible={!!generatedContent.social}
                  actionButton={
                      <ActionButton onClick={() => handleGenerateContent('isGeneratingSocial', 'social', aiService.generateSocial, 'Setting up social...')}>
                          {generatedContent.social ? 'New Persona' : 'Social 📱'}
                      </ActionButton>
                  }
              />
            </div>
        </div>
      )}

      {/* Fullscreen Viewer Modal */}
      {selectedFullscreenImage && (
          <div 
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-10"
            onClick={() => setSelectedFullscreenImage(null)}
          >
              <button className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors z-[110]">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
              </button>
              <div className="max-w-7xl max-h-full flex items-center justify-center relative z-[105]" onClick={e => e.stopPropagation()}>
                  {(selectedFullscreenImage.includes('.mp4') || (selectedFullscreenImage.startsWith('http') && selectedFullscreenImage.includes('/files/'))) ? (
                    <video controls autoPlay className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl border-2 border-white/10">
                        <source src={selectedFullscreenImage} type="video/mp4" />
                    </video>
                  ) : (
                    <img 
                        src={selectedFullscreenImage} 
                        alt="Fullscreen Preview" 
                        className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl border-4 border-white/10"
                    />
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default GeneratorPage;
