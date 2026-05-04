# Project Guidelines

## Package Manager
This project uses **bun** instead of npm/yarn. Use `bun` for all package management and script execution:
- `bun install` - Install dependencies
- `bun run dev` - Start development server
- `bun run build` - Build for production
- `bun run lint` - Run linter
- `bunx` instead of `npx` for one-off package execution

## Tech Stack
- Next.js 15 (App Router)
- React 19
- Convex (backend/database)
- Tailwind CSS v4
- Base UI components
- TypeScript

## Project Structure
- `src/app/` - Next.js pages and layouts
- `src/components/` - React components
- `src/components/ui/` - Base UI primitives
- `src/components/filters/` - Filter components (status, interest, sort)
- `convex/` - Convex backend functions and schema

## Development Workflow
- **Never start a dev server** - one is always already running
- After making changes, only run type checks and lints:
  - `bun run lint` - Run linter
  - `bunx tsc --noEmit` - Type check

## Styling Conventions
- Use `cn()` utility from `@/lib/utils` for conditional classes
- Follow existing component patterns (see `view-toggle.tsx` for segmented controls)
- Use Tabler icons (`@tabler/icons-react`)
- Monospace numbers: `font-mono tabular-nums`
- Purple accent is the primary color

## Code Quality
- **Always use `/frontend-design`** when doing frontend design work (creating or updating UI components, pages, or layouts)
- **Always consider `/react-best-practices`** when designing and implementing React/Next.js solutions
- **Never disable linting rules** - always fix issues properly following React best practices
- React 19 patterns:
  - Use `useSyncExternalStore` for hydration-safe localStorage/external state
  - Use `key` prop to reset component state when props change (not useEffect + setState)
  - Compute `Date.now()` once with `useMemo` or pass as prop, never call during render
  - Prefer conditional rendering over mounted state for client-only components
