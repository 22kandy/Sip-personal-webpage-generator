RS Webpage crafter.
PROJECT: LinkedIn to Personal Webpage Generator

GOAL: Create a single-file, highly interactive Next.js web application UI that allows professionals to transform a standardized LinkedIn PDF profile into a personalized, creative, and fully controllable portfolio website preview. The goal is to provide a complete front-end experience for customizing the public-facing professional profile.

TECH STACK (MANDATORY)
Framework: Next.js / Functional React Component (Must be in a single .jsx file).
Styling: Tailwind CSS (Modern, professional aesthetic).
3D/Visuals: React Three Fiber (R3F) for rendering subtle, non-intrusive 3D particles or simple geometric effects in the background of the final preview template.
Database/Auth: Supabase (Simulate user authentication and data persistence. All real Supabase API calls must be replaced with console.log() and clear comments indicating the exact function signature for storage/retrieval of the profile data).

FUNCTIONAL REQUIREMENTS

Authentication UI: A simple mock login/signup form where clicking "Login" proceeds to the main app interface.

PDF Upload & Parsing Simulation:

Provide a drag-and-drop zone for PDF upload.

Crucial: Do not implement full OCR. Instead, clicking the upload button must call a mock JavaScript function (mockParsePDF(file)) that immediately returns a standardized, structured JSON object representing the extracted profile data (see Data Requirements).

Creative Editor Workspace:

Display the parsed data sections (Name/Title, Summary, Experience Blocks, Education Blocks, Skills List) as distinct, visible UI components.

Drag-and-Drop Reordering: Enable intuitive drag-and-drop functionality to allow the user to rearrange the order of these sections.

Content Editing: Implement a mechanism (e.g., a modal or inline input) for the user to click and edit the text content of any section (e.g., edit an experience description).

Template Selection:

Provide a horizontal scrollable picker for 3 distinct, visually unique templates (e.g., "Minimalist", "Executive", "3D Creative").

The "3D Creative" template must be the one that renders the R3F particle effect.

Live Preview: A dynamic area that updates in real-time to show how the personalized page will look with the current section order and selected template.

Publish Flow: A "Publish" button that, on click, displays a custom, randomized mock URL (e.g., myprofile.com/user-uuid) and social media sharing buttons (Twitter/LinkedIn/Copy Link).

DATA REQUIREMENTS (Mock JSON Structure)

The mock parsing function must return an object with the following structure to populate the editor:

const mockProfileData = {
    userId: "mock-user-12345",
    name: "Alexandria J. Chen",
    title: "Senior Product Manager | AI & SaaS",
    sections: [
        { id: 's1', type: 'summary', title: 'Summary', content: 'Visionary leader with 8+ years experience...' },
        { id: 's2', type: 'experience', title: 'Experience', content: [
            { company: 'Tech Innovate', role: 'Sr. Product Manager', dates: '2021-Present', desc: 'Led development of AI features...' },
            { company: 'Startup XYZ', role: 'Product Analyst', dates: '2018-2021', desc: 'Managed feature backlog...' }
        ]},
        { id: 's3', type: 'education', title: 'Education', content: [
            { institution: 'Stanford University', degree: 'MBA' },
            { institution: 'MIT', degree: 'B.S. Computer Science' }
        ]},
        { id: 's4', type: 'skills', title: 'Key Skills', content: ['TypeScript', 'Tailwind CSS', 'AWS', 'Agile', 'MLOps'] }
    ]
};


ACCEPTANCE CRITERIA

The React Three Fiber (R3F) integration must be visible and smoothly animated, specifically within the "3D Creative" template.

The UI must clearly demonstrate the drag-and-drop reordering capability.

The design must be clean, modern, and utilize Tailwind CSS extensively.

All Supabase logic is mocked/commented, and the app runs without external configuration.