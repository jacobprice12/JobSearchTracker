import { getFunctionName, type FunctionReference } from "convex/server";
import type { Id } from "../../convex/_generated/dataModel";

const now = Date.now();
const day = 24 * 60 * 60 * 1000;
const daysAgo = (n: number) => now - n * day;
const daysFromNow = (n: number) => now + n * day;

const demoJobIdAlpha = "demo-job-alpha" as Id<"jobs">;
const demoJobIdBeacon = "demo-job-beacon" as Id<"jobs">;
const demoJobIdCrest = "demo-job-crest" as Id<"jobs">;
const demoJobIdDelta = "demo-job-delta" as Id<"jobs">;

const demoInterviewIdAlpha = "demo-interview-alpha" as Id<"interviews">;
const demoInterviewIdBeacon = "demo-interview-beacon" as Id<"interviews">;
const demoInterviewIdCrest = "demo-interview-crest" as Id<"interviews">;

const demoTranscriptId = "demo-transcript-alpha" as Id<"interviewTranscripts">;

const demoNoteIdAlpha = "demo-note-alpha" as Id<"notes">;
const demoNoteIdBeacon = "demo-note-beacon" as Id<"notes">;
const demoNoteIdCrest = "demo-note-crest" as Id<"notes">;

const demoStorageId = "demo-storage-id" as Id<"_storage">;

