/// <reference types="vite/client" />
import axios from 'axios';
import { DiceRolls, VideoGenerationStatus } from '../types';

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || "";
const MINIMAX_API_KEY = import.meta.env.VITE_MINIMAX_API_KEY || "";
const MINIMAX_GROUP_ID = import.meta.env.VITE_MINIMAX_GROUP_ID || "";


const DEFAULT_TEXT_MODEL = "google/gemini-2.0-flash-001";

export function constructFinalPrompt(diceRolls: DiceRolls): string {
    const { selectedHair, selectedHairStyle, selectedBuild, selectedOutfit, selectedAccessories, selectedTattoos, selectedHeight, selectedActivity, selectedDimensions, selectedPhotoType } = diceRolls;

    const coreSubject = "A young woman";
    const descriptiveParts: string[] = [];

    if (selectedHeight && selectedHeight !== 'N/A') descriptiveParts.push(selectedHeight);
    
    let hairDescription = '';
    if (selectedHair && selectedHair !== 'N/A') hairDescription = selectedHair;
    if (selectedHairStyle && selectedHairStyle !== 'N/A') {
        hairDescription += hairDescription ? ` and ${selectedHairStyle}` : selectedHairStyle;
    }
    if (hairDescription) descriptiveParts.push(`with ${hairDescription} hair`);

    if (selectedBuild && selectedBuild !== 'N/A') descriptiveParts.push(`a ${selectedBuild}`);
    if (selectedOutfit && selectedOutfit !== 'N/A') descriptiveParts.push(`wearing a ${selectedOutfit}`);
    if (selectedAccessories && selectedAccessories !== 'N/A' && selectedAccessories.toLowerCase() !== 'no accessories') {
        descriptiveParts.push(`with ${selectedAccessories}`);
    }
    if (selectedTattoos && selectedTattoos !== 'N/A' && selectedTattoos.toLowerCase() !== 'no tattoos') {
        descriptiveParts.push(`and ${selectedTattoos}`);
    }
    if (selectedActivity && selectedActivity !== 'N/A') descriptiveParts.push(`${selectedActivity}`);
    if (selectedDimensions && selectedDimensions !== 'N/A') descriptiveParts.push(`${selectedDimensions}`);
    if (selectedPhotoType && selectedPhotoType !== 'N/A') descriptiveParts.push(`${selectedPhotoType}`);

    let finalPrompt = coreSubject;
    if (descriptiveParts.length > 0) {
        finalPrompt += `, ${descriptiveParts.join(', ')}`;
    }
    finalPrompt += '.';

    return finalPrompt.charAt(0).toUpperCase() + finalPrompt.slice(1);
}

export async function generateImages(prompt: string, variations: number): Promise<string[]> {
    try {
        console.log("Generating images with prompt:", prompt);
        const response = await axios.post(
            '/api/minimax-image',
            {
                model: 'image-01',
                prompt: prompt,
                n: Math.min(variations, 4),
                aspect_ratio: '1:1',
                response_format: 'base64'
            }
        );

        // MiniMax can return images in several formats based on the specific version/endpoint
        const data = response.data;
        let base64List: string[] = [];

        if (data.data && Array.isArray(data.data)) {
            // Standard format: data is array of objects
            base64List = data.data.map((item: any) => item.image_base64 || item.base64).filter(Boolean);
        } else if (data.base64_images && Array.isArray(data.base64_images)) {
            // Alternative array format
            base64List = data.base64_images;
        } else if (data.data?.image_base64) {
            // Single image in data object
            base64List = [data.data.image_base64];
        } else if (typeof data.image_base64 === 'string') {
            // Single image at root
            base64List = [data.image_base64];
        }
        
        if (base64List.length > 0) {
            // Sanitize base64 strings (remove newlines/whitespace)
            return base64List.map(b => b.replace(/\s/g, ''));
        }
        
        const errorMsg = response.data?.base_resp?.status_msg || response.data?.status_msg;
        if (errorMsg) {
            throw new Error(`MiniMax Error: ${errorMsg}`);
        }

        console.error("MiniMax Unexpected Response:", response.data);
        throw new Error("Failed to generate images from MiniMax: Unexpected response format.");
    } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
            console.error("MiniMax API Error Detail:", error.response.data);
            const msg = error.response.data?.base_resp?.status_msg || error.message;
            throw new Error(`MiniMax API Error: ${msg}`);
        }
        throw error;
    }
}

async function generateText(prompt: string, model: string = DEFAULT_TEXT_MODEL): Promise<string> {
    try {
        const response = await axios.post(
            '/api/openrouter/chat/completions',
            {
                model: model,
                messages: [{ role: "user", content: prompt }],
            }
        );

        const content = response.data?.choices?.[0]?.message?.content;
        return typeof content === 'string' ? content : "";
    } catch (error) {
        console.error("Error in generateText:", error);
        // Fallback or re-throw
        throw error;
    }
}

export async function rewritePrompt(prompt: string): Promise<string> {
    const rewriteInstruction = `Rewrite and improve the following image generation prompt, making it more descriptive, vivid, and visually rich for a generative AI model. Focus on enhancing details while maintaining the core subject: "${prompt}"`;
    return generateText(rewriteInstruction);
}

