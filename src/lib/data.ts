export type PatientInfo = {
  patientAge: number;
  patientGender: string;
}

export type ReportItem = {
  id: string;
  reportId: string;
  testName: string;
  necessityBadge: 'Necessary' | 'Optional' | 'Not Routinely Recommended';
  evidenceLevel: 'High' | 'Moderate' | 'Low';
  decisionExplanation: string;
  whenBecomesNecessary: string;
  watchfulWaitingPossible: boolean;
  lowerCostAlternative: string;
};

export type AnalysisReport = {
  id: string;
  userId: string;
  prescriptionId: string;
  reportDateTime: string;
  overallOvertestingRiskScore: number;
  costSavingEstimate: number;
  medicalUrgencyLevel: 'Low' | 'Medium' | 'High';
  summaryVerdict: string;
  downloadUrl: string;
  isSaved: boolean;
  testCount: number;
};


export const mockReport: any = {
  id: '12345',
  patientInfo: {
    age: 45,
    gender: 'Male',
  },
  riskSummary: {
    overtestingRisk: 'Medium',
    costSavingEstimate: 350,
    medicalUrgency: 'Low',
  },
  analysis: [
    {
      testName: 'Complete Blood Count (CBC)',
      necessity: 'Necessary',
      evidenceLevel: 'High',
      explanation:
        'A CBC is a fundamental test that provides critical information about your overall health, including the status of your red blood cells, white blood cells, and platelets. For a 45-year-old male, it serves as a crucial baseline and can help detect a wide range of conditions such as anemia, infection, or certain types of cancer. Global health guidelines strongly support its use in routine check-ups and for investigating non-specific symptoms.',
      whenNecessary:
        'This test is considered broadly necessary for routine health assessment and when any systemic illness is suspected.',
      watchfulWaiting:
        'Not applicable. As a foundational diagnostic test, it provides essential health information that guides further medical decisions.',
      alternatives:
        'There are no single low-cost alternatives that provide the same breadth of information as a Complete Blood Count.',
    },
    {
      testName: 'MRI of the Lumbar Spine',
      necessity: 'Optional',
      evidenceLevel: 'Moderate',
      explanation:
        "For lower back pain without 'red flag' symptoms (like fever, significant trauma, or neurological deficits), an MRI is often considered optional as a first step. Many cases of back pain resolve with conservative treatment within a few weeks. Clinical guidelines recommend against immediate imaging for non-specific back pain to avoid unnecessary procedures and costs.",
      whenNecessary:
        'An MRI becomes necessary if the back pain persists for more than 6 weeks despite conservative treatment, or if there are red flag symptoms such as weakness in the legs, loss of bladder control, or a history of cancer.',
      watchfulWaiting:
        'Yes, watchful waiting combined with conservative care (e.g., physical therapy, pain management) is the standard approach for 4-6 weeks if no red flag symptoms are present.',
      alternatives:
        'Initial assessment typically involves a physical examination. X-rays are a lower-cost imaging alternative but are less detailed for soft tissues and are generally only recommended if a fracture is suspected.',
    },
    {
      testName: 'Vitamin D Test',
      necessity: 'Not Routinely Recommended',
      evidenceLevel: 'Low',
      explanation:
        'Routine screening for Vitamin D deficiency in the general adult population without specific risk factors is not recommended by most major medical organizations. While Vitamin D is important, widespread testing has not been shown to improve health outcomes and can contribute to over-treatment. The test is often not covered by insurance without specific medical justification.',
      whenNecessary:
        'Testing is appropriate for individuals with bone conditions like osteoporosis, certain chronic diseases (e.g., kidney or liver disease), or symptoms of severe deficiency like bone pain.',
      watchfulWaiting:
        'Yes. For most people, ensuring adequate sun exposure and a balanced diet, or taking a standard-dose supplement, is a safe and effective approach without needing a test.',
      alternatives:
        'No direct alternative test exists. The alternative approach is empiric supplementation with a standard dose (e.g., 600-800 IU daily) of Vitamin D, which is safe for most adults.',
    },
  ],
};
