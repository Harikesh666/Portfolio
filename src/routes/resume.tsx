import { createFileRoute } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import { ArrowUpRightIcon, DownloadSimpleIcon, HardDrivesIcon, RocketLaunchIcon } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { AvailabilityStatus } from "../components/AvailabilityStatus";
import { IntroKeyword } from "../components/IntroKeyword";
import { PageEnter } from "../components/PageEnter";
import { PortfolioSection } from "../components/PortfolioSection";
import { Reveal } from "../components/Reveal";
import { SketchMark } from "../components/SketchMark";
import { StaggerReveal } from "../components/StaggerReveal";
import { snappySpring } from "../lib/motion";
import { resumeExperience, type ResumeHighlight, type ResumeMark } from "../lib/resume";
import { absoluteUrl, site } from "../lib/site";

const resumeTitle = `Resume - ${site.name}`;
const resumeDescription =
    "Harikesh Mishra is a software engineer building production Node.js and TypeScript backends, plus full-stack applications with React, PostgreSQL, and FastAPI.";
const resumeUrl = absoluteUrl("/resume");
const resumeImage = absoluteUrl("/og.png");

/*
 * The four figures a hiring reader should see first, each lifted from a
 * highlight below. Nothing here is a number the resume doesn't already state.
 */
const proofPoints = [
    { value: "6", label: "agentic workflows on one streaming TypeScript API" },
    { value: "130K+", label: "records behind server-side pagination" },
    { value: "~190 ms", label: "typical response time on that data" },
    { value: "5", label: "client organizations, each with its own database" },
] as const;

/** Figures inside a highlight: 130K+, 190 ms, 6.4 KB, ~60%, 35+, 27K. */
const figurePattern = /(~?\d[\d.,]*(?:K\+?|\+|%)?(?:\s(?:KB|ms))?)/;

/** Sets the figures in a highlight in Strong, so a skim lands on the proof. */
function emphasizeFigures(text: string): ReactNode[] {
    return text.split(figurePattern).map((part, index) =>
        index % 2 === 1 ? (
            <strong
                className="font-medium tabular-nums text-foreground-strong"
                // Split positions are fixed for a given string, so the index is stable.
                key={index}
            >
                {part}
            </strong>
        ) : (
            part
        ),
    );
}

export const Route = createFileRoute("/resume")({
    head: () => ({
        meta: [
            { title: resumeTitle },
            { name: "description", content: resumeDescription },
            { property: "og:title", content: resumeTitle },
            { property: "og:description", content: resumeDescription },
            { property: "og:type", content: "website" },
            { property: "og:url", content: resumeUrl },
            { property: "og:image", content: resumeImage },
            { name: "twitter:card", content: "summary_large_image" },
            { name: "twitter:title", content: resumeTitle },
            { name: "twitter:description", content: resumeDescription },
            { name: "twitter:image", content: resumeImage },
        ],
        links: [{ rel: "canonical", href: resumeUrl }],
    }),
    component: ResumePage,
});

