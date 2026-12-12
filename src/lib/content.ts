import { findPostNeighbors } from "./post-neighbors";

export const seriesIndex = {
    "react-internals": {
        title: "React, from the inside out",
        description:
            "Ten long-form guides for building a durable mental model of React, from rendering fundamentals to Server Components. Not written by me.",
        readingTime: "8 hours",
        updatedAt: "May 2026",
    },
} as const;

export const topicIndex = {
    "execution-model": {
        title: "JavaScript execution and values",
        description:
            "How JavaScript evaluates code, tracks execution, resolves declarations, and converts values.",
    },
    "engines-and-runtimes": {
        title: "Engines and runtimes",
        description:
            "How operating systems schedule work, JavaScript engines execute code, and Node.js brings the pieces together.",
    },
    "scope-and-closures": {
        title: "Scope & closures",
        description:
            "Bindings, lexical scope, closure memory, and the rules that decide where values come from.",
    },
    "functions-and-composition": {
        title: "Functions & composition",
        description:
            "Callbacks, higher-order functions, and reusable ways to transform and combine behavior.",
    },
    "async-and-concurrency": {
        title: "Async & concurrency",
        description:
            "The event loop, scheduling, callbacks, timers, and how one thread coordinates many tasks.",
    },
} as const;

export type SeriesId = keyof typeof seriesIndex;
export type TopicId = keyof typeof topicIndex;

export type PostSummary = {
    slug: string;
    title: string;
    description: string;
    category: string;
    readTime: string;
    date: string;
    publishedAt: string;
    series?: SeriesId;
    topic?: TopicId;
    order?: number;
};

type PostRecord = PostSummary & {
    path: string;
};

const meta = import.meta.glob<Record<string, unknown>>(
    "../content/guides/**/*.mdx",
    { import: "frontmatter", eager: true },
);

function assertString(value: unknown, field: string, filename: string) {
    if (typeof value !== "string" || value.trim() === "") {
        throw new Error(`Invalid ${field} in ${filename}`);
    }

    return value;
}

function assertOrder(value: unknown, filename: string) {
    if (typeof value !== "number" || !Number.isInteger(value)) {
        throw new Error(`Invalid order in ${filename}`);
    }

    return value;
}

function isSeriesId(value: string): value is SeriesId {
    return value in seriesIndex;
}

function isTopicId(value: string): value is TopicId {
    return value in topicIndex;
}

function getSlug(path: string) {
    const filename = path.split("/").at(-1);
    if (!filename?.endsWith(".mdx")) {
        throw new Error(`Invalid content filename: ${path}`);
    }

    return filename.slice(0, -4);
}

function toPost(
    path: string,
    frontmatter: Record<string, unknown>,
): PostRecord {
    const filename = path.split("/").at(-1) ?? path;
    const seriesValue = frontmatter.series;
    const series =
        seriesValue === undefined
            ? undefined
            : assertString(seriesValue, "series", filename);

    if (series !== undefined && !isSeriesId(series)) {
        throw new Error(`Invalid series in ${filename}`);
    }

    const topicValue = frontmatter.topic;
    const topic =
        topicValue === undefined
            ? undefined
            : assertString(topicValue, "topic", filename);

    if (topic !== undefined && !isTopicId(topic)) {
        throw new Error(`Invalid topic in ${filename}`);
    }

    if (series === undefined && topic === undefined) {
        throw new Error(`Invalid topic in ${filename}`);
    }

    if (series !== undefined && topic !== undefined) {
        throw new Error(`Invalid topic in ${filename}`);
    }

    const order =
        frontmatter.order === undefined
            ? undefined
            : assertOrder(frontmatter.order, filename);

    if (order === undefined) {
        throw new Error(`Invalid order in ${filename}`);
    }

    return {
        path,
        slug: getSlug(path),
        title: assertString(frontmatter.title, "title", filename),
        description: assertString(
            frontmatter.description,
            "description",
            filename,
        ),
        category: assertString(frontmatter.category, "category", filename),
        readTime: assertString(frontmatter.readTime, "readTime", filename),
        date: assertString(frontmatter.date, "date", filename),
        publishedAt: assertString(
            frontmatter.publishedAt,
            "publishedAt",
            filename,
        ),
        series,
        topic,
        order,
    };
}

function validateCollectionOrders(records: ReadonlyArray<PostRecord>) {
    const collections = new Map<string, PostRecord[]>();

    for (const post of records) {
        const collection = post.series
            ? `series:${post.series}`
            : `topic:${post.topic}`;

        const collectionPosts = collections.get(collection) ?? [];
        collectionPosts.push(post);
        collections.set(collection, collectionPosts);
    }

    for (const [collection, collectionPosts] of collections) {
        const orders = collectionPosts
            .map((post) => post.order)
            .sort((first, second) => (first ?? 0) - (second ?? 0));

        if (orders.some((order, index) => order !== index + 1)) {
            throw new Error(`Invalid order in ${collection}`);
        }
    }
}

const postRecords = Object.entries(meta)
    .map(([path, frontmatter]) => toPost(path, frontmatter))
    .sort((first, second) => {
        if (first.series && second.series) {
            if (first.series === second.series) {
                return (first.order ?? 0) - (second.order ?? 0);
            }

            return String(first.series).localeCompare(String(second.series));
        }

        if (!first.series && !second.series) {
            const firstTopicOrder = Object.keys(topicIndex).indexOf(
                first.topic ?? "",
            );
            const secondTopicOrder = Object.keys(topicIndex).indexOf(
                second.topic ?? "",
            );

            if (firstTopicOrder === secondTopicOrder) {
                return (first.order ?? 0) - (second.order ?? 0);
            }

            return firstTopicOrder - secondTopicOrder;
        }

        return first.series ? -1 : 1;
    });

validateCollectionOrders(postRecords);

export const posts = postRecords.map((record) => {
    const { path: _path, ...summary } = record;
    return summary;
});

/**
 * Guides I wrote myself, newest first. The `react-internals` series is
 * excluded because it is not my writing, so it must never stand in for my own
 * work on the home page.
 */
export const authoredPosts = posts
    .filter((post) => !post.series)
    .slice()
    .sort((first, second) =>
        second.publishedAt.localeCompare(first.publishedAt),
    );

/** Days a guide stays "New" after it is published, counted when the site is built. */
const newGuideDays = 120;
const builtAt = typeof __BUILD_TIME__ === "number" ? __BUILD_TIME__ : Date.now();

/**
 * The newest guide I wrote, while it is still new: it gets a circled "New"
 * on Home and on Articles. Decided at build time, so the prerendered page
 * and the browser always agree.
 */
export const newPostSlug = (() => {
    const newest = authoredPosts[0];
    if (!newest) return undefined;
    const ageInDays = (builtAt - Date.parse(newest.publishedAt)) / 86_400_000;
    return ageInDays >= 0 && ageInDays <= newGuideDays ? newest.slug : undefined;
})();

export const featuredPosts = posts
    .filter((post) => post.series === "react-internals")
    .slice(0, 2);

export function getPostNeighbors(post: PostSummary) {
    return findPostNeighbors(posts, post);
}

export function getPostRecord(slug: string) {
    return postRecords.find((post) => post.slug === slug);
}
