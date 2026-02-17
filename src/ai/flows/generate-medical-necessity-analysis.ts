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

const GenerateMedicalNecessityAnalysisInputSchema = z.object({
  tests: z.array(z.string()).describe('An array of medical test names to analyze.'),
  age: z.number().int().positive().describe('The age of the patient.'),
  gender: z.string().describe('The gender of the patient (e.g., "male", "female", "other").'),
  symptoms: z.string().optional().describe('Optional: A description of the patient\'s symptoms.'),
});
export type GenerateMedicalNecessityAnalysisInput = z.infer<typeof GenerateMedicalNecessityAnalysisInputSchema>;

export const TestNecessityAnalysisSchema = z.object({
  testName: z.string().describe('The exact name of the medical test analyzed.'),
  necessityBadge: z.enum(['Necessary', 'Optional', 'Not Routinely Recommended']).describe('The medical necessity of the test based on clinical guidelines.'),
  evidenceLevel: z.enum(['High', 'Moderate', 'Low']).describe('The level of evidence (High, Moderate, or Low) supporting the necessity decision for the test.'),
  decisionExplanation: z.string().describe(`A detailed explanation for the medical necessity decision. This explanation must clearly state why the necessity decision was made, referencing global clinical guidelines and considering the patient's age, gender, and provided symptoms.`),
  whenBecomesNecessary: z.string().describe("Information on specific conditions or symptoms under which the test would become necessary, if it is currently 'Optional' or 'Not Routinely Recommended'."),
  watchfulWaitingPossible: z.boolean().describe("Indicates if a 'watchful waiting' approach is a medically acceptable alternative for this test."),
  lowerCostAlternative: z.string().describe("Description of any medically sound, lower-cost alternative tests or approaches. If none, state 'None'.")
});

export const GenerateMedicalNecessityAnalysisOutputSchema = z.array(TestNecessityAnalysisSchema);
export type GenerateMedicalNecessityAnalysisOutput = z.infer<typeof GenerateMedicalNecessityAnalysisOutputSchema>;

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