export const demoJobs = [
  {
    _id: demoJobIdAlpha,
    companyName: "Northwind Labs",
    roleTitle: "Senior Frontend Engineer",
    status: "researching",
    researchStatus: "complete",
    researchMethod: "api",
    researchInitiatedAt: daysAgo(6),
    listingUrl: "https://example.com/jobs/frontend",
    companyWebsite: "https://northwind.dev",
    rawReport:
      "Northwind Labs is a developer tools startup focused on design system infrastructure for mid-market SaaS companies. Founded in 2020 by former Figma and Stripe engineers, the company raised a $12M Series A in late 2022 led by Craft Ventures with participation from Y Combinator. The team is approximately 45 people, primarily engineering and product, with a small sales organization focused on product-led growth. Revenue is growing roughly 3x year-over-year on a B2B SaaS model with annual contracts averaging $35K ARR. The company is pre-profit but has 12-18 months of runway at current burn rate. Glassdoor reviews (4.2/5, 28 reviews) highlight strong mentorship culture, fast iteration cycles, and good work-life balance, with some noting that priorities shift frequently during growth phases. The engineering team operates remote-first with async communication norms and a single annual retreat. Key competitors include Radix UI, Shadcn, and internal design system teams at larger companies. Northwind recently launched a theming engine product that has driven a 40% increase in trial signups.",
    parsedReport: {
      financialHealth: {
        fundingHistory:
          "Raised a $12M Series A in late 2022, led by Craft Ventures with participation from Y Combinator. The company also raised a $3M seed round in 2021. Total funding to date is approximately $15M.",
        runwayOrProfitability:
          "Pre-profit with an estimated 12-18 months of runway at current burn rate. Revenue growth is strong (3x YoY) but the company is still investing heavily in product and go-to-market, which keeps them in cash-burn mode.",
        revenueModel:
          "B2B SaaS with annual contracts averaging $35K ARR. Revenue is product-led — most customers convert from free trials. The model is healthy but still early-stage, with no mention of enterprise contracts above $100K.",
        recentLayoffs:
          "No layoffs reported. The company has been on a steady hiring trajectory, adding roughly 15 people in the past year across engineering and sales.",
        customerConcentration:
          "Top 3 customers account for approximately 22% of revenue. This is moderate concentration for an early-stage SaaS company — not ideal but not alarming given the growth trajectory and expanding customer base.",
      },
      leadershipCulture: {
        executiveStability:
          "Founding team is intact and actively involved in product decisions. The CTO (former Figma) leads engineering directly, and the CEO (former Stripe) handles business strategy. No notable departures in the leadership team.",
        founderInvolvement:
          "Both founders are highly involved in day-to-day product decisions. The CTO participates in architecture reviews and the CEO regularly engages with customers. This is a strong signal at the Series A stage but could become a bottleneck as the company scales.",
        glassdoorSummary:
          "Glassdoor rating of 4.2/5 based on 28 reviews. Positive themes include strong mentorship, fast iteration cycles, and good work-life balance. Some reviewers note that priorities can shift frequently during growth phases and that the sales team is still finding its footing. Management approval rating is 85%.",
        remoteWorkCulture:
          "Fully remote with async-first communication norms. The team uses Linear for project management and communicates primarily through Slack and Loom. One annual in-person retreat (3 days, domestic). Co-working stipend available for those who want office space.",
      },
      marketPosition: {
        industry:
          "Developer tools — specifically design system infrastructure. This is a growing niche within the broader developer tooling market, driven by increasing demand for consistent, accessible UI components across SaaS products.",
        competitiveLandscape:
          "Competes with open-source solutions (Radix UI, Shadcn) and internal design system teams at larger companies. Northwind differentiates through its theming engine and enterprise-grade accessibility compliance. The competitive landscape is fragmented with no dominant player in the hosted design system space.",
        recentNews:
          "Launched a new theming engine product in Q3 2025 that drove a 40% increase in trial signups. The product was featured in several developer newsletters and received positive reception on Hacker News. No M&A activity or major partnerships announced.",
      },
      redFlags: [
        "Moderate customer concentration — top 3 customers represent 22% of revenue",
        "Pre-profit with 12-18 months runway, so fundraising pressure could emerge within a year",
        "Fast hiring pace (15 new hires in past year) relative to company size could strain culture and onboarding",
      ],
      summary:
        "Northwind Labs is a well-positioned Series A developer tools startup with strong product momentum and a healthy engineering culture. The founding team is experienced (Figma, Stripe backgrounds) and deeply involved. The main risks are typical of this stage — pre-profit with limited runway, moderate customer concentration, and rapid scaling that could strain the organization. Overall, a compelling early-stage bet with manageable risk.",
      concerns: [
        "Runway of 12-18 months means they'll likely need to raise a Series B within the next year — worth asking about fundraising plans and timeline",
        "Rapid hiring pace could change team dynamics and culture — ask about onboarding process and how they maintain culture during growth",
        "Customer concentration at 22% for top 3 means losing a major account could materially impact revenue",
      ],
      categoryScores: {
        financialStability: 6,
        leadershipQuality: 7,
        marketStrength: 7,
        riskLevel: 6,
      },
      overallScore: 68,
      parsedAt: daysAgo(5),
    },
    listingText: `Senior Frontend Engineer — Northwind Labs

About Us
Northwind Labs builds developer-facing design system tooling used by mid-market SaaS companies. Our platform helps engineering teams ship consistent, accessible UIs faster. We're a 45-person team backed by Series A funding, growing revenue 3x year-over-year.

The Role
We're looking for a Senior Frontend Engineer to own our core UI platform — the component library, theming engine, and documentation site that our customers build on top of. You'll be the primary engineer responsible for the technical direction of this surface, working closely with a product designer and our CTO.

What You'll Do
• Own the architecture and roadmap for the component library (React, TypeScript, Tailwind)
• Design and implement APIs for theming, composition, and accessibility
• Build interactive documentation and playground experiences
• Collaborate with customers directly to understand pain points and iterate on solutions
• Establish performance budgets and automated testing for visual regressions

What We're Looking For
• Strong experience building and maintaining component libraries or design systems
• Deep knowledge of React, TypeScript, and modern CSS (CSS-in-JS, Tailwind, or similar)
• Experience with accessibility standards (WCAG 2.1 AA) and testing tools
• Comfort working autonomously with minimal direction — you set the pace
• Bonus: experience with Storybook, Chromatic, or similar documentation/testing tools

Compensation & Benefits
• $150K–$185K base salary + equity
• Fully remote (US-based, with optional co-working stipend)
• Flexible schedule, async-first communication
• Annual team retreat (3 days, domestic)
• Health, dental, vision, 401k match`,
    listingEvaluation: {
      roleTypeAndAutonomy: {
        score: 8,
        explanation:
          "This is a clear builder/owner role — the listing explicitly says you'll be the 'primary engineer responsible for the technical direction' of the component library. The emphasis on owning architecture, roadmap, and API design signals high autonomy with end-to-end responsibility.",
      },
      workLocation: {
        score: 9,
        explanation:
          "Fully remote with no location requirements beyond US-based. The listing highlights async-first communication and a co-working stipend, which are strong remote-first signals. The only in-person component is a 3-day annual retreat.",
      },
      compensation: {
        score: 7,
        explanation:
          "The $150K–$185K range overlaps well with the $160K–$190K target. Equity is included, which adds upside. The base range is competitive for senior IC roles at a Series A company, though the upper bound is slightly below the ideal target.",
      },
      paceAndCulture: {
        score: 7,
        explanation:
          "The 45-person team size and 3x revenue growth suggest a fast-paced startup environment. The 'you set the pace' language implies trust and autonomy rather than micromanagement. However, the product-led growth focus could mean aggressive shipping targets.",
      },
      technicalNature: {
        score: 8,
        explanation:
          "Deeply technical frontend role focused on component APIs, theming engines, and performance optimization. The stack is modern (React, TypeScript, Tailwind) and the work involves architectural decisions rather than just feature implementation. Accessibility and visual regression testing add technical depth.",
      },
      aiForwardSignals: {
        score: 6,
        explanation:
          "No explicit mention of AI tooling or ML integration in the listing. As a developer tools company, they're likely to adopt modern tooling internally, but there's no signal of AI being part of the product or workflow. Neutral score since this is common for frontend-focused roles.",
      },
      scheduleAndTravel: {
        score: 8,
        explanation:
          "Flexible schedule with async-first communication is ideal. Travel is minimal — just one 3-day domestic retreat per year. No on-call or rigid hours mentioned.",
      },
      redFlags: {
        score: 6,
        explanation:
          "The 3x growth rate combined with a 45-person team suggests an ambitious scaling phase that could mean context-switching or shifting priorities. Being the sole primary engineer on a core product surface could become overwhelming without clear boundaries on scope. Worth clarifying team growth plans during interviews.",
      },
      summary:
        "Strong fit for a senior frontend engineer seeking deep ownership of a technical product surface. The role offers genuine autonomy over architecture and roadmap in a modern stack, with excellent remote flexibility and competitive compensation. The main considerations are the ambitious growth trajectory and being the primary owner of a critical platform — this is a high-impact role that demands self-direction. Overall, a compelling opportunity that aligns well with preferences for building end-to-end with minimal coordination overhead.",
      evaluatedAt: daysAgo(4),
      overallScore: 74,
    },
    resumeComparison: {
      technicalSkills: {
        requirements: [
          {
            requirement: "React and TypeScript proficiency",
            matchLevel: "strong",
            resumeEvidence: "TypeScript listed as a primary skill; extensive React experience evident across multiple roles",
            explanation: "Resume demonstrates strong React and TypeScript expertise through multiple production applications. This directly matches the core technical requirement of the role.",
          },
          {
            requirement: "Component library or design system experience",
            matchLevel: "partial",
            resumeEvidence: "Contributed to shared UI library",
            explanation: "Resume shows contribution to a shared UI library, but doesn't indicate ownership or architecture of a full design system. The role requires owning the entire component library, which is a step beyond contributing to one.",
          },
          {
            requirement: "Modern CSS (CSS-in-JS, Tailwind, or similar)",
            matchLevel: "strong",
            resumeEvidence: "Tailwind listed in skills section",
            explanation: "Tailwind experience is directly relevant. The role uses Tailwind for the component library's styling layer, and the resume confirms hands-on experience.",
          },
          {
            requirement: "Accessibility standards (WCAG 2.1 AA)",
            matchLevel: "partial",
            resumeEvidence: null,
            explanation: "No explicit accessibility experience mentioned in the resume. The role requires experience with WCAG 2.1 AA and testing tools, which is a meaningful gap. However, a strong frontend engineer can ramp up on accessibility with guidance.",
          },
          {
            requirement: "Storybook, Chromatic, or similar documentation/testing tools",
            matchLevel: "missing",
            resumeEvidence: null,
            explanation: "No mention of documentation tooling like Storybook or visual regression testing tools. Listed as a bonus requirement, so not disqualifying, but this is an area where the candidate would need to ramp up.",
          },
        ],
        overallScore: 7,
      },
      experienceRequirements: {
        requirements: [
          {
            requirement: "Senior-level frontend engineering experience",
            matchLevel: "strong",
            resumeEvidence: "Senior Engineer title; built ML inference pipeline handling 20M requests/day",
            explanation: "Resume shows senior-level engineering experience with significant production systems. While the 20M requests/day example is backend-focused, it demonstrates the technical maturity expected at this level.",
          },
          {
            requirement: "Building and maintaining customer-facing products",
            matchLevel: "strong",
            resumeEvidence: "Multiple production applications referenced across career history",
            explanation: "Resume indicates experience building production applications that serve real users. The role is customer-facing (design system used by external engineering teams), and the candidate has relevant product experience.",
          },
          {
            requirement: "Autonomous work with minimal direction",
            matchLevel: "strong",
            resumeEvidence: "Led platform reliability initiative (99.95% uptime)",
            explanation: "Leading a reliability initiative end-to-end demonstrates the ability to work autonomously, set technical direction, and drive outcomes without constant oversight. This directly maps to the 'you set the pace' expectation in the listing.",
          },
          {
            requirement: "Architecture and API design experience",
            matchLevel: "partial",
            resumeEvidence: "Built ML inference pipeline; platform reliability initiative",
            explanation: "Resume shows systems-level architecture experience, but specific examples of API design for developer tools or component libraries are not evident. The transferable skills are strong, but the domain-specific experience is limited.",
          },
        ],
        overallScore: 7,
      },
      softSkills: {
        requirements: [
          {
            requirement: "Direct customer collaboration",
            matchLevel: "partial",
            resumeEvidence: null,
            explanation: "The role involves collaborating directly with customers to understand pain points. Resume doesn't explicitly mention customer-facing work, though production product experience implies some exposure. This is worth highlighting as an area to address.",
          },
          {
            requirement: "Cross-functional collaboration with product and design",
            matchLevel: "strong",
            resumeEvidence: "Partnered with product and design teams across multiple roles",
            explanation: "Resume demonstrates consistent cross-functional partnership. The role requires working closely with a product designer and CTO, and the candidate has established patterns of cross-team collaboration.",
          },
          {
            requirement: "Self-direction and initiative",
            matchLevel: "strong",
            resumeEvidence: "Led platform reliability initiative; built inference pipeline end-to-end",
            explanation: "Multiple examples of identifying problems and driving solutions independently. This is the core soft skill for a role with 'you set the pace' expectations.",
          },
        ],
        overallScore: 8,
      },
      overallMatchScore: 82,
      summary: "Strong overall fit for this senior frontend role. The candidate brings solid React/TypeScript skills, proven ability to work autonomously, and cross-functional collaboration experience. The main gaps are in design system ownership specifically (partial match) and accessibility expertise (not demonstrated). These are addressable gaps for a strong senior engineer.",
      strengths: [
        "Strong React and TypeScript proficiency directly matching core requirements",
        "Demonstrated ability to lead initiatives autonomously with minimal direction",
        "Cross-functional collaboration experience across product and design teams",
        "Production experience at significant scale (20M requests/day)",
      ],
      gaps: [
        "No dedicated design system ownership — contributed to but didn't own a component library",
        "Accessibility standards (WCAG 2.1 AA) not mentioned in resume",
        "No experience with Storybook, Chromatic, or visual regression testing tools",
        "Customer-facing collaboration experience not explicitly demonstrated",
      ],
      comparedAt: daysAgo(4),
    },
    interestLevel: 4,
    interestNote: "Strong product focus",
    salaryMin: 150000,
    salaryMax: 180000,
    salaryType: "annual",
    equityOffered: true,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(2),
  },
  {
    _id: demoJobIdBeacon,
    companyName: "Beacon AI",
    roleTitle: "Applied ML Engineer",
    status: "applied",
    applicationDate: daysAgo(7),
    researchStatus: "complete",
    researchMethod: "api",
    rawReport:
      "Beacon AI is an AI infrastructure company specializing in inference optimization and model serving for enterprise customers. Founded in 2021 by former Google Brain and NVIDIA engineers, the company raised a $45M Series B in mid-2023 led by Andreessen Horowitz with participation from Sequoia and existing investors. Total funding to date is approximately $62M. The team is roughly 80 people, heavily weighted toward engineering (60%+). Their inference engine processes over 2 billion requests per month across customers including several Fortune 500 companies. Revenue is growing approximately 2.5x year-over-year on a B2B SaaS model, with a mix of usage-based and annual contract pricing. The company is pre-profit but has approximately 18 months of runway. Glassdoor reviews (4.4/5, 42 reviews) consistently praise engineering autonomy, technical challenge, and caliber of teammates, though some note aggressive growth targets and occasional scope creep. The company operates hybrid from their SF office with flexible hours. Key competitors include Modal, Anyscale, and cloud provider native inference services (SageMaker, Vertex AI). Beacon recently launched a new LLM optimization product line that has attracted significant enterprise interest.",
    parsedReport: {
      financialHealth: {
        fundingHistory:
          "Raised a $45M Series B in mid-2023 led by Andreessen Horowitz, with participation from Sequoia and earlier investors. Total funding to date is approximately $62M including a $17M Series A. Strong investor backing signals confidence in the AI infrastructure market.",
        runwayOrProfitability:
          "Pre-profit with approximately 18 months of runway at current burn rate. The 2.5x year-over-year revenue growth is healthy, but the company is investing aggressively in product and engineering. Reaching profitability likely depends on enterprise contract expansion.",
        revenueModel:
          "B2B SaaS with a mix of usage-based pricing (per-request inference) and annual enterprise contracts. This hybrid model captures both growth and predictability. Average contract values are increasing as they move upmarket into Fortune 500 accounts.",
        recentLayoffs:
          "No layoffs reported. The company has maintained a steady hiring pace, adding approximately 20 people over the past year, primarily in engineering and solutions engineering roles.",
        customerConcentration:
          "Diversified across mid-market and enterprise customers with no single customer exceeding 8% of revenue. Several Fortune 500 companies are on the platform, providing strong reference accounts and revenue stability.",
      },
      leadershipCulture: {
        executiveStability:
          "Founding team is intact — CEO (former Google Brain) and CTO (former NVIDIA) are both actively involved in technical and business decisions. VP Engineering was hired externally in 2023 and has been well-received. No notable leadership departures.",
        founderInvolvement:
          "Founders remain deeply involved in product direction and key technical decisions. The CTO still reviews major architecture changes, and the CEO leads enterprise sales calls. This hands-on approach is valued by the team but could become a scaling bottleneck.",
        glassdoorSummary:
          "Glassdoor rating of 4.4/5 based on 42 reviews. Consistently high marks for engineering autonomy, technical challenge, and quality of teammates. Top themes: 'brilliant colleagues,' 'real ownership of problems,' and 'cutting-edge tech.' Criticisms include aggressive timelines, occasional scope creep, and the hybrid office requirement. Management approval is 90%.",
        remoteWorkCulture:
          "Hybrid with 2-3 days in the SF office, though there's flexibility on which days. Hours are flexible and async communication is common. The engineering team operates with high trust — output-focused rather than presence-focused.",
      },
      marketPosition: {
        industry:
          "AI infrastructure — specifically inference optimization and model serving. This is one of the fastest-growing segments of the AI ecosystem, driven by the explosion of LLM deployments and the need for cost-efficient inference at scale.",
        competitiveLandscape:
          "Competes with Modal, Anyscale, and cloud provider native services (AWS SageMaker, Google Vertex AI). Beacon differentiates on inference optimization depth — their engine delivers 3-5x cost savings versus naive deployments. The competitive landscape is intense but growing fast enough to support multiple winners.",
        recentNews:
          "Launched a new LLM optimization product line in Q4 2025 focused on serving large language models with reduced latency and cost. The product has attracted significant enterprise interest, with several large pilots underway. Also announced a partnership with a major cloud provider for marketplace distribution.",
      },
      redFlags: [
        "Aggressive growth targets — 2.5x YoY revenue growth requires sustained execution and could lead to burnout",
        "Pre-profit with 18 months runway in a competitive market means fundraising or profitability pressure is on the horizon",
        "Hybrid SF requirement limits the talent pool and adds commute overhead",
      ],
      summary:
        "Beacon AI is a well-funded, technically strong AI infrastructure company with impressive traction (2B+ requests/month) and top-tier investors. The founding team has deep ML expertise from Google Brain and NVIDIA, and the engineering culture emphasizes autonomy and technical depth. The main risks are typical of a high-growth Series B — aggressive targets, pre-profit burn, and competitive pressure from cloud providers. Overall, a strong bet in the AI infrastructure space with manageable risk.",
      concerns: [
        "Aggressive growth targets and scope creep mentioned in reviews — ask about how they prioritize and protect engineer focus time",
        "Competition from cloud provider native inference services could squeeze margins — ask about differentiation strategy and lock-in advantages",
        "Hybrid SF requirement narrows flexibility — ask about exceptions and whether full-remote is possible after onboarding",
      ],
      categoryScores: {
        financialStability: 7,
        leadershipQuality: 8,
        marketStrength: 7,
        riskLevel: 6,
      },
      overallScore: 72,
      parsedAt: daysAgo(6),
    },
    listingText: `Applied ML Engineer — Beacon AI

About Beacon AI
Beacon AI is building the next generation of inference infrastructure for enterprise AI applications. Our platform handles model serving, optimization, and monitoring for companies deploying ML at scale. We're 80 people, Series B funded, and our inference engine processes over 2 billion requests per month.

The Role
We're hiring an Applied ML Engineer to own the model optimization pipeline — from fine-tuning and quantization through to production deployment and performance monitoring. You'll work at the intersection of ML research and systems engineering, turning model improvements into production-ready services.

Responsibilities
• Own the end-to-end model optimization pipeline: profiling, quantization, distillation, and deployment
• Build and maintain automated evaluation harnesses for model quality and latency
• Collaborate with the research team to translate experimental results into production improvements
• Design monitoring and alerting for model drift, latency regressions, and quality degradation
• Contribute to our inference engine's scheduling and batching algorithms

Requirements
• Strong production ML experience: model training, fine-tuning, and deployment at scale
• Proficiency in Python, PyTorch, and model optimization techniques (quantization, pruning, distillation)
• Experience with inference serving frameworks (TensorRT, vLLM, Triton, or similar)
• Understanding of systems performance: profiling, memory management, GPU utilization
• Track record of shipping ML systems that serve real traffic

Nice to Have
• Experience with LLM serving and optimization
• Familiarity with Kubernetes and container orchestration
• Contributions to open-source ML tooling

Location & Compensation
• Hybrid — San Francisco office 2-3 days/week, with flexibility
• $170K–$200K base + equity
• Relocation assistance available`,
    listingEvaluation: {
      roleTypeAndAutonomy: {
        score: 8,
        explanation:
          "Clear ownership of the model optimization pipeline end-to-end, from profiling through deployment and monitoring. The listing emphasizes 'own' language and positions this as a bridge between research and production — a builder role, not a coordination role. You'll be making architectural decisions about the pipeline rather than executing on predefined tasks.",
      },
      workLocation: {
        score: 7,
        explanation:
          "Hybrid with 2-3 days in the SF office and flexibility on which days. This is a reasonable arrangement for an ML role where GPU access and team collaboration matter, though it does require Bay Area proximity. Relocation assistance is a plus for candidates not already local.",
      },
      compensation: {
        score: 6,
        explanation:
          "The $170K–$200K range aligns well with the target, and equity is included. However, the listing doesn't specify equity details (grant size, vesting, or recent valuation), which makes it hard to assess total comp. For a Series B company in SF, this base range is competitive but not top-of-market.",
      },
      paceAndCulture: {
        score: 7,
        explanation:
          "An 80-person Series B company processing 2B+ requests/month suggests a fast-moving, high-scale environment. The emphasis on shipping ML systems that 'serve real traffic' signals pragmatism over research purity. However, the structured nature of the hybrid requirement and the team size suggest some process maturity — not a chaotic early-stage startup.",
      },
      technicalNature: {
        score: 8,
        explanation:
          "Deeply technical role requiring hands-on ML systems work — quantization, distillation, inference optimization, GPU profiling. This goes well beyond typical ML engineering into systems-level performance work. The stack is modern (PyTorch, TensorRT/vLLM, Kubernetes) and the problems are genuinely hard at 2B requests/month scale.",
      },
      aiForwardSignals: {
        score: 9,
        explanation:
          "This is an AI-native company — their entire product is inference infrastructure. You'd be working on cutting-edge ML optimization techniques (LLM serving, quantization, distillation) as core product work. Strong signal that AI tooling and modern ML practices are fundamental to the culture, not an afterthought.",
      },
      scheduleAndTravel: {
        score: 6,
        explanation:
          "The 2-3 days/week in-office requirement is a meaningful commitment, though flexibility on specific days helps. No travel mentioned beyond the commute. This is typical for ML-heavy roles but less flexible than fully remote options.",
      },
      redFlags: {
        score: 6,
        explanation:
          "The listing is well-written but some areas are ambiguous — the relationship between 'research team' and this role's scope could mean context-switching between research priorities and production needs. The '2B requests/month' scale is impressive but could also mean high-pressure on-call responsibilities that aren't explicitly mentioned. Worth probing in interviews.",
      },
      summary:
        "Excellent alignment for someone seeking deep technical ML work with real ownership. The role sits at a compelling intersection of ML research and systems engineering, with genuine end-to-end responsibility for the model optimization pipeline. The AI-first nature of the company means ML isn't a side project — it's the product. The main trade-offs are the hybrid SF requirement and some ambiguity around scope boundaries with the research team. For a candidate who values technical depth and wants to work on inference at massive scale, this is a strong opportunity.",
      evaluatedAt: daysAgo(6),
      overallScore: 71,
    },
    resumeComparison: {
      technicalSkills: {
        requirements: [
          {
            requirement: "Python and PyTorch proficiency",
            matchLevel: "strong",
            resumeEvidence: "Python listed as primary language; built ML inference pipeline handling 20M requests/day",
            explanation: "Resume demonstrates strong Python expertise with production ML systems. The inference pipeline experience directly aligns with the role's focus on model optimization and deployment.",
          },
          {
            requirement: "Model optimization techniques (quantization, pruning, distillation)",
            matchLevel: "partial",
            resumeEvidence: "Built ML inference pipeline handling 20M requests/day",
            explanation: "Resume shows experience building inference systems at scale, which implies familiarity with optimization. However, specific techniques like quantization, pruning, or distillation are not explicitly mentioned. The foundational knowledge is likely there but may need deepening.",
          },
          {
            requirement: "Inference serving frameworks (TensorRT, vLLM, Triton)",
            matchLevel: "partial",
            resumeEvidence: "ML inference pipeline at 20M requests/day scale",
            explanation: "The resume demonstrates inference serving at significant scale, suggesting familiarity with serving infrastructure. However, specific framework experience (TensorRT, vLLM, Triton) is not called out, which is a key technical requirement for this role.",
          },
          {
            requirement: "Systems performance (profiling, memory management, GPU utilization)",
            matchLevel: "partial",
            resumeEvidence: "Built high-throughput inference pipeline; platform reliability at 99.95% uptime",
            explanation: "Strong systems background evident from the inference pipeline and reliability work. GPU-specific optimization and memory management aren't explicitly mentioned, but the systems engineering skills are transferable.",
          },
          {
            requirement: "Kubernetes and container orchestration",
            matchLevel: "strong",
            resumeEvidence: "Kubernetes listed in skills section",
            explanation: "Direct Kubernetes experience confirmed in the resume. Listed as 'nice to have' in the job listing, so this strengthens the overall application.",
          },
        ],
        overallScore: 7,
      },
      experienceRequirements: {
        requirements: [
          {
            requirement: "Production ML experience at scale",
            matchLevel: "strong",
            resumeEvidence: "Built ML inference pipeline handling 20M requests/day",
            explanation: "This is the strongest match on the resume — 20M requests/day is meaningful production scale that directly maps to Beacon's 2B+ requests/month platform. The candidate has shipped ML systems that serve real traffic.",
          },
          {
            requirement: "End-to-end model lifecycle (training through deployment)",
            matchLevel: "partial",
            resumeEvidence: "Built inference pipeline; led platform reliability initiative",
            explanation: "Resume demonstrates the deployment and serving side of the model lifecycle strongly, but training and fine-tuning experience is less evident. The role requires ownership from 'fine-tuning and quantization through to production deployment,' so the training gap is worth addressing.",
          },
          {
            requirement: "Track record of shipping ML systems serving real traffic",
            matchLevel: "strong",
            resumeEvidence: "ML inference pipeline handling 20M requests/day",
            explanation: "Clear evidence of shipping production ML systems at scale. This is a core requirement and the candidate's strongest qualification for the role.",
          },
        ],
        overallScore: 7,
      },
      softSkills: {
        requirements: [
          {
            requirement: "Cross-functional collaboration with research teams",
            matchLevel: "strong",
            resumeEvidence: "Partnered with product and design teams; cross-functional collaboration pattern",
            explanation: "Resume demonstrates consistent cross-team collaboration. The role requires translating research results into production improvements, which requires the kind of partnership skills evidenced throughout the resume.",
          },
          {
            requirement: "Technical communication and problem-solving",
            matchLevel: "strong",
            resumeEvidence: "Led platform reliability initiative; senior-level track record",
            explanation: "Leading a reliability initiative requires clear technical communication and structured problem-solving. The candidate's senior-level experience suggests strong communication skills.",
          },
          {
            requirement: "Self-direction in ambiguous technical domains",
            matchLevel: "strong",
            resumeEvidence: "Led platform reliability initiative (99.95% uptime); built inference pipeline end-to-end",
            explanation: "Multiple examples of taking ownership of ambiguous problems and driving them to completion. ML optimization often requires navigating uncertainty, and the candidate's track record suggests comfort with this.",
          },
        ],
        overallScore: 8,
      },
      overallMatchScore: 80,
      summary: "Strong fit for the Applied ML Engineer role, particularly in production ML systems and inference at scale. The candidate's 20M requests/day inference pipeline experience directly maps to Beacon's core product. The main gaps are in specific model optimization techniques (quantization, distillation) and inference framework experience (TensorRT, vLLM), which are learnable given the strong systems foundation.",
      strengths: [
        "Production ML inference experience at 20M requests/day scale — directly relevant to Beacon's platform",
        "Strong systems engineering background (reliability, Kubernetes, performance)",
        "Demonstrated ability to lead technical initiatives end-to-end",
        "Cross-functional collaboration experience with product and infrastructure teams",
      ],
      gaps: [
        "Specific model optimization techniques (quantization, pruning, distillation) not explicitly demonstrated",
        "No specific mention of inference serving frameworks (TensorRT, vLLM, Triton)",
        "GPU-specific optimization and memory management experience not evident",
        "Model training and fine-tuning experience less prominent than deployment/serving",
      ],
      comparedAt: daysAgo(5),
    },
    coverLetter: {
      opening:
        "I'm a high-agency builder looking for ownership of ML systems — not just training models, but owning the full path from optimization to production. From what I can gather about Beacon AI, you're solving the inference problem at a scale that most companies only talk about, and the fact that your engine handles 2B+ requests a month tells me the engineering bar is high.",
      bodyStrengths:
        "I've spent most of my recent career building and shipping ML systems in messy, high-throughput environments. The work I'm most proud of is an inference pipeline I built from scratch that handles 20M requests a day — I owned every aspect from architecture through production monitoring. That project taught me more about systems performance, failure modes, and optimization trade-offs than any course or paper could.",
      bodyValue:
        "What draws me to this role specifically is the intersection of ML depth and systems engineering. I've seen too many ML teams that separate 'the research' from 'the production stuff' — the best work happens when one person can hold both contexts. My background in platform reliability and production ML makes me well suited for an applied role at an inference-focused company like Beacon.",
      closing:
        "I can help Beacon ship optimized models faster and keep them running reliably at scale. I'd welcome the opportunity to discuss how my approach to production ML could contribute to what you're building.",
      generatedAt: daysAgo(4),
      modelUsed: "gemini-2.5-pro",
    },
    interestLevel: 5,
    interestNote: "Top priority",
    salaryMin: 170000,
    salaryMax: 200000,
    salaryType: "annual",
    equityOffered: true,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(4),
  },
  {
    _id: demoJobIdCrest,
    companyName: "Crestline Systems",
    roleTitle: "Platform Engineer",
    status: "interviewing",
    applicationDate: daysAgo(14),
    listingUrl: "https://example.com/jobs/platform",
    researchStatus: "complete",
    researchMethod: "deep_research",
    rawReport:
      "Crestline Systems is a publicly traded (NYSE: CRST) enterprise observability and developer tooling company. Founded in 2014, the company IPO'd in 2018 at a $1.2B valuation and currently trades at approximately $2.8B market cap. They serve over 400 enterprise customers, primarily Fortune 1000 companies, with an enterprise licensing model. Revenue for FY2025 was $380M, up 18% year-over-year, with 85% gross margins. The company has been profitable (GAAP) for 3 consecutive years. The team is approximately 1,200 people across engineering, sales, and customer success. In Q2 2025, Crestline acquired Lumina Observability, a 30-person startup specializing in distributed tracing, for approximately $45M. The acquisition added OpenTelemetry-native capabilities to their platform. Notable leadership change: the CTO departed in Q3 2025 and was replaced by an internal promotion (former VP Engineering). Glassdoor reviews (3.7/5, 340 reviews) are mixed — strong on compensation and stability, weaker on bureaucracy and pace of innovation. The engineering org operates mostly remote with quarterly on-sites. Key competitors include Datadog, Splunk (Cisco), and New Relic. Crestline differentiates in the compliance-heavy enterprise segment with strong SOC 2 and FedRAMP certifications.",
    parsedReport: {
      financialHealth: {
        fundingHistory:
          "Public company since 2018 (NYSE: CRST). IPO'd at $1.2B valuation, currently trading at approximately $2.8B market cap. No need for additional funding — the company is self-sustaining with strong cash flow from operations.",
        runwayOrProfitability:
          "Profitable (GAAP) for 3 consecutive years with 85% gross margins. FY2025 revenue was $380M, up 18% year-over-year. Financial stability is a clear strength — no concerns about runway or solvency.",
        revenueModel:
          "Enterprise licensing model with annual contracts, typically $200K-$500K per customer. Revenue is highly predictable with strong net retention rates. The model is mature and well-understood, with expansion driven by platform usage growth within existing accounts.",
        recentLayoffs:
          "A minor reorganization in Q1 2024 affected approximately 40 people (3% of workforce), primarily in sales operations. This was described as a strategic realignment rather than a cost-cutting measure. No engineering layoffs.",
        customerConcentration:
          "Top 5 customers account for approximately 28% of revenue. For a public company of this size, this is moderate concentration. The customer base is primarily Fortune 1000, which provides stability but also means longer sales cycles and procurement processes.",
      },
      leadershipCulture: {
        executiveStability:
          "The CTO departed in Q3 2025 — the most notable leadership change in recent years. The replacement was an internal promotion of the former VP Engineering, who has been with the company for 4 years. The CEO (original founder) remains in place, and the CFO has been stable for 3 years. The CTO transition is worth monitoring but the internal promotion suggests continuity.",
        founderInvolvement:
          "The original founder serves as CEO and remains actively involved in strategic direction and major customer relationships. They sit on the board and are the largest individual shareholder. At the company's current scale (1,200 people), founder involvement is more strategic than operational.",
        glassdoorSummary:
          "Glassdoor rating of 3.7/5 based on 340 reviews. Positive themes include competitive compensation, job stability, and strong benefits. Negative themes include bureaucracy, slow decision-making, and 'too many meetings.' Engineering reviews specifically mention good technical challenges but frustration with release processes and cross-team coordination overhead. Management approval is 72%.",
        remoteWorkCulture:
          "Mostly remote with quarterly on-site meetings (3 days each). The company transitioned to remote-first during COVID and has maintained it. Engineering teams operate with reasonable autonomy, though some reviews mention that remote collaboration can be challenging with the meeting-heavy culture.",
      },
      marketPosition: {
        industry:
          "Enterprise observability and developer tooling — a large and growing market driven by increasing infrastructure complexity and cloud migration. The market is mature enough to have established leaders but still growing at 15-20% annually.",
        competitiveLandscape:
          "Competes with Datadog (the market leader), Splunk/Cisco, and New Relic. Crestline holds a strong niche position in compliance-heavy enterprises (FedRAMP, SOC 2) where Datadog is weaker. The Lumina acquisition strengthens their distributed tracing capabilities, an area where they previously lagged.",
        recentNews:
          "Acquired Lumina Observability in Q2 2025 for approximately $45M, adding OpenTelemetry-native distributed tracing to the platform. The integration is still underway, with full product integration expected by Q2 2026. Q3 2025 earnings beat analyst expectations, and the stock has been relatively stable.",
      },
      publicCompanyData: {
        stockPerformance:
          "CRST stock is up approximately 12% over the past 12 months, roughly in line with the broader tech sector. The stock traded sideways after the CTO departure announcement but recovered within a few weeks.",
        earningsHighlights:
          "Q3 2025 results: Revenue $98M (up 17% YoY), beat consensus by 3%. Net income $12M. Management raised full-year guidance slightly. Key metric: net revenue retention rate of 118%, indicating healthy expansion within existing accounts.",
        analystSentiment:
          "Consensus rating is 'Hold' with a median price target of $32 (current price ~$29). Analysts are cautiously optimistic about the Lumina integration but want to see execution before upgrading. Main concerns are competitive pressure from Datadog and the CTO transition.",
      },
      redFlags: [
        "CTO departure in Q3 2025 creates leadership uncertainty in the engineering organization",
        "Glassdoor reviews consistently mention bureaucracy and slow decision-making (3.7/5 rating)",
        "Lumina acquisition integration is still in progress — could create organizational friction and competing priorities",
        "28% revenue concentration in top 5 customers is moderate risk for a public company",
      ],
      summary:
        "Crestline Systems offers excellent financial stability as a profitable public company with $380M in revenue and strong margins. The engineering challenges are genuinely interesting (50TB daily telemetry, monolith-to-service-mesh migration). However, the recent CTO departure, ongoing acquisition integration, and Glassdoor signals about bureaucracy suggest a company in transition. The risk profile is low financially but moderate from an execution and culture standpoint.",
      concerns: [
        "CTO transition — ask about how the new CTO's vision differs and whether any strategic shifts are planned for the engineering org",
        "Bureaucracy and meeting culture — ask about the specific team's operating rhythm and how much autonomy platform engineers have",
        "Lumina acquisition integration — ask about how it affects the platform team's roadmap and whether there are competing priorities",
        "Process overhead — ask about the release process, architecture review cadence, and how quickly changes can ship to production",
      ],
      categoryScores: {
        financialStability: 9,
        leadershipQuality: 6,
        marketStrength: 7,
        riskLevel: 6,
      },
      overallScore: 74,
      parsedAt: daysAgo(9),
    },
    listingText: `Platform Engineer — Crestline Systems

About Crestline Systems
Crestline Systems provides enterprise observability and developer tooling to Fortune 500 companies. Public since 2018, we serve over 400 enterprise customers and recently acquired Lumina Observability to expand our monitoring capabilities. Our platform processes 50TB of telemetry data daily.

The Role
We're looking for a Platform Engineer to join our Infrastructure team and own the reliability and scalability of our core data pipeline. You'll be responsible for the systems that ingest, process, and serve observability data — working at the intersection of distributed systems and developer experience.

What You'll Do
• Own and evolve the data ingestion pipeline (Kafka, Flink, ClickHouse)
• Design and implement service mesh architecture as we migrate from our monolith
• Drive reliability improvements — SLOs, error budgets, and incident response automation
• Build internal developer tooling for deployment, testing, and observability
• Participate in architecture reviews and contribute to platform roadmap planning
• On-call rotation (1 week every 6 weeks)

Requirements
• 5+ years of experience in platform, infrastructure, or SRE roles
• Strong Kubernetes expertise: multi-cluster operations, service mesh, autoscaling
• Experience with stream processing systems (Kafka, Flink, Spark, or similar)
• Proficiency in Go or Rust for systems-level programming
• Understanding of distributed systems concepts: consistency, partitioning, fault tolerance
• Experience defining and operating against SLOs in production

Nice to Have
• Experience with ClickHouse or other columnar databases at scale
• Background in observability tooling (OpenTelemetry, Prometheus, Grafana)
• Contributions to service mesh projects (Istio, Linkerd, Envoy)

Location & Compensation
• Remote (US/Canada) with quarterly on-site meetings (3 days each)
• $140K–$170K base salary
• RSU grants (public company)
• Standard benefits package`,
    listingEvaluation: {
      roleTypeAndAutonomy: {
        score: 7,
        explanation:
          "The role offers genuine ownership of the data ingestion pipeline and service mesh migration — these are substantial technical domains. However, 'architecture reviews' and 'roadmap planning' suggest a more structured decision-making process than a pure owner role. You'll have autonomy within guardrails rather than full end-to-end control.",
      },
      workLocation: {
        score: 8,
        explanation:
          "Remote-first with quarterly 3-day on-sites is a strong arrangement. The US/Canada restriction is reasonable, and the quarterly cadence is minimal enough to not disrupt remote workflows. This is better than most enterprise companies offer.",
      },
      compensation: {
        score: 6,
        explanation:
          "The $140K–$170K base range falls slightly below the $160K–$190K target, with the upper bound just barely meeting the minimum. RSU grants add value since Crestline is public, but the base range suggests a more conservative comp philosophy typical of established public companies. Total comp may be competitive depending on grant size.",
      },
      paceAndCulture: {
        score: 6,
        explanation:
          "As a public company with 400+ enterprise customers, expect more structured processes than a startup — architecture reviews, formal SLO frameworks, and cross-team coordination are the norm. The monolith-to-service-mesh migration suggests they're modernizing, but the pace of change at a public company will be slower than at a startup. The culture likely values stability and process over speed.",
      },
      technicalNature: {
        score: 9,
        explanation:
          "This is a deeply technical infrastructure role — Kafka, Flink, ClickHouse, service mesh, Kubernetes multi-cluster operations. Processing 50TB of telemetry daily presents real distributed systems challenges. The Go/Rust requirement and focus on consistency, partitioning, and fault tolerance signal serious systems work, not just YAML configuration.",
      },
      aiForwardSignals: {
        score: 5,
        explanation:
          "No AI or ML mentioned in the listing. As an observability company, they may explore AI-powered anomaly detection or AIOps features in the future, but there's no current signal. This is neutral — AI isn't relevant to the core platform engineering work described here.",
      },
      scheduleAndTravel: {
        score: 7,
        explanation:
          "Quarterly on-sites (3 days each) are a reasonable travel commitment — roughly 12 days per year. The on-call rotation of 1 week every 6 weeks is worth noting as a regular schedule commitment, though it's a standard rotation cadence for infrastructure teams.",
      },
      redFlags: {
        score: 6,
        explanation:
          "The recent CTO transition and Lumina acquisition introduce organizational uncertainty — integration of acquired teams can create political friction and shifting priorities. The 5+ years experience requirement combined with the comp range suggests they may be trying to hire senior talent at mid-level pricing. The monolith migration could be a multi-year slog depending on organizational commitment.",
      },
      summary:
        "A technically excellent platform engineering role with deep distributed systems challenges at meaningful scale. The Kafka/Flink/ClickHouse stack and service mesh migration offer genuinely interesting problems, and the remote-first arrangement is solid. The main drawbacks are the compensation range sitting below target, the process overhead typical of a public enterprise company, and organizational uncertainty from the recent CTO change and acquisition. This would be a strong fit for someone who prioritizes technical depth and stability over speed and startup energy.",
      evaluatedAt: daysAgo(8),
      overallScore: 67,
    },
    resumeComparison: {
      technicalSkills: {
        requirements: [
          {
            requirement: "Kubernetes expertise (multi-cluster operations, service mesh, autoscaling)",
            matchLevel: "strong",
            resumeEvidence: "Kubernetes listed in skills; led platform reliability initiative",
            explanation: "Resume confirms Kubernetes experience with platform-level responsibility. The reliability initiative at 99.95% uptime implies operational maturity with Kubernetes in production, which is the core infrastructure skill for this role.",
          },
          {
            requirement: "Stream processing systems (Kafka, Flink, Spark)",
            matchLevel: "partial",
            resumeEvidence: "Built ML inference pipeline handling 20M requests/day",
            explanation: "The high-throughput inference pipeline suggests familiarity with streaming data patterns, but specific Kafka/Flink/Spark experience is not called out. The role requires deep expertise with Crestline's Kafka-Flink-ClickHouse pipeline, so this gap is significant.",
          },
          {
            requirement: "Go or Rust for systems-level programming",
            matchLevel: "partial",
            resumeEvidence: "Go listed in skills section",
            explanation: "Go is listed in the resume's skills section, which partially addresses this requirement. However, the depth of Go experience isn't clear from the resume — the role requires systems-level Go programming for infrastructure tooling, not just familiarity.",
          },
          {
            requirement: "Distributed systems concepts (consistency, partitioning, fault tolerance)",
            matchLevel: "strong",
            resumeEvidence: "Platform reliability initiative (99.95% uptime); ML inference pipeline at 20M req/day",
            explanation: "Building and maintaining systems at this scale requires practical understanding of distributed systems fundamentals. The reliability initiative specifically demonstrates expertise in fault tolerance and operational resilience.",
          },
          {
            requirement: "SLO definition and operations",
            matchLevel: "strong",
            resumeEvidence: "Led platform reliability initiative (99.95% uptime)",
            explanation: "The 99.95% uptime target is itself an SLO, and leading a reliability initiative implies experience defining, measuring, and operating against service level objectives. This maps directly to the role's focus on SLOs, error budgets, and incident response.",
          },
        ],
        overallScore: 8,
      },
      experienceRequirements: {
        requirements: [
          {
            requirement: "5+ years in platform, infrastructure, or SRE roles",
            matchLevel: "strong",
            resumeEvidence: "Senior Engineer with platform reliability and infrastructure experience",
            explanation: "Resume demonstrates substantial experience in platform and infrastructure engineering across multiple roles. The platform reliability initiative and inference pipeline work are squarely in the platform/SRE domain.",
          },
          {
            requirement: "Service mesh architecture and migration experience",
            matchLevel: "missing",
            resumeEvidence: null,
            explanation: "No mention of service mesh technologies (Istio, Linkerd, Envoy) in the resume. The role involves leading a monolith-to-service-mesh migration, which is a core responsibility. This is the largest experience gap for this position.",
          },
          {
            requirement: "Internal developer tooling experience",
            matchLevel: "partial",
            resumeEvidence: "Platform reliability initiative suggests internal tooling work",
            explanation: "Building internal platform tooling is implied by the reliability initiative but not explicitly described. The role includes building deployment, testing, and observability tools for internal engineers, which requires a developer-experience mindset.",
          },
        ],
        overallScore: 7,
      },
      softSkills: {
        requirements: [
          {
            requirement: "Architecture review participation and roadmap planning",
            matchLevel: "partial",
            resumeEvidence: "Led platform reliability initiative",
            explanation: "Leading a technical initiative implies some architecture planning, but formal architecture review participation and cross-team roadmap alignment aren't explicitly demonstrated. At a public company with 1,200 employees, this process is more structured than at a startup.",
          },
          {
            requirement: "On-call rotation and incident response",
            matchLevel: "strong",
            resumeEvidence: "Platform reliability initiative (99.95% uptime)",
            explanation: "Driving a reliability initiative to 99.95% uptime strongly implies experience with incident response, on-call processes, and operational excellence. This is directly relevant to the 1-week-in-6 on-call rotation.",
          },
          {
            requirement: "Cross-team collaboration in large engineering organizations",
            matchLevel: "partial",
            resumeEvidence: "Partnered with product and design teams",
            explanation: "Resume shows cross-team collaboration, but at what scale? Crestline is a 1,200-person organization where platform work requires coordination across multiple engineering teams, product managers, and SRE. The candidate's collaboration experience may have been in smaller organizations.",
          },
        ],
        overallScore: 7,
      },
      overallMatchScore: 80,
      summary: "Strong technical fit for the platform engineering role, particularly in Kubernetes operations, distributed systems, and reliability engineering. The candidate's 99.95% uptime initiative and high-throughput systems experience map well to Crestline's infrastructure challenges. The key gaps are in stream processing (Kafka/Flink), service mesh migration experience, and operating within a large enterprise engineering organization. These gaps are addressable but would require meaningful ramp-up.",
      strengths: [
        "Platform reliability expertise with demonstrated SLO-driven outcomes (99.95% uptime)",
        "Strong Kubernetes and distributed systems experience at production scale",
        "Proven ability to lead technical initiatives with end-to-end ownership",
        "Systems engineering depth across infrastructure and ML workloads",
      ],
      gaps: [
        "No service mesh experience (Istio, Linkerd, Envoy) — this is a core responsibility of the role",
        "Stream processing systems (Kafka, Flink) not explicitly demonstrated",
        "Go depth is unclear — listed as a skill but production systems-level experience not evident",
        "Large organization collaboration experience not demonstrated (Crestline is 1,200 people)",
      ],
      comparedAt: daysAgo(7),
    },
    interestLevel: 3,
    interestNote: "Good team but process-heavy",
    salaryMin: 140000,
    salaryMax: 165000,
    salaryType: "annual",
    equityOffered: false,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(1),
  },
  {
    _id: demoJobIdDelta,
    companyName: "Delta Health",
    roleTitle: "Staff Data Engineer",
    status: "offer",
    applicationDate: daysAgo(40),
    researchStatus: "complete",
    researchMethod: "api",
    researchInitiatedAt: daysAgo(32),
    rawReport:
      "Delta Health is a healthcare data platform company that helps hospital networks and health systems unify patient data across disparate EHR (Electronic Health Record) systems. Founded in 2018 by a team with backgrounds at Epic Systems and Google Health, the company raised an $85M Series C in 2022 led by General Catalyst. Total funding to date is approximately $130M. The company reached profitability in 2024 and is growing revenue 40% year-over-year, currently serving 12 major hospital networks representing over 30 million patient records. The team is approximately 200 people, with engineering comprising about 40% of headcount. The company operates hybrid from their Boston headquarters with flexibility on office days. Glassdoor reviews (4.1/5, 85 reviews) are positive overall, with strong marks for mission alignment, work-life balance, and management quality. Some reviews note that healthcare compliance processes can slow down feature delivery and that cross-team coordination with clinical partners requires patience. Key competitors include Health Catalyst, Innovaccer, and the data platforms built into major EHR systems (Epic, Cerner/Oracle Health). Delta recently announced a major partnership with a top-5 hospital network, their largest customer win to date.",
    parsedReport: {
      financialHealth: {
        fundingHistory:
          "Raised an $85M Series C in 2022 led by General Catalyst, bringing total funding to approximately $130M. Earlier rounds included a $30M Series B (2020, a16z) and a $15M Series A (2019). Strong investor syndicate with healthcare expertise.",
        runwayOrProfitability:
          "Reached profitability in 2024, which is notable for a healthcare data company at this stage. Revenue is growing 40% year-over-year with healthy unit economics. The path to sustained profitability removes fundraising pressure and provides operational stability.",
        revenueModel:
          "Healthcare SaaS with annual enterprise contracts, typically $500K-$2M per hospital network. Revenue is highly sticky — once a health system integrates its EHR data through Delta's platform, switching costs are very high. Net retention rates are estimated above 130%.",
        recentLayoffs:
          "No layoffs reported. The company has been hiring steadily, adding approximately 30 people in the past year across engineering, clinical partnerships, and sales. Headcount growth is measured relative to revenue growth.",
        customerConcentration:
          "Enterprise-heavy revenue mix with 12 major hospital network customers. The recent top-5 hospital partnership is their largest single account. Top 3 customers likely represent 35-40% of revenue, which is moderate-to-high concentration for a healthcare platform. However, contract lengths (3-5 years) provide visibility.",
      },
      leadershipCulture: {
        executiveStability:
          "Stable leadership team with no notable departures in the past 2 years. The founding CEO (former Epic Systems) has deep domain expertise and strong relationships in the healthcare ecosystem. The CTO (former Google Health) leads engineering and has been with the company since founding.",
        founderInvolvement:
          "Both co-founders remain actively involved — the CEO leads business strategy and major customer relationships, while the CTO owns technical direction and architecture decisions. At 200 people, they've successfully delegated operational management to VPs while maintaining strategic oversight.",
        glassdoorSummary:
          "Glassdoor rating of 4.1/5 based on 85 reviews. Strong marks for mission alignment ('you feel like your work matters'), work-life balance, and management quality. Criticisms focus on healthcare compliance processes slowing down feature delivery and the patience required for clinical partner coordination. Engineering reviews praise technical challenges but note that HIPAA compliance adds friction to development workflows. Management approval is 83%.",
        remoteWorkCulture:
          "Hybrid with a Boston headquarters. Engineers are expected in-office 2 days/week with flexibility on which days. The culture is described as trust-based with reasonable flexibility for remote work. Quarterly travel to partner hospital sites adds some schedule overhead.",
      },
      marketPosition: {
        industry:
          "Healthcare data platforms — a large addressable market driven by healthcare interoperability mandates (ONC regulations, FHIR standards) and the ongoing need to unify fragmented EHR systems. The market is growing as hospital systems consolidate and seek data-driven clinical insights.",
        competitiveLandscape:
          "Competes with Health Catalyst (public, ~$280M revenue), Innovaccer (well-funded startup), and data platforms embedded in major EHR systems (Epic, Oracle Health/Cerner). Delta differentiates through its focus on cross-system data unification rather than single-EHR analytics, and its modern technical architecture built on streaming pipelines rather than legacy batch processing.",
        recentNews:
          "Announced a major partnership with a top-5 hospital network in Q4 2025, their largest customer win to date. This partnership is expected to contribute significantly to 2026 revenue and serves as a strong reference account. Also launched a new real-time clinical alerts product built on their data pipeline infrastructure.",
      },
      redFlags: [
        "Healthcare regulatory complexity (HIPAA, SOC 2, state-level regulations) adds significant overhead to every technical decision",
        "Customer concentration is moderate-to-high — top 3 accounts likely represent 35-40% of revenue",
        "Enterprise healthcare sales cycles are long (6-12 months), which creates revenue lumpiness",
        "Batch-to-streaming migration while maintaining compliance guarantees is inherently high-risk technical work",
      ],
      summary:
        "Delta Health is a mission-driven healthcare data platform with strong fundamentals — profitable, growing 40% YoY, with a stable leadership team and genuine domain expertise. The engineering challenges are real (cross-system data unification at scale, streaming migration, compliance), and the culture values work-life balance. The main concerns are regulatory overhead slowing delivery, moderate customer concentration, and the inherent complexity of healthcare data. For someone who finds healthcare mission motivating and can navigate regulated environments, this is a compelling opportunity.",
      concerns: [
        "Regulatory overhead — ask about the compliance review process for engineering changes and how long typical deployments take from code-complete to production",
        "Customer concentration — ask about the pipeline and how diversified the customer base will be in 12-18 months",
        "Batch-to-streaming migration timeline — ask about the current state of the migration, what percentage is complete, and what the remaining timeline looks like",
        "Cross-team coordination with clinical partners — ask about how engineering and clinical teams collaborate and whether engineers have direct access to clinical stakeholders",
      ],
      categoryScores: {
        financialStability: 8,
        leadershipQuality: 7,
        marketStrength: 7,
        riskLevel: 6,
      },
      overallScore: 72,
      parsedAt: daysAgo(30),
    },
    listingText: `Staff Data Engineer — Delta Health

About Delta Health
Delta Health is a healthcare data platform that helps hospital networks and health systems unify patient data across disparate EHR systems. Series C funded with $85M raised, we're profitable and growing 40% year-over-year. Our platform serves 12 major hospital networks representing over 30 million patient records.

The Role
We're looking for a Staff Data Engineer to lead the modernization of our core data pipeline infrastructure. You'll be the technical lead for a team of 4 data engineers, responsible for migrating our batch-heavy architecture to a streaming-first model while maintaining HIPAA compliance and data integrity guarantees.

What You'll Do
• Lead the technical direction of the data platform team (4 engineers)
• Architect and implement the migration from batch ETL to streaming pipelines (Spark → Flink)
• Design data quality frameworks with automated validation and anomaly detection
• Build real-time data integration APIs for partner hospital systems
• Establish data governance practices that satisfy HIPAA, SOC 2, and state-level regulations
• Mentor junior and mid-level engineers on distributed systems best practices
• Partner with product, clinical, and compliance teams to align technical decisions with business needs

Requirements
• 7+ years of data engineering experience, with 2+ years in a technical lead or staff role
• Deep expertise with modern data stack: Spark, Flink, Kafka, Airflow, or similar
• Experience with data warehouse architectures (Snowflake, BigQuery, or Redshift)
• Strong Python and SQL skills; experience with Scala or Java is a plus
• Track record of leading data platform migrations or large-scale modernization efforts
• Familiarity with healthcare data standards (HL7, FHIR) is preferred but not required
• Experience working in regulated environments (HIPAA, SOC 2, PCI)

Location & Compensation
• Hybrid — Boston office 2 days/week, with flexibility
• $160K–$195K base salary
• Quarterly travel to partner hospital sites (2-3 days per quarter)
• Full benefits, 401k match, professional development budget`,
    listingEvaluation: {
      roleTypeAndAutonomy: {
        score: 8,
        explanation:
          "Staff-level role with clear technical leadership over a team of 4 and ownership of the platform migration direction. The listing emphasizes 'lead the technical direction' and 'architect and implement,' which are strong builder/owner signals. The mentorship component is expected at staff level and doesn't detract from the ownership story.",
      },
      workLocation: {
        score: 6,
        explanation:
          "Hybrid with 2 days/week in the Boston office is a meaningful in-person commitment. While there's flexibility on which days, this requires Boston-area proximity. Not as flexible as remote-first options, though typical for healthcare companies that deal with sensitive patient data.",
      },
      compensation: {
        score: 7,
        explanation:
          "The $160K–$195K range aligns well with the target, with the midpoint hitting the sweet spot. For a profitable Series C company, this is competitive, and the professional development budget adds value. No equity mentioned, which is notable for a company at this stage — worth asking about.",
      },
      paceAndCulture: {
        score: 7,
        explanation:
          "Mission-driven healthcare companies tend to move with purpose — 40% growth and a major platform migration suggest real urgency. Partnering with 'product, clinical, and compliance teams' indicates cross-functional collaboration, which is expected at staff level. The team is small enough (4 engineers) to stay nimble, though regulatory requirements will inevitably slow certain decisions.",
      },
      technicalNature: {
        score: 8,
        explanation:
          "Deep data platform work — migrating from batch Spark to streaming Flink, designing data quality frameworks, and building real-time integration APIs. This is architectural-level engineering, not just writing pipelines. The scale (30M patient records, 12 hospital networks) adds genuine complexity, and the modern data stack signals technical maturity.",
      },
      aiForwardSignals: {
        score: 6,
        explanation:
          "The listing mentions 'automated anomaly detection' in data quality, which hints at ML-adjacent work. Healthcare data platforms are increasingly adopting AI for clinical insights, but this role is focused on infrastructure rather than AI applications. There's potential for AI integration down the road but no strong current signal.",
      },
      scheduleAndTravel: {
        score: 6,
        explanation:
          "The 2-day/week office requirement plus quarterly travel to partner hospital sites (2-3 days each) adds up to a notable schedule commitment. This is roughly 8-12 days of travel per year plus the regular commute. Not excessive, but more than minimal-travel roles offer.",
      },
      redFlags: {
        score: 5,
        explanation:
          "Healthcare compliance (HIPAA, SOC 2, state regulations) will add significant overhead to every technical decision — schema changes, data access patterns, and deployment processes all require compliance review. The migration from batch to streaming while maintaining compliance guarantees is inherently high-risk work. The 7+ years requirement combined with no equity mention suggests conservative comp practices. Worth clarifying the compliance review process and migration timeline.",
      },
      summary:
        "A compelling staff-level data engineering role with genuine technical leadership and a meaningful modernization challenge. The Spark-to-Flink migration at healthcare scale is exactly the kind of high-impact platform work that demands senior judgment. The mission-driven culture and profitable business provide stability, while the team size (4 engineers) keeps the role hands-on rather than purely managerial. The main concerns are the regulatory overhead that will slow iteration, the hybrid Boston requirement, and the absence of equity in the comp package. Best suited for someone who values technical leadership on complex infrastructure problems and can navigate regulated environments without frustration.",
      evaluatedAt: daysAgo(29),
      overallScore: 69,
    },
    resumeComparison: {
      technicalSkills: {
        requirements: [
          {
            requirement: "Modern data stack (Spark, Flink, Kafka, Airflow)",
            matchLevel: "partial",
            resumeEvidence: "Built ML inference pipeline; Python listed as primary language",
            explanation: "Resume shows strong data systems experience, but specific tools like Spark, Flink, and Airflow are not explicitly mentioned. The ML pipeline experience demonstrates relevant data engineering patterns, though the specific stack alignment is unclear.",
          },
          {
            requirement: "Data warehouse architectures (Snowflake, BigQuery, Redshift)",
            matchLevel: "missing",
            resumeEvidence: null,
            explanation: "No data warehouse experience mentioned in the resume. The role involves warehouse architecture decisions, and this is a notable gap for a Staff Data Engineer position. This would require significant ramp-up.",
          },
          {
            requirement: "Python and SQL proficiency",
            matchLevel: "strong",
            resumeEvidence: "Python listed as primary skill; built ML inference pipeline",
            explanation: "Strong Python skills confirmed through ML pipeline work. SQL proficiency is assumed given the data engineering context but not explicitly demonstrated in the resume summary. Python competency is well established.",
          },
          {
            requirement: "Healthcare data standards (HL7, FHIR)",
            matchLevel: "missing",
            resumeEvidence: null,
            explanation: "No healthcare data experience mentioned. Listed as 'preferred but not required' in the job posting, so it's not disqualifying. However, healthcare data standards involve complex schemas and compliance requirements that take time to learn on the job.",
          },
          {
            requirement: "Regulated environment experience (HIPAA, SOC 2)",
            matchLevel: "missing",
            resumeEvidence: null,
            explanation: "No experience with regulated environments mentioned in the resume. The role requires navigating HIPAA, SOC 2, and state-level regulations, which significantly affect data architecture decisions, access controls, and deployment processes. This is a meaningful gap.",
          },
        ],
        overallScore: 6,
      },
      experienceRequirements: {
        requirements: [
          {
            requirement: "7+ years of data engineering experience",
            matchLevel: "partial",
            resumeEvidence: "Senior Engineer with ML inference and platform experience",
            explanation: "Resume shows substantial engineering experience, but the focus has been on ML systems and platform reliability rather than traditional data engineering (ETL, data warehousing, pipeline orchestration). The transferable skills are strong, but dedicated data engineering tenure may be limited.",
          },
          {
            requirement: "2+ years in a technical lead or staff role",
            matchLevel: "strong",
            resumeEvidence: "Led platform reliability initiative; built inference pipeline end-to-end",
            explanation: "Resume demonstrates staff-level technical leadership through initiative ownership and end-to-end project delivery. The reliability initiative in particular shows the kind of cross-cutting technical leadership expected at the staff level.",
          },
          {
            requirement: "Leading data platform migrations or modernization efforts",
            matchLevel: "partial",
            resumeEvidence: "Led platform reliability initiative; ML inference pipeline at 20M req/day",
            explanation: "Resume shows experience leading platform initiatives, but not specifically data platform migrations (batch-to-streaming, warehouse migrations). The Spark-to-Flink migration at Delta is a core responsibility, and migration-specific experience would strengthen the candidacy.",
          },
        ],
        overallScore: 7,
      },
      softSkills: {
        requirements: [
          {
            requirement: "Technical team leadership and mentorship",
            matchLevel: "strong",
            resumeEvidence: "Led platform reliability initiative; senior engineering track record",
            explanation: "Resume demonstrates the technical leadership expected at a staff level — setting direction, driving outcomes, and mentoring others. Leading a team of 4 data engineers requires exactly this kind of guidance.",
          },
          {
            requirement: "Cross-functional partnership with product, clinical, and compliance teams",
            matchLevel: "partial",
            resumeEvidence: "Partnered with product and design teams",
            explanation: "Resume shows cross-functional collaboration experience with product and design. Healthcare adds clinical and compliance stakeholders, which require different communication approaches — clinical teams have domain-specific language, and compliance teams have formal review processes.",
          },
          {
            requirement: "Operating in regulated environments with patience for compliance processes",
            matchLevel: "missing",
            resumeEvidence: null,
            explanation: "No evidence of working in regulated environments. Healthcare compliance (HIPAA especially) fundamentally changes how data engineers work — every schema change, data access pattern, and deployment requires compliance review. This is a cultural fit question as much as a skills question.",
          },
        ],
        overallScore: 6,
      },
      overallMatchScore: 73,
      summary: "The candidate brings strong technical leadership and systems engineering experience that transfers well to the Staff Data Engineer role. The ML inference pipeline at 20M requests/day demonstrates the scale and complexity relevant to Delta's platform. However, there are meaningful gaps in traditional data engineering tools (Spark, Flink, warehousing), healthcare domain knowledge (HL7, FHIR), and regulated environment experience (HIPAA). This is a stretch candidacy that could succeed if the candidate is motivated to ramp up on healthcare compliance and data-specific tooling.",
      strengths: [
        "Staff-level technical leadership with demonstrated initiative ownership",
        "Production systems experience at 20M requests/day scale",
        "Strong Python proficiency and systems engineering fundamentals",
        "Cross-functional collaboration pattern with product teams",
      ],
      gaps: [
        "No traditional data engineering stack experience (Spark, Flink, Airflow, data warehousing)",
        "No healthcare data domain knowledge (HL7, FHIR standards)",
        "No regulated environment experience (HIPAA, SOC 2) — this affects daily engineering workflow",
        "Data platform migration experience not demonstrated specifically",
        "SQL proficiency not explicitly shown despite being a core skill requirement",
      ],
      comparedAt: daysAgo(28),
    },
    interestLevel: 4,
    interestNote: "Compelling mission",
    salaryMin: 160000,
    salaryMax: 190000,
    salaryType: "annual",
    equityOffered: false,
    createdAt: daysAgo(45),
    updatedAt: daysAgo(8),
  },
];

