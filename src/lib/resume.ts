export type ResumeProject = {
    name: string;
    highlights: readonly ResumeHighlight[];
};

export type ResumeHighlight = {
    content: string;
    /**
     * Phrases in `content` the resume page annotates by hand: a pencil
     * underline or a highlighter swipe. Marks go on what a backend and cloud
     * hiring reader scans for: API design, AWS and GCP delivery, PostgreSQL
     * and tenancy, performance at scale, query tuning, observability, security.
     */
    marks?: readonly ResumeMark[];
};

export type ResumeMark = Readonly<{ text: string; kind: "underline" | "marker" }>;

export type ResumeExperience = {
    company: string;
    role: string;
    /** Context a reader needs beside the role, such as why the dates are short. */
    note?: string;
    dates: string;
    /** One concrete result for the linked Work row on Home. */
    outcome?: string;
    /** Technologies shipped in this role, most relevant first; shown under the role on the resume. */
    stack?: readonly string[];
    projects?: readonly ResumeProject[];
    highlights?: readonly ResumeHighlight[];
};

export const resumeExperience: readonly ResumeExperience[] = [
    {
        company: "Avtram Private Limited",
        role: "Software Engineer",
        note: "Moved with the EduvanceAI team",
        dates: "Oct 2026 to Present",
        outcome:
            "I build the server behind a voice AI consultation. Users talk to an AI and hear spoken answers in Hindi or English. It runs on TypeScript, Express and WebSockets, with 460+ automated tests behind it.",
        stack: [
            "TypeScript",
            "Node.js",
            "Express",
            "WebSockets",
            "Gemini Live API",
            "React",
            "Next.js",
            "GitHub Actions",
        ],
        projects: [
            {
                name: "Voice AI Consultation · Suraksha Sutra astrology platform",
                highlights: [
                    {
                        content:
                            "Built a server in TypeScript, Express and WebSockets that lets users talk to an AI and hear spoken answers in Hindi or English, using the Gemini Live API and Vercel AI SDK",
                        marks: [{ text: "TypeScript, Express and WebSockets", kind: "underline" }],
                    },
                    {
                        content:
                            "Added automatic reconnection so calls can resume after the AI connection drops, plus single-use tickets and rate limits",
                        marks: [{ text: "automatic reconnection", kind: "underline" }],
                    },
                    {
                        content:
                            "Blocked any reply the AI gave in multi-topic mode without first making a tool call to fetch the facts",
                    },
                    {
                        content:
                            "Covered the server with 460+ automated tests in GitHub Actions and scripted AI evaluations in Hindi, Hinglish and English",
                        marks: [{ text: "460+ automated tests", kind: "marker" }],
                    },
                    {
                        content:
                            "Built the React client for microphone input, playback and live captions, and integrated it into the company's web app",
                    },
                ],
            },
            {
                name: "Suraksha Sutra Website and Audio Reports",
                highlights: [
                    {
                        content:
                            "Redesigned the Next.js and React report pages for 43 reports and added Hindi across the site's core pages",
                    },
                    {
                        content:
                            "Moved private scoring rules from the browser into validated API routes, with a build check that keeps them there",
                        marks: [{ text: "validated API routes", kind: "underline" }],
                    },
                    {
                        content:
                            "Built a TypeScript pipeline that turns a written report into a 14-minute, two-speaker Hindi podcast in 1–2.5 minutes for about $0.30, checking each AI script and resuming failed runs without paying twice",
                    },
                ],
            },
        ],
    },
    {
        company: "EduvanceAI",
        role: "Junior Software Developer",
        dates: "Aug 2025 to Sep 2026",
        outcome:
            "I built backend services and automated AI workflows with TypeScript, Bun and Node.js. I moved the workflow API from AWS Lambda to Google Cloud Run. It streams live updates and lets clients reconnect without losing progress.",
        stack: [
            "TypeScript",
            "Node.js",
            "Bun",
            "Express",
            "PostgreSQL",
            "React",
            "TanStack Router / Query",
            "Python",
            "AWS",
            "Docker",
        ],
        projects: [
            {
                name: "Workflow Automation Platform · Sole engineer",
                highlights: [
                    {
                        content:
                            "Designed a job-based API in Bun, TypeScript and Express for six LLM workflows, streaming progress over Server-Sent Events and keeping job state so clients can recover after a dropped stream",
                        marks: [{ text: "job-based API in Bun, TypeScript and Express", kind: "underline" }],
                    },
                    {
                        content:
                            "Limited OpenAI models to narrow steps such as resume scoring and prose review, and checked a 27K-row leave dataset and report figures with fixed TypeScript rules",
                    },
                    {
                        content:
                            "Shipped the service in Docker on AWS Lambda, then migrated the whole backend to GCP Cloud Run",
                        marks: [
                            { text: "Docker on AWS Lambda", kind: "underline" },
                            { text: "GCP Cloud Run", kind: "marker" },
                        ],
                    },
                ],
            },
            {
                name: "Sales Copilot · Field sales platform for a national tiles manufacturer",
                highlights: [
                    {
                        content:
                            "Built server-side pagination over 130K+ records for 70 client super users, with response times around 190 ms",
                        marks: [{ text: "response times around 190 ms", kind: "marker" }],
                    },
                    {
                        content:
                            "Built an Excel upload validator in Python and FastAPI that shows users the exact cells to fix instead of a generic error",
                    },
                ],
            },
            {
                name: "Multi-Tenant Learning Management System",
                highlights: [
                    {
                        content:
                            "Designed database isolation for 5 client organizations, creating separate PostgreSQL databases, migrating the data and routing each request to the right tenant",
                        marks: [{ text: "database isolation for 5 client organizations", kind: "marker" }],
                    },
                    {
                        content:
                            "Built an Admin Report in SQL and AWS Lambda that adds each course's chatbots automatically, and cut query time by ~35%",
                        marks: [{ text: "cut query time by ~35%", kind: "underline" }],
                    },
                    {
                        content:
                            "Patched an API that exposed deletion codes, and restored production after a DNS failure and missing Docker images on EC2",
                    },
                ],
            },
        ],
    },
    {
        company: "Rabs Net Solutions Pvt Ltd",
        role: "Web Developer Intern",
        dates: "Apr 2025 to Aug 2025",
        outcome: "Built REST APIs with Node.js and Express and fixed bugs customers reported in a production CRM.",
        stack: ["Node.js", "Express", "JavaScript"],
        highlights: [
            {
                content:
                    "Developed REST APIs with Node.js and Express for a production CRM and fixed client-reported defects",
                marks: [{ text: "REST APIs with Node.js and Express", kind: "underline" }],
            },
        ],
    },
];
