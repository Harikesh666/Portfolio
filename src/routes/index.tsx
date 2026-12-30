import { Link, createFileRoute } from "@tanstack/react-router";
import {
    ArrowRightIcon,
    BookOpenTextIcon,
    EnvelopeSimpleIcon,
    FileTextIcon,
    GithubLogoIcon,
    HardDrivesIcon,
    LinkedinLogoIcon,
    RocketLaunchIcon,
} from "@phosphor-icons/react";
import { AvailabilityStatus } from "../components/AvailabilityStatus";
import { GuidePreview } from "../components/guide-previews";
import { HomeSectionSpy } from "../components/HomeSectionSpy";
import { IntroKeyword } from "../components/IntroKeyword";
import { NewTag, SketchMark } from "../components/SketchMark";
import { HomeScene } from "../components/pond/HomeScene";
import { SectionHeading } from "../components/SectionHeading";
import { StaggerReveal } from "../components/StaggerReveal";
import { homeStructuredData } from "../lib/agent-readiness";
import { authoredPosts, newPostSlug, posts } from "../lib/content";
import { resumeExperience } from "../lib/resume";
import { absoluteUrl, site } from "../lib/site";
import { stackGroups } from "../lib/stack";

const homeTitle = `${site.name} - Software Engineer`;
const homeUrl = absoluteUrl();
const homeImage = absoluteUrl("/og.png");
const homeIntro =
    "I'm a software engineer. I specialize in backend work, and I ship full-stack applications when that's what the work needs.";

const latestPosts = authoredPosts.slice(0, 6);
const sectionClassName = "mt-16 sm:mt-24";
// dim-siblings: hovering one row fades the others (fine pointers only, see styles.css).
const listClassName = "dim-siblings mt-2 -mb-3 flex flex-col gap-2";
// 44px tall on phones for thumbs, compact from sm where a pointer is precise.
const recruiterLinkClassName =
    "header-link inline-flex h-11 items-center gap-1 px-1.5 font-medium max-[370px]:px-1 max-[350px]:gap-0.5 max-[350px]:[&_svg]:size-3 sm:h-9 sm:gap-1.5 sm:px-2";

export const Route = createFileRoute("/")({
    head: () => ({
        meta: [
            { title: homeTitle },
            { name: "description", content: site.description },
            { property: "og:title", content: homeTitle },
            { property: "og:description", content: site.description },
            { property: "og:type", content: "website" },
            { property: "og:url", content: homeUrl },
            { property: "og:image", content: homeImage },
            { name: "twitter:card", content: "summary_large_image" },
            { name: "twitter:title", content: homeTitle },
            { name: "twitter:description", content: site.description },
            { name: "twitter:image", content: homeImage },
        ],
        links: [{ rel: "canonical", href: homeUrl }],
        scripts: [
            {
                type: "application/ld+json",
                children: JSON.stringify(homeStructuredData),
            },
        ],
    }),
    component: HomePage,
});

type HomeHeadingProps = Readonly<{
    id: string;
    title: string;
    to: "/resume" | "/articles";
    label: string;
}>;

function HomeHeading({ id, title, to, label }: HomeHeadingProps) {
    return (
        <StaggerReveal.Item className="flex items-center justify-between gap-4 border-b border-divider">
            <SectionHeading id={id}>{title}</SectionHeading>
            <Link
                className="header-link -mr-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-sm"
                to={to}
            >
                <span className="draw-underline">{label}</span>
                <ArrowRightIcon aria-hidden="true" className="nudge-arrow" data-direction="right" size={14} />
            </Link>
        </StaggerReveal.Item>
    );
}

