'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing chart data.
 *
 * - analyzeChartData - An asynchronous function that takes a chart image as input and returns key insights about the data.
 * - AnalyzeChartDataInput - The input type for the analyzeChartData function.
 * - AnalyzeChartDataOutput - The return type for the analyzeChartData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeChartDataInputSchema = z.object({
  chartDataUri: z
    .string()
    .describe(
      'A chart image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' /* e.g. data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w+G+JwOhgEAwBgAAAeCAz9uVfoyPAAAAAElFTkSuQmCC */
    ),
});
export type AnalyzeChartDataInput = z.infer<typeof AnalyzeChartDataInputSchema>;

const AnalyzeChartDataOutputSchema = z.object({
  insights: z.string().describe('Key insights extracted from the chart data.'),
});
export type AnalyzeChartDataOutput = z.infer<typeof AnalyzeChartDataOutputSchema>;

export async function analyzeChartData(input: AnalyzeChartDataInput): Promise<AnalyzeChartDataOutput> {
  return analyzeChartDataFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeChartDataPrompt',
  input: {schema: AnalyzeChartDataInputSchema},
  output: {schema: AnalyzeChartDataOutputSchema},
  prompt: `You are an expert data analyst. Analyze the data presented in the chart image and provide key insights.

Chart Image: {{media url=chartDataUri}}

Insights:`, //Just output the insights.
});

const analyzeChartDataFlow = ai.defineFlow(
  {
    name: 'analyzeChartDataFlow',
    inputSchema: AnalyzeChartDataInputSchema,
    outputSchema: AnalyzeChartDataOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
