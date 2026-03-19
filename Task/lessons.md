# Lessons Learned

> Track important debugging conclusions, gotchas, and solutions encountered during development. This prevents repeating the same mistakes.

## Frontend / React
- **TypeScript & Framer Motion (Variants)**: When defining `Variants` for Framer Motion, avoid combining incompatible typed structures in the `transition` object. Pre-existing type issues exist in components like `About.tsx` and `Careers.tsx` due to strict typing.
- **Component Placement**: Global sticky UI components (like `FloatingWhatsApp`) should be placed at the root router level (e.g., inside `App.tsx`) to persist across all views without unmounting.

## Build & Tooling
- **Type Checking**: Run `npm run typecheck` periodically to catch TypeScript compilation errors early, as the dev server may suppress them depending on the Vite setup.

## UI/UX Design
- **Hierarchy Refactoring**: Removing bulky text sections (like standard testimonial blocks) and replacing them with quick visual cues (e.g., Trust Logos, Icon-based "How it Works" steps) significantly improves the modern feel of a landing page without losing credibility.
