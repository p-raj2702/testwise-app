'use server';
/**
 * @fileOverview This file implements a Genkit flow to extract medical diagnostic tests and patient information
 * from an uploaded prescription. It parses the document and identifies relevant data points for further analysis.
 *
 * - extractMedicalTestsFromPrescription - A function that orchestrates the extraction process.
 * - ExtractMedicalTestsFromPrescriptionInput - The input type for the extraction function.
 * - ExtractMedicalTestsFromPrescriptionOutput - The return type for the extraction function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ExtractMedicalTestsFromPrescriptionInputSchema = z.object({
  prescriptionDataUri: z
    .string()
    .describe(
      "A medical prescription document (image or PDF), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  age: z.number().int().min(0).max(120).describe('The age of the patient.'),
  gender: z
    .enum(['Male', 'Female', 'Other', 'Prefer not to say'])
    .describe('The gender of the patient.'),
  symptoms: z
    .string()
    .optional()
    .describe('Optional: A description of the patient\'s symptoms.'),
});
export type ExtractMedicalTestsFromPrescriptionInput = z.infer<
  typeof ExtractMedicalTestsFromPrescriptionInputSchema
>;

const ExtractMedicalTestsFromPrescriptionOutputSchema = z.object({
  patientInfo: z
    .object({
      age: z.number().int().describe('The age of the patient.'),
      gender: z.string().describe('The gender of the patient.'),
      symptoms: z
        .string()
        .optional()
        .describe('The provided or extracted symptoms of the patient.'),
    })
    .describe('Patient demographic information.'),
  extractedTests: z
    .array(
      z.object({
        testName: z
          .string()
          .describe('The identified common name of the diagnostic test (e.g., "MRI Brain", "CBC").'),
        rawText: z
          .string()
          .describe('The exact text segment from the prescription identifying this test.'),
      })
    )
    .describe('An array of diagnostic tests identified from the prescription.'),
});
export type ExtractMedicalTestsFromPrescriptionOutput = z.infer<
  typeof ExtractMedicalTestsFromPrescriptionOutputSchema
>;

export async function extractMedicalTestsFromPrescription(
  input: ExtractMedicalTestsFromPrescriptionInput
): Promise<ExtractMedicalTestsFromPrescriptionOutput> {
  return extractMedicalTestsFromPrescriptionFlow(input);
}

const extractMedicalTestsPrompt = ai.definePrompt({
  name: 'extractMedicalTestsPrompt',
  input: { schema: ExtractMedicalTestsFromPrescriptionInputSchema },
  output: { schema: ExtractMedicalTestsFromPrescriptionOutputSchema },
  prompt: `You are an expert medical assistant trained to accurately extract information from medical prescriptions.

Carefully analyze the provided prescription document and patient details to identify all listed diagnostic tests and confirm patient demographics.

Patient Age: {{{age}}}
Patient Gender: {{{gender}}}
Patient Symptoms (if provided): {{{symptoms}}}

Prescription Document: {{media url=prescriptionDataUri}}

Your task is to:
1. Accurately identify all diagnostic tests (e.g., MRI, CT scan, X-ray, complete blood count, blood sugar test, urine analysis, ultrasound, endoscopy, etc.) listed in the prescription.
2. For each identified test, extract its common name and the exact raw text snippet from the prescription that refers to it.
3. Confirm the patient's age and gender as provided, and include the symptoms.

If the prescription is blurry, unreadable, or no tests can be clearly identified, provide an empty array for 'extractedTests'. Ensure the output strictly follows the specified JSON format.`,
});

const extractMedicalTestsFromPrescriptionFlow = ai.defineFlow(
  {
    name: 'extractMedicalTestsFromPrescriptionFlow',
    inputSchema: ExtractMedicalTestsFromPrescriptionInputSchema,
    outputSchema: ExtractMedicalTestsFromPrescriptionOutputSchema,
  },
  async (input) => {
    const { output } = await extractMedicalTestsPrompt(input);
    if (!output) {
      throw new Error('Failed to extract medical tests from prescription.');
    }
    return output;
  }
);
