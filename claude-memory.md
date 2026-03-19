# Agent Memory Log

> This file acts as persistent memory across sessions to keep track of core architecture decisions, specific user preferences, and ongoing tasks.

## User Preferences
- **Coding Style**: Focus on beautiful, production-quality UI using `shadcn/ui` and `Tailwind CSS`. Clean and minimal codebase.
- **Tooling**: Ensure any commands consider `npm`/`npx` execution within the appropriate `artifacts/astral` directory where the frontend code resides.
- **Communication**: Concise, direct, transparent about filesystem modifications. 

## Active Context / Architecture Decisions
- Transitioned landing page sections: removed "Testimonials" & "Why Choose Us" in favor of Trust Bar (Brand logos) and a 3-Step "How it Works" guide.
- Added a `FloatingWhatsApp` button component globally linked in `App.tsx`.
- Footer now contains a unified "30-Day Warranty" and "Service Areas" banner to boost user confidence.

## Current Focus
- Iterating on UI/UX polish for the public landing pages.
- Preparing for any required backend/database synchronization tasks (Supabase).
