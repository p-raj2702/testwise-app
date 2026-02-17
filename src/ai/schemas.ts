import { z } from 'genkit';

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
