# Job Hunt HQ

An AI-powered job search assistant that helps you evaluate opportunities, compare your resume against listings, generate personalized cover letters, and run live-transcribed interview prep.

## Features

- **Job Tracking** — Organize opportunities by status (researching, applied, interviewing, offer, rejected) with interest ratings and filtering.
- **AI Listing Evaluation** — Scores listings against your preferences across 8 categories (compensation, location, autonomy, culture fit, technical nature, AI-forward signals, schedule, red flags).
- **URL Extraction** — Paste a listing URL and the app fetches and parses it into structured data.
- **Resume Comparison** — Compares your resume (PDF) against job requirements, surfaces strengths and gaps.
- **Cover Letter Generation** — Personalized cover letters using your resume + listing context.
- **Company Research** — On-demand AI research, plus support for importing your own deep research markdown reports.
- **Interview Workspace** — Per-interview page with speakers, questions to ask, key points, quick notes, and live transcription via a local Scriberr server. Generates summaries from transcripts.
- **Activity Heatmap** — GitHub-style visualization of your job search momentum.
- **Demo Mode** — Toggle to explore the app with seeded fake data without touching real records.
- **Multi-LLM with Fallback** — Choose between Gemini (3.x / 2.5) and OpenAI (GPT-5 / GPT-4.1 / GPT-4o) models. Automatic cross-provider fallback when a model returns 503/429.

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Bun](https://bun.sh/) package manager
- [Convex](https://convex.dev/) account (free tier available)
- [Google AI Studio](https://aistudio.google.com/) account for a Gemini API key
- [OpenAI](https://platform.openai.com/) account for an OpenAI API key (used by the cross-provider fallback chain and any OpenAI model selections)

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/jacobprice12/JobSearchTracker.git
   cd JobSearchTracker
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your API keys:
   ```
   GEMINI_API_KEY=your_gemini_api_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   ```

   If you want interview transcription via Scriberr, also set:
   ```
   SCRIBERR_BASE_URL=http://localhost:8080
   SCRIBERR_JWT=
   NEXT_PUBLIC_SCRIBERR_UI_URL=http://localhost:8080
   ```

4. **Initialize Convex**
   ```bash
   bunx convex dev
   ```

   This will:
   - Prompt you to log in to Convex (or create an account)
   - Create a new Convex project
   - Deploy the database schema
   - Generate TypeScript types
   - Start the Convex development server

5. **Start the development server**

   In a new terminal:
   ```bash
   bun run dev
   ```

6. **Open [http://localhost:3000](http://localhost:3000)**

7. **Configure your profile**

   Click the Settings icon and fill in:
   - Personal info (used in cover letters)
   - Salary targets (drives evaluation scoring)
   - Location preferences
   - Work style preferences (what you seek, value, and avoid)
   - Default LLM model for AI tasks

### Usage

1. **Add a job** — Click "Add Job" and either paste a listing URL (auto-extracted) or enter the company / role manually.
2. **Run evaluation** — AI analyzes the listing against your preferences and produces category scores + an overall fit score.
3. **Upload your resume** — PDF format. Used for comparison and cover letter generation.
4. **Compare resume** — See requirement-by-requirement match analysis with strengths and gaps.
5. **Generate cover letter** — Editable, exportable letter using all stored context.
6. **Schedule interviews** — Each interview gets a workspace with speakers, questions, key points, and live transcript (Scriberr).
7. **Review activity** — The heatmap on the dashboard shows your weekly cadence.

### Scriberr Setup (Optional)

To enable local interview transcription:

1. Run [Scriberr](https://github.com/rishikanthc/scriberr) locally (Docker recommended).
2. Ensure Scriberr allows requests from this app:
   - Set `ALLOWED_ORIGINS=http://localhost:3000` (or your app host)
   - Set `JWT_SECRET` (and use the same value for `SCRIBERR_JWT` in `.env.local`)
3. Start Scriberr, then use the Transcript dialog on each interview to launch the recorder.

## Tech Stack

- **Frontend**: [Next.js 15](https://nextjs.org/) (App Router, Turbopack), [React 19](https://react.dev/)
- **Backend**: [Convex](https://convex.dev/) (real-time database + serverless functions)
- **AI**: [Google Gemini](https://ai.google.dev/) and [OpenAI](https://platform.openai.com/) with automatic cross-provider fallback
- **Transcription**: [Scriberr](https://github.com/rishikanthc/scriberr) (self-hosted, optional)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/), [Base UI](https://base-ui.com/)
- **Icons**: [Tabler Icons](https://tabler.io/icons)

## Development

```bash
# Run development server (Next.js)
bun run dev

# Run Convex development server (in separate terminal)
bunx convex dev

# Type check
bunx tsc --noEmit

# Lint
bun run lint

# Build for production
bun run build
```

## Project Structure

```
├── convex/                       # Convex backend
│   ├── schema.ts                 # Database schema
│   ├── jobs.ts                   # Job CRUD
│   ├── settings.ts               # User settings
│   ├── activity.ts               # Activity heatmap aggregation
│   ├── notes.ts                  # Per-job notes
│   ├── resume.ts                 # Resume storage
│   ├── interviews.ts             # Interview CRUD
│   ├── transcripts.ts            # Transcript storage
│   ├── evaluateListing.ts        # AI listing evaluation
│   ├── compareResume.ts          # AI resume vs. listing comparison
│   ├── generateCoverLetter.ts    # AI cover letter generation
│   ├── extractFromUrl.ts         # URL → structured listing
│   ├── extractResume.ts          # PDF → structured resume
│   ├── parseReport.ts            # Deep research markdown → structured
│   ├── researchCompany.ts        # AI company research
│   ├── summarizeTranscript.ts    # Transcript → key points
│   └── lib/
│       └── llm.ts                # Multi-provider LLM client (Gemini + OpenAI)
├── docs/
│   └── forge-v3/                 # Internal design docs + SQL migrations
├── src/
│   ├── app/                      # Next.js pages
│   │   ├── page.tsx              # Dashboard
│   │   ├── settings/             # Settings page
│   │   ├── jobs/                 # Job detail pages
│   │   ├── interviews/[id]/      # Interview workspace
│   │   └── api/scriberr/         # Scriberr proxy routes
│   ├── components/               # React components
│   ├── hooks/                    # Custom hooks (demo mode, recording, etc.)
│   └── lib/                      # Shared utilities + LLM model registry
└── ...
```

## License

MIT
