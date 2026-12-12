import { Link, createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { RocketLaunchIcon } from "@phosphor-icons/react";
import { PortfolioSection } from "../components/PortfolioSection";
import { ContributionGraph } from "../components/ContributionGraph";
import { IntroKeyword } from "../components/IntroKeyword";
import { PageEnter } from "../components/PageEnter";
import { SketchMark } from "../components/SketchMark";
import { Reveal } from "../components/Reveal";
import { StaggerReveal } from "../components/StaggerReveal";
import { absoluteUrl, site } from "../lib/site";

const aboutTitle = `About - ${site.name}`;
const aboutDescription =
    "Harikesh Mishra is a software engineer in Mumbai who leans backend and ships full-stack applications. How he learned the work, what he uses, and why he writes.";
const aboutUrl = absoluteUrl("/about");
const aboutImage = absoluteUrl("/og.png");

/*
 * "How I got here" as milestones. The prose is unchanged; each step just
 * gains a label saying when it happened. The last step is where things stand
 * now, so its dot is filled.
 */
const journey: readonly {
    when: string;
    title: string;
    paragraphs: readonly ReactNode[];
    current?: boolean;
}[] = [
    {
        when: "Apr 2025",
        title: "Internship, Rabs Net Solutions",
        paragraphs: [
            "I started out wanting to do frontend, React mostly. During my internship I kept getting handed backend work in Node. I took it because the experience was there, and because saying no to an opportunity simply because I was unprepared seemed worse than being unprepared.",
            <>
                It was overwhelming. I did not have solid footing in frontend
                yet, let alone backend. There was rarely a point where I felt
                ready before the work arrived. I learned to{" "}
                <SketchMark kind="underline">start anyway</SketchMark>.
            </>,
        ],
    },
    {
        when: "Aug 2025",
        title: "First full-time job, EduvanceAI",
        paragraphs: [
            "My first full-time job followed the same pattern. Just as I had begun to think Node might be the right fit for me, I was told I'd be working in Python instead. Cloud work came with it, unexpectedly, and I was glad for that.",
        ],
    },
    {
        when: "A few months in",
        title: "Choosing the stack",
        paragraphs: [
            <>
                After a couple of months, my managers gave me the freedom to
                choose the stack for POCs I owned end to end. I came back to
                Node, this time because I{" "}
                <SketchMark kind="circle">wanted to</SketchMark> rather than
                because it had been handed to me. It stuck.
            </>,
        ],
    },
    {
        when: "Now",
        title: "The AI layer",
        current: true,
        paragraphs: [
            "By then, colleagues around me were building with generative AI and RAG while I worked on the backend underneath it. I had touched the AI layer a few times, just enough to know I didn't understand it properly.",
            "Eventually, touching it stopped being enough. I wanted to know what was actually happening.",
        ],
    },
];

export const Route = createFileRoute("/about")({
    head: () => ({
        meta: [
            { title: aboutTitle },
            { name: "description", content: aboutDescription },
            { property: "og:title", content: aboutTitle },
            { property: "og:description", content: aboutDescription },
            { property: "og:type", content: "profile" },
            { property: "og:url", content: aboutUrl },
            { property: "og:image", content: aboutImage },
            { name: "twitter:card", content: "summary_large_image" },
            { name: "twitter:title", content: aboutTitle },
            { name: "twitter:description", content: aboutDescription },
            { name: "twitter:image", content: aboutImage },
        ],
        links: [{ rel: "canonical", href: aboutUrl }],
    }),
    component: AboutPage,
});

function AboutPage() {
    return (
        <main
            id="main-content"
            className="mx-auto w-full max-w-2xl px-5 pb-12 pt-8 sm:pt-12 max-sm:[&_a]:scroll-mb-[calc(5rem+env(safe-area-inset-bottom))]"
        >
            <PageEnter>
                <StaggerReveal>
                    <StaggerReveal.Headline className="text-base font-medium leading-relaxed text-foreground-strong">
                        About
                    </StaggerReveal.Headline>
                    <StaggerReveal.Item
                        as="div"
                        className="intro-keywords mt-3 text-pretty leading-relaxed text-foreground"
                    >
                        <p>
                            I'm a software engineer in Mumbai. I excel most at{" "}
                            <SketchMark kind="marker">backend work</SketchMark>,
                            and I{" "}
                            <IntroKeyword icon={RocketLaunchIcon} index={0} tone="ship">
                                ship full-stack applications
                            </IntroKeyword>{" "}
                            when that is what the work needs.
                        </p>
                        <p className="mt-3 text-muted">
                            Most of the things I know to do in software began
                            with someone asking me to do them before I felt
                            ready.
                        </p>
                    </StaggerReveal.Item>
                </StaggerReveal>

                <Reveal>
                    <PortfolioSection title="How I got here">
                        <ol className="journey">
                            {journey.map((step) => (
                                <li
                                    className={`journey__step${step.current ? " journey__step--current" : ""}`}
                                    key={step.when}
                                >
                                    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                                        <h3 className="text-balance leading-snug text-foreground-strong">{step.title}</h3>
                                        <span className="journey__label shrink-0 tabular-nums">{step.when}</span>
                                    </div>
                                    <div className="mt-2 space-y-4">
                                        {step.paragraphs.map((paragraph, index) => (
                                            // A fixed list that never reorders, so the index is a stable key.
                                            <p key={index}>{paragraph}</p>
                                        ))}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </PortfolioSection>
                </Reveal>

                <Reveal>
                    <PortfolioSection title="How I think about the work">
                        <p>
                            I like shipping software, but I think I like the
                            part before competence even more: when something is
                            unfamiliar, slightly uncomfortable and still has to
                            be figured out.
                        </p>
                        <p>
                            Courses and tutorials can teach you the shape of
                            something.{" "}
                            <SketchMark kind="marker">Curiosity</SketchMark> is
                            what takes you past it.
                        </p>
                        <p>
                            That is mostly why the writing on this site exists.
                            I work something out, then I try to write it down
                            properly. The writing is usually where I discover
                            how much of it I had only half understood.
                        </p>
                        <p>
                            I don't know everything and I've stopped pretending
                            otherwise. Software engineering corrects you too
                            quickly for that. You build something, reality
                            answers, and sometimes the answer is that you were
                            wrong.
                        </p>
                        <p>
                            I've come to think that is one of the best things
                            about the work.
                        </p>
                        <p>
                            I'm fascinated by the work of Matteo Collina, DHH,
                            and Mitchell Hashimoto, to name a few. A line of
                            Hashimoto's I keep coming back to:
                        </p>
                        <figure className="pull-quote">
                            <blockquote>
                                <p>
                                    The pursuit of excellence does not need
                                    justification.
                                </p>
                            </blockquote>
                            <figcaption>Mitchell Hashimoto</figcaption>
                        </figure>
                        <p>
                            I am nowhere close to their level, and I know that.
                            But I like having people to look up to. I like the
                            idea that there is always a better version of the
                            work, and perhaps of yourself, somewhere ahead.
                        </p>
                        <p>There are worse things to spend a life chasing.</p>
                    </PortfolioSection>
                </Reveal>

                <Reveal>
                    <PortfolioSection title="GitHub activity">
                        <ContributionGraph />
                    </PortfolioSection>
                </Reveal>

                <Reveal>
                    <p className="mt-12 text-foreground">
                        The{" "}
                        <Link className="text-link" to="/resume">
                            resume
                        </Link>{" "}
                        has what I've built and the tools I built it with.
                    </p>
                </Reveal>
            </PageEnter>
        </main>
    );
}
