'use server';
/**
 * @fileOverview This file implements a Genkit flow to generate a summary for a medical necessity report.
 * It takes the detailed analysis of individual tests and synthesizes an overall risk score,
 * cost savings estimate, urgency level, and a summary verdict.
 *
 * - generateAnalysisSummary - A function that orchestrates the summary generation.
 * - GenerateAnalysisSummaryInput - The input type for the summary generation function.
 * - GenerateAnalysisSummaryOutput - The return type for the summary generation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import {
  GenerateMedicalNecessityAnalysisOutput,
  GenerateMedicalNecessityAnalysisOutputSchema,
} from './generate-medical-necessity-analysis';

const GenerateAnalysisSummaryInputSchema = z.object({
  analysisItems: GenerateMedicalNecessityAnalysisOutputSchema,
  patientInfo: z.object({
    age: z.number().int().positive().describe('The age of the patient.'),
    gender: z.string().describe('The gender of the patient.'),
  }),
});
export type GenerateAnalysisSummaryInput = z.infer<typeof GenerateAnalysisSummaryInputSchema>;

const GenerateAnalysisSummaryOutputSchema = z.object({
  overallOvertestingRiskScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      'An aggregated score from 0 to 100 indicating the overall risk of overtesting, where 0 is no risk and 100 is very high risk.'
    ),
  costSavingEstimate: z
    .number()
    .describe(
      'An estimated monetary value of potential cost savings if optional or not-recommended tests are avoided.'
    ),
  medicalUrgencyLevel: z
    .enum(['Low', 'Medium', 'High'])
    .describe(
      'An overall assessment of the medical urgency for the necessary tests in the prescription.'
    ),
  summaryVerdict: z
    .string()
    .describe(
      'A concise, non-alarming, and reassuring summary of the overall findings of the medical necessity analysis.'
    ),
});
export type GenerateAnalysisSummaryOutput = z.infer<typeof GenerateAnalysisSummaryOutputSchema>;

export async function generateAnalysisSummary(
  input: GenerateAnalysisSummaryInput
): Promise<GenerateAnalysisSummaryOutput> {
  return generateAnalysisSummaryFlow(input);
}

const generateAnalysisSummaryPrompt = ai.definePrompt({
  name: 'generateAnalysisSummaryPrompt',
  input: { schema: GenerateAnalysisSummaryInputSchema },
  output: { schema: GenerateAnalysisSummaryOutputSchema },
  prompt: `You are an expert medical AI assistant. Based on the following individual test analyses for a {{patientInfo.age}}-year-old {{patientInfo.gender}}, generate a concise, high-level summary.

Individual Test Analyses:
{{#each analysisItems}}
- Test: {{this.testName}}
  - Necessity: {{this.necessityBadge}}
  - Explanation: {{this.decisionExplanation}}
{{/each}}

Your task is to synthesize this information into a summary object with the following fields:
1.  **overallOvertestingRiskScore**: A numerical score (0-100) representing the risk of overtesting. Higher scores for more 'Optional' or 'Not Routinely Recommended' tests.
2.  **costSavingEstimate**: An estimated dollar amount saved by avoiding non-necessary tests. Assume an average cost of $150 for 'Optional' tests and $250 for 'Not Routinely Recommended' tests.
3.  **medicalUrgencyLevel**: 'Low', 'Medium', or 'High'. Base this on the necessary tests. High urgency for critical screening, Low for routine checks.
4.  **summaryVerdict**: A brief, reassuring, and non-alarming paragraph summarizing the findings. It should empower the patient for a discussion with their doctor.

Generate the output in the specified JSON format.`,
});

const generateAnalysisSummaryFlow = ai.defineFlow(
  {
    name: 'generateAnalysisSummaryFlow',
    inputSchema: GenerateAnalysisSummaryInputSchema,
    outputSchema: GenerateAnalysisSummaryOutputSchema,
  },
  async (input) => {
    const { output } = await generateAnalysisSummaryPrompt(input);
    if (!output) {
      throw new Error('Failed to generate analysis summary.');
    }
    return output;
  }
);