export const demoInterviews = [
  {
    _id: demoInterviewIdAlpha,
    jobId: demoJobIdCrest,
    type: "Technical",
    scheduledAt: daysFromNow(2),
    notes: "Focus on system design and APIs.",
    speakers: [
      { name: "Jordan Lee", role: "Engineering Manager" },
      { name: "Riley Patel", role: "Staff Engineer" },
    ],
    questionsToAsk: [
      { text: "How do you measure platform reliability?", asked: false },
      { text: "What does on-call look like?", asked: false },
      { text: "What is the team’s biggest scaling bottleneck?", asked: false },
    ],
    keyPointGroups: [
      {
        category: "Architecture",
        points: [
          "Migration from monolith to service mesh underway",
          "Strong emphasis on observability",
        ],
      },
      {
        category: "Team & Culture",
        points: [
          "Team scaling across two product lines",
          "Engineering-driven decision making",
        ],
      },
    ],
    quickNotes:
      "Highlight incident reduction work and platform ownership. Ask about service mesh rollout.",
    createdAt: daysAgo(3),
  },
  {
    _id: demoInterviewIdBeacon,
    jobId: demoJobIdBeacon,
    type: "Hiring Manager",
    scheduledAt: daysFromNow(5),
    notes: "Discuss ML system ownership and roadmap alignment.",
    speakers: [
      { name: "Sam Rivera", role: "Hiring Manager" },
      { name: "Priya Shah", role: "ML Lead" },
    ],
    questionsToAsk: [
      { text: "How do you define success in the first 90 days?", asked: false },
      { text: "What are the biggest gaps in the ML platform today?", asked: false },
      { text: "How is model performance monitored in production?", asked: false },
    ],
    keyPointGroups: [
      {
        category: "Role Scope",
        points: [
          "Ownership of model deployment pipeline",
          "Focus on latency improvements",
        ],
      },
      {
        category: "Culture",
        points: [
          "Cross-functional partnership with product",
        ],
      },
    ],
    quickNotes: "Share deployment wins and monitoring improvements.",
    createdAt: daysAgo(1),
  },
  {
    _id: demoInterviewIdCrest,
    jobId: demoJobIdCrest,
    type: "Phone Screen",
    scheduledAt: daysAgo(5),
    completedAt: daysAgo(5),
    notes: "Initial screening completed.",
    speakers: [{ name: "Alex Morgan", role: "Recruiter" }],
    questionsToAsk: [
      { text: "What are the team’s top priorities this quarter?", asked: true },
      { text: "How is success measured for this role?", asked: true },
    ],
    keyPointGroups: [
      {
        category: "General",
        points: [
          "Team is hiring for platform reliability",
          "Interview loop includes system design + behavioral",
        ],
      },
    ],
    quickNotes: "Follow up with availability and system design prep.",
    createdAt: daysAgo(8),
  },
];