function ResumePage() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <main
            id="main-content"
            className="mx-auto w-full max-w-2xl px-5 pb-12 pt-8 sm:pt-12 max-sm:[&_a]:scroll-mb-[calc(5rem+env(safe-area-inset-bottom))]"
        >
            <PageEnter>
                <StaggerReveal>
                    <StaggerReveal.Headline className="text-base font-medium leading-relaxed text-foreground-strong">
                        Resume
                    </StaggerReveal.Headline>
                    <StaggerReveal.Item as="p" className="mt-2">
                        <AvailabilityStatus />
                    </StaggerReveal.Item>
                    <StaggerReveal.Item
                        as="p"
                        className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] items-center justify-items-start gap-x-4 text-sm text-muted max-[360px]:gap-x-2 max-[360px]:text-[13px] sm:flex sm:flex-wrap"
                    >
                        <a
                            className="header-link inline-flex min-h-11 items-center sm:min-h-9"
                            href={`tel:${site.phone.replaceAll(" ", "")}`}
                        >
                            {site.phone}
                        </a>
                        <a
                            className="header-link inline-flex min-h-11 items-center sm:min-h-9"
                            href={`mailto:${site.email}`}
                        >
                            {site.email}
                        </a>
                        <a
                            className="header-link inline-flex min-h-11 items-center sm:min-h-9"
                            href={site.socials.linkedin}
                            target="_blank"
                            rel="noreferrer"
                        >
                            LinkedIn
                        </a>
                        <a
                            className="header-link inline-flex min-h-11 items-center sm:min-h-9"
                            href={site.socials.github}
                            target="_blank"
                            rel="noreferrer"
                        >
                            GitHub
                        </a>
                    </StaggerReveal.Item>
                    <StaggerReveal.Item className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <motion.a
                            className="chip-link max-sm:min-h-11"
                            href={site.resumePdfPath}
                            download={site.resumePdfDownloadName}
                            whileHover={
                                shouldReduceMotion ? undefined : { y: -1 }
                            }
                            whileTap={
                                shouldReduceMotion ? undefined : { scale: 0.97 }
                            }
                            transition={
                                shouldReduceMotion
                                    ? { duration: 0 }
                                    : snappySpring
                            }
                        >
                            <DownloadSimpleIcon aria-hidden="true" size={16} />
                            Download PDF
                        </motion.a>
                        <a
                            className="inline-flex min-h-11 items-center gap-1 text-sm text-link"
                            href={site.resumePdfPath}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Open in new tab
                            <ArrowUpRightIcon
                                aria-hidden="true"
                                className="nudge-arrow"
                                data-direction="up-right"
                                size={12}
                            />
                        </a>
                    </StaggerReveal.Item>
                    <StaggerReveal.Item className="mt-8">
                        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-divider py-5 sm:grid-cols-4">
                        {proofPoints.map((point) => (
                            <div
                                className="flex min-w-0 flex-col gap-1"
                                key={point.label}
                            >
                                <dt className="text-[13px] leading-snug text-balance text-muted">
                                    {point.label}
                                </dt>
                                <dd className="order-first text-base font-medium tabular-nums text-foreground-strong">
                                    {point.value}
                                </dd>
                            </div>
                        ))}
                        </dl>
                    </StaggerReveal.Item>
                </StaggerReveal>

                <Reveal>
                    <PortfolioSection title="Summary">
                        {/* Annotated like the home intro: the two things the role is about warm on hover, and the proof is penciled. */}
                        <div className="intro-keywords space-y-3 text-foreground">
                            <p>
                                Software engineer focused on{" "}
                                <IntroKeyword icon={HardDrivesIcon} index={0} tone="backend">
                                    Node.js and TypeScript backends
                                </IntroKeyword>
                                , with over a year at EduvanceAI{" "}
                                <IntroKeyword icon={RocketLaunchIcon} index={1} tone="ship">
                                    shipping production systems
                                </IntroKeyword>
                                .
                            </p>
                            <p>
                                Built a job-based workflow API in Bun,
                                TypeScript, and Express with{" "}
                                <SketchMark index={0} kind="underline">
                                    Server-Sent Events
                                </SketchMark>
                                , Zod-validated contracts, and
                                reconnection after dropped streams. Also
                                delivered server-side pagination over{" "}
                                <SketchMark index={1} kind="marker">
                                    130K+ records
                                </SketchMark>{" "}
                                and database isolation for five client
                                organizations, with Python (FastAPI) and React
                                where the work needed them.
                            </p>
                        </div>
                    </PortfolioSection>
                </Reveal>

                <Reveal>
                    <PortfolioSection title="Technical skills">
                        <dl className="divide-y divide-divider text-sm leading-relaxed text-foreground">
                            <SkillRow
                                label="Backend"
                                mark={{ text: "Node.js, Express, Bun, REST APIs", kind: "underline" }}
                                value="Node.js, Express, Bun, REST APIs, Server-Sent Events, Zod, FastAPI, OpenAI API"
                            />
                            <SkillRow
                                label="Languages"
                                value="TypeScript, JavaScript, Python, SQL"
                            />
                            <SkillRow
                                label="Frontend"
                                value="React, Next.js, TanStack Query, TanStack Start, TanStack Router, TanStack Table, React Hook Form, Tailwind CSS, Vite"
                            />
                            <SkillRow
                                label="Databases"
                                mark={{ text: "PostgreSQL, multi-tenant schema design", kind: "underline" }}
                                value="PostgreSQL, multi-tenant schema design, query optimization, CTEs, schema migrations, DynamoDB"
                            />
                            <SkillRow
                                label="Cloud & DevOps"
                                mark={{ text: "AWS (Lambda, ECR, EC2, S3, Amplify, Route 53, CloudTrail), GCP (Cloud Run, Cloud SQL, Secret Manager), Docker", kind: "marker" }}
                                value="AWS (Lambda, ECR, EC2, S3, Amplify, Route 53, CloudTrail), GCP (Cloud Run, Cloud SQL, Secret Manager), Docker, Nginx, Vercel, CI/CD"
                            />
                        </dl>
                    </PortfolioSection>
                </Reveal>

                <PageEnter.Fade>
                    <PortfolioSection title="Experience">
                        <ol className="journey">
                            {resumeExperience.map((experience, roleIndex) => (
                                <Reveal
                                    as="li"
                                    // The first role is the current one.
                                    className={`journey__step${roleIndex === 0 ? " journey__step--current" : ""}`}
                                    key={experience.company}
                                >
                                    <p className="journey__label tabular-nums">
                                        {experience.dates}
                                    </p>
                                    <h3 className="mt-1 font-medium leading-snug text-balance text-foreground-strong">
                                        {experience.role}, {experience.company}
                                    </h3>
                                    {experience.stack && (
                                        <p className="mt-1 text-[13px] text-muted">
                                            {experience.stack.join(" · ")}
                                        </p>
                                    )}

                                    {experience.projects?.map((project) => (
                                        <section className="mt-5" key={project.name}>
                                            <h4 className="text-sm font-medium text-balance text-foreground-strong">
                                                {project.name}
                                            </h4>
                                            <HighlightList highlights={project.highlights} />
                                        </section>
                                    ))}

                                    {experience.highlights && (
                                        <HighlightList highlights={experience.highlights} />
                                    )}
                                </Reveal>
                            ))}
                        </ol>
                    </PortfolioSection>
                </PageEnter.Fade>

                <Reveal>
                    <PortfolioSection title="Education">
                        <div className="space-y-4 text-foreground">
                            <p>
                                <span className="font-medium text-foreground-strong">
                                    M.Sc. Information Technology
                                </span>{" "}
                                · Sathaye College · 2022 to 2024
                            </p>
                            <p>
                                <span className="font-medium text-foreground-strong">
                                    B.Sc. Information Technology
                                </span>{" "}
                                · Raheja College of Arts and Commerce ·
                                2019 to 2022
                            </p>
                        </div>
                    </PortfolioSection>
                </Reveal>
            </PageEnter>
        </main>
    );
}

