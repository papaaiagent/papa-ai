'use server';
/**
 * @fileOverview Determines the dress size of a person from a camera image using AI.
 *
 * - determineDressSize - A function that handles the dress size determination process.
 * - DetermineDressSizeInput - The input type for the determineDressSize function.
 * - DetermineDressSizeOutput - The return type for the determineDressSize function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetermineDressSizeInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' + 
      ' The photo should clearly show the person for accurate size detection.'
    ),
});
export type DetermineDressSizeInput = z.infer<typeof DetermineDressSizeInputSchema>;

const DetermineDressSizeOutputSchema = z.object({
  dressSize: z.string().describe('The estimated dress size of the person in the photo.'),
  confidence: z.number().describe('A confidence score (0-1) indicating the accuracy of the size estimation.'),
});
export type DetermineDressSizeOutput = z.infer<typeof DetermineDressSizeOutputSchema>;

export async function determineDressSize(input: DetermineDressSizeInput): Promise<DetermineDressSizeOutput> {
  return determineDressSizeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'determineDressSizePrompt',
  input: {schema: DetermineDressSizeInputSchema},
  output: {schema: DetermineDressSizeOutputSchema},
  prompt: `You are an AI assistant specializing in determining clothing sizes from images.

  Analyze the provided image of a person and estimate their dress size.
  Consider factors like height, body shape, and proportions to provide the most accurate estimate.
  Also, provide a confidence score (0-1) for your estimation.
  
  Photo: {{media url=photoDataUri}}
  
  Please provide the dress size and confidence score in the following JSON format:
  { 
    dressSize: string, // Estimated dress size (e.g., "Small", "Medium", "Large", or numerical size like "8", "10", etc.)
    confidence: number // A number between 0 and 1 indicating your confidence in the estimated dress size.
  }
  `,
});

const determineDressSizeFlow = ai.defineFlow(
  {
    name: 'determineDressSizeFlow',
    inputSchema: DetermineDressSizeInputSchema,
    outputSchema: DetermineDressSizeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
