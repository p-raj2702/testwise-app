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

const TestNecessityAnalysisSchema = z.object({
  testName: z.string().describe('The exact name of the medical test analyzed.'),
  necessity: z.enum(['Necessary', 'Optional', 'Not Routinely Recommended']).describe('The medical necessity of the test based on clinical guidelines.'),
  evidenceLevel: z.enum(['High', 'Moderate', 'Low']).describe('The level of evidence (High, Moderate, or Low) supporting the necessity decision for the test.'),
  explanation: z.string().describe(`A detailed explanation for the medical necessity decision. This explanation must:
    - Clearly state why the necessity decision (e.g., "Necessary", "Optional") was made, referencing global clinical guidelines and considering the patient's age, gender, and provided symptoms.
    - Describe specific conditions or scenarios under which the test might become necessary, if it is currently "Optional" or "Not Routinely Recommended".
    - Indicate whether "watchful waiting" is a possible and safe approach for the condition or test in question.
    - Suggest any lower-cost, equally effective alternative diagnostic approaches or tests, if applicable.
    The explanation should maintain a transparent, non-judgmental, medically credible, calm, and reassuring tone, avoiding technical jargon and focusing on clarity for a patient audience.`),
});

const GenerateMedicalNecessityAnalysisOutputSchema = z.array(TestNecessityAnalysisSchema);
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

You are requested to analyze the following medical tests for necessity based on the provided patient information and current clinical guidelines. For each test, determine its medical necessity, the evidence level supporting your decision, and provide a detailed explanation.

List of Tests to Analyze:
{{#each tests}}
- {{this}}
{{/each}}

Please provide your response strictly in a JSON array format, where each object in the array represents an analysis for one test and adheres to the following structure:

Your response should be a JSON array of objects, similar to this example:
[
  {
    "testName": "Complete Blood Count (CBC)",
    "necessity": "Necessary",
    "evidenceLevel": "High",
    "explanation": "A Complete Blood Count (CBC) is generally necessary for a {{age}}-year-old {{gender}} with the provided symptoms to assess overall health and screen for a wide range of disorders, including anemia, infection, and inflammation. Clinical guidelines strongly recommend CBC as a foundational diagnostic tool in most initial health assessments and symptom investigations. Watchful waiting is not applicable as this is a foundational diagnostic. No lower-cost alternatives provide the same comprehensive information."
  },
  {
    "testName": "MRI of the Brain",
    "necessity": "Optional",
    "evidenceLevel": "Moderate",
    "explanation": "An MRI of the Brain for a {{age}}-year-old {{gender}} without specific neurological symptoms ({{#if symptoms}}though some symptoms were provided, they do not strongly indicate a need for immediate MRI{{else}}and no symptoms provided{{/if}}) is often considered optional. Clinical guidelines suggest MRI for specific indications such as persistent severe headaches with focal neurological deficits, seizures of new onset, or suspected stroke/tumor. If symptoms are mild or non-specific, watchful waiting with symptom monitoring and initial less invasive tests (e.g., neurological exam, basic blood tests) may be appropriate. Lower-cost alternatives like CT scans may be considered for certain urgent indications, but MRI offers better soft tissue contrast for detailed brain imaging."
  }
]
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
    return output!;
  }
);
