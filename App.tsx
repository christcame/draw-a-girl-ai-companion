
import React, { useState, useEffect, useCallback } from 'react';
import GeneratorPage from './components/GeneratorPage';
import SettingsPage from './components/SettingsPage';
import GalleryPage from './components/GalleryPage';
import { Page, DiceConfig, GeneratedImage, DiceRolls, GeneratedContent } from './types';
import { DEFAULT_DICE_CONFIG } from './constants';
import * as db from './services/db';

const App: React.FC = () => {
    const [page, setPage] = useState<Page>('generator');
    const [diceConfig, setDiceConfig] = useState<DiceConfig>(DEFAULT_DICE_CONFIG);
    const [isLoadingConfig, setIsLoadingConfig] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoadingConfig(true);
            try {
                const savedConfig = await db.getDiceConfig();
                if (savedConfig) {
                    setDiceConfig({ ...DEFAULT_DICE_CONFIG, ...savedConfig });
                }
            } catch (e) {
                console.error("Failed to load dice config", e);
            } finally {
                setIsLoadingConfig(false);
            }
        };
        loadData();
    }, []);

    const handleSaveConfig = useCallback(async (newConfig: DiceConfig) => {
        await db.saveDiceConfig(newConfig);
        setDiceConfig(newConfig);
    }, []);

    const [currentGeneration, setCurrentGeneration] = useState<{
        id: number | null;
        prompt: string;
        images: GeneratedImage[];
        rolls: DiceRolls | null;
        content: GeneratedContent;
    }>({
        id: null,
        prompt: '',
        images: [],
        rolls: null,
        content: { story: '', traits: '', details: [], dialogue: '', social: '', videoUrl: '', poem: '' }
    });

    const handleSwitchToSettings = () => setPage('settings');
    const handleSwitchToGenerator = () => setPage('generator');
    const handleSwitchToGallery = () => setPage('gallery');

    if (isLoadingConfig) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-[#A06A3A] text-xl font-black animate-pulse uppercase tracking-[0.3em]">Initializing Draw-A-Girl...</div>
            </div>
        );
    }

    let currentPage;
    switch(page) {
        case 'settings':
            currentPage = (
                <SettingsPage 
                    initialConfig={diceConfig}
                    onSave={handleSaveConfig}
                    onBack={handleSwitchToGenerator}
                />
            );
            break;
        case 'gallery':
            currentPage = <GalleryPage onBack={handleSwitchToGenerator} />;
            break;
        default:
            currentPage = (
                <GeneratorPage 
                    diceConfig={diceConfig}
                    initialState={currentGeneration}
                    onStateChange={setCurrentGeneration}
                    onSwitchToSettings={handleSwitchToSettings}
                    onSwitchToGallery={handleSwitchToGallery}
                />
            );
    }

    return (
        <div className="flex justify-center items-center min-h-screen py-8 px-4 bg-[#2a1a1a]">
            {currentPage}
        </div>
    );
};

export default App;
