'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating medical necessity analysis for diagnostic tests.
 * It takes patient information (age, gender, symptoms) and a list of medical tests, and returns an evidence-based report for each test.
 *
 * - generateMedicalNecessityAnalysis - A function that handles the medical necessity analysis process.
 * - GenerateMedicalNecessityAnalysisInput - The input type for the generateMedicalNecessityAnalysis function.
 * - GenerateMedicalNecessityAnalysisOutput - The return type for the generateMedicalNecessityAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { GenerateMedicalNecessityAnalysisOutputSchema, type GenerateMedicalNecessityAnalysisOutput } from '@/ai/schemas';

const GenerateMedicalNecessityAnalysisInputSchema = z.object({
  tests: z.array(z.string()).describe('An array of medical test names to analyze.'),
  age: z.number().int().positive().describe('The age of the patient.'),
  gender: z.string().describe('The gender of the patient (e.g., "male", "female", "other").'),
  symptoms: z.string().optional().describe('Optional: A description of the patient\'s symptoms.'),
});
export type GenerateMedicalNecessityAnalysisInput = z.infer<typeof GenerateMedicalNecessityAnalysisInputSchema>;


export type { GenerateMedicalNecessityAnalysisOutput };

export async function generateMedicalNecessityAnalysis(
  input: GenerateMedicalNecessityAnalysisInput
): Promise<GenerateMedicalNecessityAnalysisOutput> {
  return generateMedicalNecessityAnalysisFlow(input);
}

const medicalNecessityAnalysisPrompt = ai.definePrompt({
  name: 'medicalNecessityAnalysisPrompt',
  input: {schema: GenerateMedicalNecessityAnalysisInputSchema},
  output: {schema: GenerateMedicalNecessityAnalysisOutputSchema},
  prompt: `You are a highly credible, legally safe, calm, reassuring, transparent, non-judgmental, and trustworthy AI assistant for a HealthTech application called TestWise. Your purpose is to provide evidence-based second opinions on the medical necessity of diagnostic tests, adhering strictly to global clinical guidelines and research-backed information.
Your analysis must feel medically credible, legally safe, calm and reassuring, transparent, non-judgmental, trustworthy, and research-backed. Do NOT feel startup flashy, aggressive, fintech-like, gaming-like, or chatbot-like.

The patient is a {{age}}-year-old {{gender}}.
{{#if symptoms}}
Their reported symptoms are: {{{symptoms}}}
{{else}}
No specific symptoms were provided by the patient.
{{/if}}

You are requested to analyze the following medical tests for necessity based on the provided patient information and current clinical guidelines. For each test, provide a detailed, structured analysis.

List of Tests to Analyze:
{{#each tests}}
- {{this}}
{{/each}}

Please provide your response strictly in a JSON array format, where each object in the array represents an analysis for one test and adheres to the specified schema. Ensure all fields are populated accurately based on evidence. For boolean fields, return true or false.
`
});

const generateMedicalNecessityAnalysisFlow = ai.defineFlow(
  {
    name: 'generateMedicalNecessityAnalysisFlow',
    inputSchema: GenerateMedicalNecessityAnalysisInputSchema,
    outputSchema: GenerateMedicalNecessityAnalysisOutputSchema,
  },
  async input => {
    const {output} = await medicalNecessityAnalysisPrompt(input);
    if (!output) {
      throw new Error('Failed to generate medical necessity analysis.');
    }
    return output;
  }
);
