'use server';

import { analyzeChartData } from '@/ai/flows/analyze-chart-data';
import { determineDressSize } from '@/ai/flows/determine-dress-size-from-camera';
import { generateChatResponse } from '@/ai/flows/generate-chat-response';


export async function getChartAnalysis(chartDataUri: string) {
  try {
    const result = await analyzeChartData({ chartDataUri });
    return { success: true, insights: result.insights };
  } catch (error) {
    console.error('Error in getChartAnalysis:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to analyze chart. ${errorMessage}` };
  }
}

export async function getDressSize(photoDataUri: string) {
  try {
    const result = await determineDressSize({ photoDataUri });
    return { success: true, size: result.dressSize, confidence: result.confidence };
  } catch (error) {
    console.error('Error in getDressSize:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to determine dress size. ${errorMessage}` };
  }
}

export async function getChatResponse(message: string, language: string) {
  try {
    const result = await generateChatResponse({ message, language });
    return { success: true, response: result.response };
  } catch (error) {
    console.error('Error in getChatResponse:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to get a response. ${errorMessage}` };
  }
}
