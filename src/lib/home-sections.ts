import { useSyncExternalStore } from "react";
import type { TocItem } from "./content-headings";

/** Home's sections, in page order. The ids are the ones on the page's headings. */
export const homeSections: TocItem[] = [
    { id: "work-heading", title: "Work" },
    { id: "writing-heading", title: "Writing" },
    { id: "stack-heading", title: "Stack" },
];

let activeSectionId: string | null = null;
const listeners = new Set<() => void>();

/** Home reports the section being read; the site dock, outside the route, shows it. */
export function setActiveHomeSection(id: string | null) {
    if (id === activeSectionId) return;
    activeSectionId = id;
    for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function useActiveHomeSection() {
    return useSyncExternalStore(
        subscribe,
        () => activeSectionId,
        () => null,
    );
}