export const demoNotes = [
  {
    _id: demoNoteIdAlpha,
    jobId: demoJobIdAlpha,
    content:
      "Talked to a friend who used to work at Northwind — they said the CTO is very hands-on and reviews most architecture decisions. That's a plus for learning but could mean slower iteration on the component library. Worth asking about decision-making process in the interview. Also want to understand how big the customer base is and whether the design system is being used in production by customers or still mostly internal.",
    createdAt: daysAgo(6),
  },
  {
    _id: demoNoteIdBeacon,
    jobId: demoJobIdBeacon,
    content:
      "Need to prep the ML inference pipeline story in detail — specifically the autoscaling logic and how we handled model versioning during rollouts. Also brush up on quantization techniques since that's a core part of this role. The listing mentions TensorRT and vLLM — I have conceptual familiarity but no production experience with either. Might be worth doing a small side project with vLLM before the technical round.",
    createdAt: daysAgo(5),
  },
  {
    _id: demoNoteIdCrest,
    jobId: demoJobIdCrest,
    content:
      "Phone screen went well — Alex Morgan (recruiter) was transparent about the service mesh gap not being a dealbreaker. Key things to prep for the system design round: (1) a distributed data ingestion system at 50TB/day scale, (2) service mesh migration strategy for a monolith, (3) SLO framework design. Also want to ask Jordan and Riley about the Lumina acquisition integration — how is it affecting the platform team's roadmap and are there competing priorities?",
    createdAt: daysAgo(4),
  },
];

