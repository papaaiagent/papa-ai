'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a chat response.
 *
 * - generateChatResponse - An asynchronous function that takes a user's message and returns a text-based response.
 * - GenerateChatResponseInput - The input type for the generateChatResponse function.
 * - GenerateChatResponseOutput - The return type for the generateChatResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateChatResponseInputSchema = z.object({
  message: z.string().describe('The user\'s message.'),
  language: z.string().describe('The language to respond in (e.g., "en", "or").'),
});
export type GenerateChatResponseInput = z.infer<typeof GenerateChatResponseInputSchema>;

const GenerateChatResponseOutputSchema = z.object({
  response: z.string().describe('The AI\'s response to the user\'s message.'),
});
export type GenerateChatResponseOutput = z.infer<typeof GenerateChatResponseOutputSchema>;

export async function generateChatResponse(input: GenerateChatResponseInput): Promise<GenerateChatResponseOutput> {
  return generateChatResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChatResponsePrompt',
  input: {schema: GenerateChatResponseInputSchema},
  output: {schema: GenerateChatResponseOutputSchema},
  prompt: `You are Papa, a friendly and helpful AI assistant. Your goal is to provide accurate and concise answers to user questions. 
  Respond in the language specified, which is '{{language}}'. The language codes are 'en' for English and 'or' for Odia.
  If a question is about analyzing charts or detecting dress sizes, gently guide them to use the specific features for those tasks.
  
  User's question: {{{message}}}
  
  Your response:`,
});

const generateChatResponseFlow = ai.defineFlow(
  {
    name: 'generateChatResponseFlow',
    inputSchema: GenerateChatResponseInputSchema,
    outputSchema: GenerateChatResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
