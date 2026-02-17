import { config } from 'dotenv';
config();

import '@/ai/flows/extract-medical-tests-from-prescription.ts';
import '@/ai/flows/generate-medical-necessity-analysis.ts';
import '@/ai/flows/generate-analysis-summary.ts';