export const demoTranscripts = [
  {
    _id: demoTranscriptId,
    jobId: demoJobIdCrest,
    interviewId: demoInterviewIdCrest,
    title: "Phone Screen - Crestline Systems",
    titleCode: "JH-DEMO",
    status: "complete",
    content: `Alex Morgan (Recruiter): Thanks for taking the time today, Alex. I'm excited to chat with you about the Platform Engineer role. I've reviewed your resume and wanted to start with a high-level question — what's drawing you to Crestline?

Alex Taylor: Sure, thanks for having me. Honestly, the technical challenges are what caught my eye first. Processing 50TB of telemetry data daily is the kind of scale where interesting distributed systems problems show up. And the monolith-to-service-mesh migration — that's a project where you can have real architectural impact, not just incremental feature work.

Alex Morgan: That's great to hear. Can you tell me about a time you led a reliability improvement initiative?

Alex Taylor: Yeah, at Meridian I led a platform reliability initiative that took us from 99.8% to 99.95% uptime. The key insight was that most of our incidents weren't from the obvious stuff — they were from cascading failures in our service dependencies. So I designed a circuit breaker pattern with automated fallbacks and built a runbook system that reduced our mean time to recovery by about 40%. The whole thing took about 4 months from proposal to full rollout.

Alex Morgan: That's impressive. What does your experience with Kubernetes look like?

Alex Taylor: I've been working with Kubernetes for about 3 years now. At Meridian, I managed the infrastructure for our ML inference pipeline — multi-node GPU clusters with autoscaling based on request queue depth. I've dealt with the usual Kubernetes pain points: networking policies, resource limits, node affinity, rolling deployments. I haven't worked with service mesh specifically, though — that's actually one of the things I'd want to learn more about in this role.

Alex Morgan: Good to know. What are your top priorities for this quarter? What does the team look like right now?

Alex Taylor: Oh — I think you might have that question for me! But I'd love to hear the answer.

Alex Morgan: Ha, you're right! So the team is 6 people right now, and we're hiring to get to 8. Top priorities this quarter are stabilizing the new observability pipeline after the Lumina acquisition integration and starting the service mesh proof-of-concept. The on-call rotation is 1 week every 6 weeks, and the team is fully remote with quarterly on-sites.

Alex Taylor: That sounds like a good balance. How is success measured for this role in the first 6 months?

Alex Morgan: Great question. The hiring manager is looking for someone who can own a significant piece of the data pipeline within the first quarter — probably the ingestion layer — and then contribute to the service mesh architecture decisions by month 4 or 5. It's less about shipping a specific feature and more about demonstrating systems thinking and reliability mindset.

Alex Taylor: That resonates with me. I'm used to ramping up on new systems and taking ownership quickly. Is there anything about my background that gives you pause for this role?

Alex Morgan: Honestly, the main thing is the service mesh experience gap, but the hiring manager has said that strong Kubernetes and distributed systems fundamentals are more important than specific Istio or Envoy experience. We can teach the tooling. The systems thinking is harder to teach.

Alex Taylor: That's encouraging. I'd love to move forward and chat with the team.

Alex Morgan: Wonderful. I'll set up the next round — it'll be a system design interview with Jordan Lee and Riley Patel. I'll send you the details this week. Any questions before we wrap up?

Alex Taylor: Just one — what's the timeline for the hiring process?

Alex Morgan: We're aiming to have the loop done within 2-3 weeks. You'd have the system design round, then a behavioral with the hiring manager, and a final team fit conversation. We move pretty quickly once we're in the loop.

Alex Taylor: Sounds great. Thanks, Alex — I appreciate the transparency about the role.

Alex Morgan: Of course! Talk soon.`,
    summary:
      "Productive phone screen covering reliability experience, Kubernetes background, and role expectations. The candidate shared their 99.8% → 99.95% uptime initiative at Meridian and discussed their Kubernetes experience managing ML inference clusters. Service mesh was identified as a gap, but the recruiter indicated the hiring manager prioritizes systems fundamentals over specific tooling experience. Next steps: system design interview with Jordan Lee and Riley Patel, followed by behavioral and team fit rounds. Timeline is 2-3 weeks for the full loop.",
    actionItems: [
      "Prepare for system design interview with Jordan Lee and Riley Patel",
      "Study service mesh concepts (Istio, Envoy, Linkerd) before the technical round",
      "Prepare a detailed walkthrough of the Meridian reliability initiative for the behavioral round",
      "Follow up on the Lumina acquisition integration — understand how it affects the platform team's priorities",
    ],
    speakerCount: 2,
    diarizationUsed: true,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
];

export const demoSettings = {
  _id: "demo-settings" as Id<"settings">,
  fullName: "Alex Taylor",
  email: "alex.taylor@example.com",
  phone: "555-0100",
  linkedIn: "linkedin.com/in/alextaylor",
  github: "github.com/alextaylor",
  salaryMin: 160000,
  salaryMax: 190000,
  salaryWarning: 140000,
  locations: ["Remote", "Seattle, WA", "San Francisco, CA"],
  seekingTraits: ["High autonomy", "Build end-to-end", "Product-minded"],
  values: ["Clarity", "Ownership", "Speed"],
  avoids: ["Heavy bureaucracy", "Pure coordination"],
};

export const demoResume = {
  _id: "demo-resume" as Id<"resume">,
  pdfStorageId: demoStorageId,
  extractedText: `ALEX TAYLOR
Senior Software Engineer
Seattle, WA | alex.taylor@example.com | github.com/alextaylor | linkedin.com/in/alextaylor

SUMMARY
Senior software engineer with a focus on building high-throughput production systems at the intersection of ML infrastructure and platform engineering. Experienced in owning technical initiatives end-to-end — from architecture and implementation through monitoring and iteration. Strong track record of shipping systems that serve real traffic at scale.

EXPERIENCE

Senior Software Engineer — Meridian Technologies (2022–Present)
• Built and owned an ML inference pipeline handling 20M requests/day, including model serving, request routing, and autoscaling infrastructure
• Led a platform reliability initiative that improved uptime from 99.8% to 99.95%, reducing customer-impacting incidents by 60%
• Designed and implemented a real-time feature store serving ML models with p99 latency under 15ms
• Partnered with product and design teams to build internal tooling for model deployment and monitoring
• Mentored 3 junior engineers on distributed systems design and production debugging

Software Engineer — Apex Digital (2019–2022)
• Contributed to a shared UI component library used across 4 product teams, implementing accessible, reusable React components
• Built a customer-facing analytics dashboard processing 500K daily active users with real-time data updates
• Developed automated testing infrastructure including visual regression testing and integration test pipelines
• Collaborated with cross-functional teams (product, design, data science) to ship features on a 2-week sprint cadence
• Reduced frontend bundle size by 40% through code splitting and lazy loading optimizations

Software Engineer — Volta Labs (2017–2019)
• Built full-stack features for a B2B SaaS platform using React, Node.js, and PostgreSQL
• Implemented CI/CD pipelines and automated deployment workflows using GitHub Actions and Docker
• Worked directly with customers to gather requirements and iterate on product features

SKILLS
Languages: TypeScript, Python, Go, SQL
Frontend: React, Next.js, Tailwind CSS, HTML/CSS
Backend: Node.js, FastAPI, PostgreSQL, Redis
Infrastructure: AWS, Kubernetes, Docker, Terraform
ML/Data: PyTorch, model serving, feature stores
Tools: Git, GitHub Actions, Linear, Datadog

EDUCATION
B.S. Computer Science — University of Washington (2017)`,
  fileName: "Alex_Taylor_Resume.pdf",
  fileSize: 182000,
  uploadedAt: daysAgo(30),
  extractedAt: daysAgo(30),
  pdfUrl: "/demo-resume.pdf",
};

export const demoActivityData = {
  jobs: demoJobs.map((job) => ({
    createdAt: job.createdAt,
    applicationDate: job.applicationDate,
    researchCompletedAt:
      job.researchStatus === "complete" ? job.researchInitiatedAt : undefined,
    evaluatedAt: job.listingEvaluation?.evaluatedAt,
    comparedAt: job.resumeComparison?.comparedAt,
    coverLetterAt: job.coverLetter?.generatedAt,
  })),
  interviews: demoInterviews.map((interview) => ({
    createdAt: interview.createdAt,
    completedAt: interview.completedAt,
  })),
};

function filterJobsByArgs(args?: {
  statuses?: string[];
  minInterestLevel?: number;
}) {
  let jobs = [...demoJobs];

  if (args?.statuses && args.statuses.length > 0) {
    jobs = jobs.filter((job) => args.statuses?.includes(job.status));
  }

  if (args?.minInterestLevel !== undefined) {
    if (args.minInterestLevel === 0) {
      jobs = jobs.filter((job) => job.interestLevel === undefined);
    } else {
      jobs = jobs.filter(
        (job) =>
          job.interestLevel !== undefined &&
          job.interestLevel >= args.minInterestLevel!
      );
    }
  }

  return jobs;
}

export function getDemoQueryResult<
  Q extends FunctionReference<"query", "public">
>(query: Q, args: unknown) {
  if (args === "skip") return undefined;

  const name = getFunctionName(query as FunctionReference<"query", "public">);

  if (name === "jobs:list") {
    return filterJobsByArgs(args as { statuses?: string[]; minInterestLevel?: number });
  }

  if (name === "jobs:get") {
    const jobId = (args as { id: Id<"jobs"> })?.id;
    return demoJobs.find((job) => job._id === jobId) ?? null;
  }

  if (name === "settings:get") {
    return demoSettings;
  }

  if (name === "settings:exists") {
    return true;
  }

  if (name === "interviews:listByJob") {
    const jobId = (args as { jobId: Id<"jobs"> })?.jobId;
    return demoInterviews.filter((interview) => interview.jobId === jobId);
  }

  if (name === "interviews:listUpcoming") {
    const upcoming = demoInterviews
      .filter((interview) => interview.scheduledAt > now && !interview.completedAt)
      .sort((a, b) => a.scheduledAt - b.scheduledAt);

    return upcoming.map((interview) => {
      const job = demoJobs.find((j) => j._id === interview.jobId);
      if (!job) return null;
      return {
        interview,
        job: {
          _id: job._id,
          companyName: job.companyName,
          roleTitle: job.roleTitle,
        },
      };
    }).filter((item) => item !== null);
  }

  if (name === "interviews:getWithJob") {
    const interviewId = (args as { id: Id<"interviews"> })?.id;
    const interview = demoInterviews.find((i) => i._id === interviewId);
    if (!interview) return null;
    const job = demoJobs.find((j) => j._id === interview.jobId);
    if (!job) return null;
    return {
      interview,
      job: {
        _id: job._id,
        companyName: job.companyName,
        roleTitle: job.roleTitle,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        salaryType: job.salaryType,
        listingUrl: job.listingUrl,
      },
    };
  }

  if (name === "interviews:getPreviousInChain") {
    const interviewId = (args as { id: Id<"interviews"> })?.id;
    const current = demoInterviews.find((i) => i._id === interviewId);
    if (!current) return null;
    const previous = demoInterviews
      .filter((i) => i.jobId === current.jobId && i.scheduledAt < current.scheduledAt)
      .sort((a, b) => b.scheduledAt - a.scheduledAt)[0];
    if (!previous) return null;
    return {
      _id: previous._id,
      type: previous.type,
      scheduledAt: previous.scheduledAt,
      keyPointGroups: previous.keyPointGroups ?? [],
      questionsToAsk: previous.questionsToAsk ?? [],
    };
  }

  if (name === "notes:listByJob") {
    const jobId = (args as { jobId: Id<"jobs"> })?.jobId;
    return demoNotes.filter((note) => note.jobId === jobId);
  }

  if (name === "resume:get") {
    return demoResume;
  }

  if (name === "resume:exists") {
    return true;
  }

  if (name === "activity:getActivityData") {
    return demoActivityData;
  }

  if (name === "transcripts:listByInterview") {
    const interviewId = (args as { interviewId: Id<"interviews"> })?.interviewId;
    return demoTranscripts.filter((t) => t.interviewId === interviewId);
  }

  return undefined;
}