/** Marks longer than this wrap with the words, so none can push past a phone's screen. */
const wrapLength = 22;

/** Text with its figures in Strong and its marked phrases annotated by hand, in reading order. */
function annotate(content: string, marks: readonly ResumeMark[] = [], index = 0): ReactNode[] {
    const found = marks
        .map((mark) => ({ mark, at: content.indexOf(mark.text) }))
        .filter(({ at }) => at >= 0)
        .sort((a, b) => a.at - b.at);
    const parts: ReactNode[] = [];
    let cursor = 0;
    found.forEach(({ mark, at }, order) => {
        if (at < cursor) return;
        parts.push(<Fragment key={`text-${cursor}`}>{emphasizeFigures(content.slice(cursor, at))}</Fragment>);
        parts.push(
            <SketchMark index={index + order} key={`mark-${at}`} kind={mark.kind} wraps={mark.text.length > wrapLength}>
                {emphasizeFigures(mark.text)}
            </SketchMark>,
        );
        cursor = at + mark.text.length;
    });
    parts.push(<Fragment key={`text-${cursor}`}>{emphasizeFigures(content.slice(cursor))}</Fragment>);
    return parts;
}

function HighlightList({
    highlights,
}: Readonly<{ highlights: readonly ResumeHighlight[] }>) {
    return (
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-pretty text-foreground marker:text-divider">
            {highlights.map((highlight, index) => (
                <li key={highlight.content}>{annotate(highlight.content, highlight.marks, index)}</li>
            ))}
        </ul>
    );
}

function SkillRow({
    label,
    mark,
    value,
}: Readonly<{ label: string; mark?: ResumeMark; value: string }>) {
    return (
        <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
            <dt className="text-muted">{label}</dt>
            <dd>{annotate(value, mark ? [mark] : [])}</dd>
        </div>
    );
}
