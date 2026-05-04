# Job Hunt HQ

An AI-powered job search assistant that helps you evaluate opportunities, compare your resume against listings, and generate personalized cover letters.

## Features

- **Job Tracking** - Organize opportunities by status (researching, applied, interviewing, offer, rejected)
- **AI Listing Evaluation** - Automatically scores job listings against your preferences (compensation, location, autonomy, culture fit)
- **Resume Comparison** - Compares your resume against job requirements and identifies strengths and gaps
- **Cover Letter Generation** - Creates personalized cover letters using context from your resume and the job listing
- **Company Research** - Upload research reports for deeper context on potential employers
- **Activity Heatmap** - Visualize your job search momentum
- **Interest Rating** - Rate and filter jobs by interest level
- **Interview Transcripts (Local)** - Connects to a local Scriberr server for interview recording/transcripts

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Bun](https://bun.sh/) package manager
- [Convex](https://convex.dev/) account (free tier available)
- [Google AI Studio](https://aistudio.google.com/) account for Gemini API key

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/job-hunt-hq.git
   cd job-hunt-hq
   ```

2. **Install dependencies**
   ```bash
   bun install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your Gemini API key:
   ```
   GEMINI_API_KEY=your_api_key_here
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

   Click the Settings icon and fill in your preferences:
   - Personal info (for cover letters)
   - Salary targets (for evaluation scoring)
   - Location preferences
   - Work style preferences (what you seek, value, and avoid)

### Usage

1. **Add a job** - Click "Add Job" and enter the company name and role title
2. **Paste the listing** - Add the full job description text
3. **Run evaluation** - AI analyzes the listing against your preferences
4. **Upload your resume** - PDF format, used for comparison and cover letters
5. **Compare resume** - See how your experience matches the requirements
6. **Generate cover letter** - Creates a personalized letter based on all context

### Scriberr Setup (Optional)

To enable local interview transcription:

1. Run Scriberr locally (Docker recommended).
2. Ensure Scriberr allows requests from this app:
   - Set `ALLOWED_ORIGINS=http://localhost:3001` (or your app host)
   - Set `JWT_SECRET` (and use the same value for `SCRIBERR_JWT`)
3. Start Scriberr, then use the Transcript dialog on each interview to launch the recorder.

## Tech Stack

- **Frontend**: [Next.js 15](https://nextjs.org/) (App Router), [React 19](https://react.dev/)
- **Backend**: [Convex](https://convex.dev/) (real-time database + serverless functions)
- **AI**: [Google Gemini](https://ai.google.dev/) for evaluations and generation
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
├── convex/              # Convex backend
│   ├── schema.ts        # Database schema
│   ├── jobs.ts          # Job CRUD operations
│   ├── settings.ts      # User settings
│   ├── evaluateListing.ts    # AI listing evaluation
│   ├── generateCoverLetter.ts # AI cover letter generation
│   └── ...
├── src/
│   ├── app/             # Next.js pages
│   │   ├── page.tsx     # Dashboard
│   │   ├── settings/    # Settings page
│   │   └── jobs/        # Job detail pages
│   ├── components/      # React components
│   └── lib/             # Utilities
└── ...
```

## License

MIT