function HomePage() {
    return (
        <StaggerReveal
            as="main"
            className="mx-auto w-full max-w-2xl px-5 pb-12 pt-8 max-sm:[&_a]:scroll-mb-[calc(5rem+env(safe-area-inset-bottom))] sm:pt-12"
            id="main-content"
        >
            <HomeSectionSpy />
            <StaggerReveal.Item className="mb-8 sm:mb-10">
                <HomeScene />
            </StaggerReveal.Item>
            <div>
                <StaggerReveal.Item as="p">
                    <AvailabilityStatus />
                </StaggerReveal.Item>
                <StaggerReveal.Item className="recruiter-links mt-1 mb-4 -mx-1.5 flex flex-wrap items-center text-sm max-[370px]:-mx-1 max-[350px]:text-[13px] sm:-mx-2">
                    <Link className={recruiterLinkClassName} to="/resume">
                        <FileTextIcon aria-hidden="true" size={15} />
                        Resume
                    </Link>
                    <a
                        className={recruiterLinkClassName}
                        href={`mailto:${site.email}`}
                    >
                        <EnvelopeSimpleIcon aria-hidden="true" size={15} />
                        Email
                    </a>
                    <a
                        className={recruiterLinkClassName}
                        href={site.socials.github}
                        rel="noreferrer"
                        target="_blank"
                    >
                        <GithubLogoIcon aria-hidden="true" size={15} />
                        GitHub
                    </a>
                    <a
                        className={recruiterLinkClassName}
                        href={site.socials.linkedin}
                        rel="noreferrer"
                        target="_blank"
                    >
                        <LinkedinLogoIcon aria-hidden="true" size={15} />
                        LinkedIn
                    </a>
                </StaggerReveal.Item>
                <StaggerReveal.Headline
                    as="h1"
                    className="text-base font-normal leading-relaxed text-foreground-strong"
                >
                    {homeIntro}
                </StaggerReveal.Headline>
                <StaggerReveal.Item
                    as="p"
                    className="intro-keywords mt-4 leading-relaxed text-muted"
                >
                    Mostly I like{" "}
                    <IntroKeyword icon={RocketLaunchIcon} index={0} tone="ship">
                        shipping software
                    </IntroKeyword>{" "}
                    and{" "}
                    <IntroKeyword icon={BookOpenTextIcon} index={1} tone="learn">
                        learning things
                    </IntroKeyword>{" "}
                    I don't know yet. I learned{" "}
                    <IntroKeyword icon={HardDrivesIcon} index={2} tone="backend">
                        backend
                    </IntroKeyword>{" "}
                    on demand, with{" "}
                    <SketchMark index={0} kind="underline">
                        deadlines and no roadmap
                    </SketchMark>
                    , and I write{" "}
                    <Link className="text-link" to="/articles">
                        guides
                    </Link>{" "}
                    to find out how much I had wrong.
                </StaggerReveal.Item>
                <StaggerReveal.Item
                    as="p"
                    className="mt-4 leading-relaxed text-muted"
                >
                    Want to{" "}
                    <SketchMark index={1} kind="marker">
                        work together
                    </SketchMark>
                    ?{" "}
                    <a className="text-link whitespace-nowrap" href={`mailto:${site.email}`}>
                        Send an email
                    </a>{" "}
                    or find me on{" "}
                    <a
                        className="text-link"
                        href={site.socials.github}
                        rel="noreferrer"
                        target="_blank"
                    >
                        GitHub
                    </a>{" "}
                    and{" "}
                    <a
                        className="text-link"
                        href={site.socials.linkedin}
                        rel="noreferrer"
                        target="_blank"
                    >
                        LinkedIn
                    </a>
                    .
                </StaggerReveal.Item>
            </div>

            <section aria-labelledby="work-heading" className={sectionClassName}>
                <HomeHeading id="work-heading" title="Work" to="/resume" label="Resume" />
                <ul className={listClassName}>
                    {resumeExperience.map((experience) => (
                        <StaggerReveal.Item as="li" key={experience.company}>
                            <Link className="hover-row" to="/resume">
                                <span className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                                    <span className="min-w-0 text-balance leading-snug text-foreground-strong">
                                        {experience.company}
                                    </span>
                                    <span className="shrink-0 text-[13px] tabular-nums text-muted">
                                        {experience.dates}
                                    </span>
                                </span>
                                <span className="mt-0.5 block text-sm text-muted">
                                    {experience.role}
                                    {experience.note && ` · ${experience.note}`}
                                </span>
                                {experience.outcome && (
                                    <span className="mt-2 block leading-relaxed text-foreground">
                                        {experience.outcome}
                                    </span>
                                )}
                            </Link>
                        </StaggerReveal.Item>
                    ))}
                </ul>
            </section>

            <section
                aria-labelledby="writing-heading"
                className={sectionClassName}
            >
                <HomeHeading
                    id="writing-heading"
                    title="Writing"
                    to="/articles"
                    label={`All ${posts.length} guides`}
                />
                <ul className={listClassName}>
                    {latestPosts.map((post, index) => (
                        <StaggerReveal.Item as="li" key={post.slug}>
                            <GuidePreview slug={post.slug}>
                                <Link
                                    className="hover-row"
                                    params={{ slug: post.slug }}
                                    to="/articles/$slug"
                                >
                                    {index === 0 && (
                                        <span className="mb-1 block text-[13px] tabular-nums text-muted">
                                            <time dateTime={post.publishedAt}>{post.date}</time> &middot; {post.readTime}
                                        </span>
                                    )}
                                    <span className="block text-balance leading-snug text-foreground-strong">
                                        {post.title}
                                        {post.slug === newPostSlug && <NewTag />}
                                    </span>
                                    <span className="mt-1 block leading-relaxed text-muted">
                                        {post.description}
                                    </span>
                                </Link>
                            </GuidePreview>
                        </StaggerReveal.Item>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="stack-heading" className={sectionClassName}>
                <StaggerReveal.Item>
                    <SectionHeading id="stack-heading">Stack</SectionHeading>
                </StaggerReveal.Item>
                <dl className="mt-4 divide-y divide-divider border-y border-divider">
                    {stackGroups.map((group) => (
                        <StaggerReveal.Item
                            className="stack-row grid gap-2.5 py-4 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-center sm:gap-6"
                            key={group.label}
                        >
                            <dt className="text-sm text-muted">{group.label}</dt>
                            <dd className="flex flex-wrap gap-2">
                                {group.items.map((item, index) => (
                                    <span
                                        className="stack-chip"
                                        key={item.name}
                                        style={
                                            {
                                                "--brand": item.color === "currentColor" ? "var(--foreground-strong)" : item.color,
                                                "--chip-index": index,
                                            } as React.CSSProperties
                                        }
                                    >
                                        {item.icon && (
                                            <span
                                                aria-hidden="true"
                                                className="stack-chip__icon"
                                                style={{
                                                    maskImage: `url(${item.icon})`,
                                                    WebkitMaskImage: `url(${item.icon})`,
                                                }}
                                            />
                                        )}
                                        {item.name}
                                    </span>
                                ))}
                            </dd>
                        </StaggerReveal.Item>
                    ))}
                </dl>
            </section>
        </StaggerReveal>
    );
}
