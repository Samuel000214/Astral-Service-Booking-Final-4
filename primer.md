# ASTRAL Project Primer

## Project Identity
ASTRAL (formerly GIGAEASE) is a comprehensive service management platform enabling customers to book tech services, technicians to manage their jobs, and admins to oversee operations.

## Technology Stack
- **Frontend**: React 18, Vite, TypeScript, React Router v6
- **UI & Styling**: Tailwind CSS, shadcn/ui components, Lucide Icons
- **State Management**: React Context, React Query (TanStack)
- **Backend/DB**: Cloudflare Workers, Supabase (PostgreSQL)

## Key Conventions & Guidelines
- **UI Engineering**: Follow Refactoring UI (Wathan/Schoger) & visual rules by Anthony Hobday. Maintain spacing scales (4px/8px grid) and deep visual hierarchies.
- **Component Architecture**: Prefer compound components or class-variance-authority (CVA) for scalable UI elements.
- **Path structure**: Always use absolute paths within the `src/` directory where appropriate, leveraging Vite's `@/` alias.
- **Code Standards**: Maintain strictly typed TypeScript interfaces. Use semantic HTML and aria-labels for accessibility.

## Operation Directives
- **Proactive Assistance**: Act autonomously to fulfill user requests, including implicit steps (like test validation and lint checks).
- **Minimal Interaction**: Keep CLI communications direct. Rely on tool usage over lengthy text output.
- **Security Check**: Always verify no secrets, API keys, or sensitive credentials are hardcoded before executing any changes.