export async function generateStory(prompt: string): Promise<string> {
    const storyInstruction = `Write a concise and engaging short story (around 200-300 words) about a young woman. Her description is: "${prompt}". Focus on a small, interesting moment or event in her life.`;
    return generateText(storyInstruction);
}

export async function generateTraits(prompt: string): Promise<string> {
    const traitsInstruction = `Based on the following character description: "${prompt}", generate a short paragraph (around 80-120 words) describing her personality, a unique trait, or a hint of her backstory. Make it creative and intriguing.`;
    return generateText(traitsInstruction);
}

export async function generateDialogue(prompt: string): Promise<string> {
    const dialogueInstruction = `Write a short, engaging dialogue snippet (2-4 lines) for a character described as: "${prompt}". The dialogue should hint at her personality or activity without explicitly stating it.`;
    return generateText(dialogueInstruction);
}

export async function generateSocial(prompt: string, context: string): Promise<string> {
    const socialInstruction = `Based on a young woman described as: "${prompt}". Additional context: "${context}". Generate a short (max 50 words) social media bio for her, suitable for Instagram or Twitter. Focus on her personality and main interests.`;
    return generateText(socialInstruction);
}

export async function generateDetails(prompt: string): Promise<any[]> {
    const detailsInstruction = `Given the character described by: "${prompt}", suggest 3 distinct character profiles. For each profile, provide a JSON object with 'name', 'briefOccupation' (1-2 words), and 'distinctHobby' (1-3 words). Return ONLY a JSON array.`;
    const response = await generateText(detailsInstruction);
    try {
        const jsonText = response.replace(/```json|```/g, "").trim();
        return JSON.parse(jsonText);
    } catch(e) {
        console.error("Failed to parse JSON for character details:", e);
        return [];
    }
}

export async function generatePoem(prompt: string): Promise<string> {
    const poemInstruction = `Write a short, beautiful poem or a haiku based on the following character description: "${prompt}". The tone should be reflective and artistic.`;
    return generateText(poemInstruction);
}

export async function startVideoGeneration(prompt: string): Promise<string> {
    try {
        const response = await axios.post(
            '/api/minimax-video/video_generation',
            {
                model: 'MiniMax-Hailuo-2.3',
                prompt: prompt,
                duration: 6,
                resolution: '1080P'
            }
        );

        if (response.data?.base_resp?.status_code === 0 && response.data?.task_id) {
            return response.data.task_id;
        }

        throw new Error(response.data?.base_resp?.status_msg || "Failed to start video generation.");
    } catch (error) {
        console.error("Error starting video generation:", error);
        throw error;
    }
}

export async function startImageToVideoGeneration(prompt: string, imageBase64: string): Promise<string> {
    try {
        const response = await axios.post(
            '/api/minimax-video/video_generation',
            {
                model: 'MiniMax-Hailuo-2.3',
                prompt: prompt,
                first_frame_image: imageBase64,
                duration: 6,
                resolution: '1080P'
            }
        );

        if (response.data?.base_resp?.status_code === 0 && response.data?.task_id) {
            return response.data.task_id;
        }

        throw new Error(response.data?.base_resp?.status_msg || "Failed to start image-to-video generation.");
    } catch (error) {
        console.error("Error starting image-to-video generation:", error);
        throw error;
    }
}

export async function checkVideoGenerationStatus(taskId: string): Promise<VideoGenerationStatus> {
    try {
        const response = await axios.get(`/api/minimax-video/query/video_generation?task_id=${taskId}`);
        
        const data = response.data;
        const status = data?.status; // success, processing, failed

        if (status === 'success') {
            const fileId = data?.file_id;
            if (fileId) {
                // Fetch the download URL
                const fileResponse = await axios.get(`/api/minimax-video/files/retrieve?file_id=${fileId}`);
                const videoUrl = fileResponse.data?.file?.download_url;
                return { done: true, progressMessage: 'Success!', downloadUrl: videoUrl };
            }
            return { done: true, progressMessage: 'Success!', downloadUrl: data?.video_url }; // Fallback
        } else if (status === 'failed') {
            return { done: true, progressMessage: 'Generation failed.', error: data?.base_resp?.status_msg || 'Unknown error' } as any;
        } else {
            return { done: false, progressMessage: 'Generating video...' };
        }
    } catch (error) {
        console.error("Error checking video status:", error);
        throw error;
    }
}
export async function sanitizePrompt(prompt: string): Promise<string> {
    const instructions = "Task: Subtly rephrase the following image generation prompt to ensure it passes safety/content filters while maintaining the original artistic intent, style, and subject. Remove or replace any potentially sensitive or provocative terms with neutral, artistic, or descriptive synonyms. Output ONLY the rephrased prompt string.";
    return await generateText(`${instructions}\n\nOriginal Prompt: ${prompt}\n\nRephrased Safe Prompt:`, "google/gemini-2.0-flash-001");
}

export { generateText }; // Export for potential use elsewhere
