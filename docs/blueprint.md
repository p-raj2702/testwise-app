# **App Name**: TestWise

## Core Features:

- Prescription Upload: Allow users to upload prescriptions in various formats (image, PDF) with drag and drop support, image preview, and file validation.
- Data Extraction and Clinical Guideline Matching: Parse prescription data, extract test names, and match them against global clinical guidelines using an AI tool. Handle errors due to blurry or unreadable prescriptions by providing clear recovery steps.
- Medical Necessity Analysis: Generate a medical necessity score for each test based on clinical guidelines and provide an evidence-based report. Include information on when the test becomes necessary and lower-cost alternatives.
- Risk Summary Panel: Provide an overall overtesting risk score, cost-saving estimate, and medical urgency level to help users understand the potential risks and benefits of the prescribed tests.
- Downloadable Report: Generate a clean, medical report-style UI with guideline references and a summary verdict. Allow users to download the report as a PDF and share it with family.
- User Authentication: Implement secure user authentication using Firebase Auth for login, signup, and session management.
- Data Storage: Persist reports, test trends and user history using Firestore. Data is encrypted and never shared.

## Style Guidelines:

- Primary color: Muted blue (#64B5F6), conveying a sense of calm and medical credibility.
- Background color: Soft white (#F9FAFA), providing a clean and professional backdrop.
- Accent color: Calm grey (#90A4AE), used for UI elements that require less focus.
- Body and headline font: 'Inter', a sans-serif font chosen for its modern, clean, and readable appearance, suitable for both headlines and body text.
- Note: currently only Google Fonts are supported.
- Medical icons: Use clear and recognizable medical icons throughout the application to enhance usability and understanding.
- Soft card layouts: Use soft card layouts with rounded (2xl) corners and light shadows to create a modern, clean interface.
- Calm micro-animations: Implement calm micro-animations to provide feedback and enhance the user experience without being distracting.