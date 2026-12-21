import { useEffect, useLayoutEffect, useRef } from "react";
import { homeSections, setActiveHomeSection } from "../lib/home-sections";
import { useScrollSpy } from "../lib/use-scroll-spy";
import { readHashlessScroll } from "../lib/use-toc-navigation";

/**
 * Home's one scrollspy. It lives inside the route, so it starts and stops with
 * the page's headings, and reports to the site dock, which outlives the route.
 */
export function HomeSectionSpy() {
    const markerRef = useRef<HTMLSpanElement>(null);
    const mainRef = useRef<HTMLElement>(null);

    // Declared before the scrollspy, whose own layout effect reads the container.
    useLayoutEffect(() => {
        mainRef.current = markerRef.current?.closest("main") ?? null;
    }, []);

    const { activeId } = useScrollSpy(homeSections, mainRef);

    useEffect(() => {
        setActiveHomeSection(activeId);
    }, [activeId]);

    useEffect(() => () => setActiveHomeSection(null), []);

    // Back and Forward go through the dock's section jumps. The router moves
    // the URL but leaves the scroll position to the page.
    useEffect(() => {
        let frame = 0;
        const onPopState = (event: PopStateEvent) => {
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(() => {
                const section = homeSections.find(({ id }) => window.location.hash === `#${id}`);
                if (section) {
                    document.getElementById(section.id)?.scrollIntoView({ block: "start" });
                    return;
                }
                const top = readHashlessScroll(event.state);
                if (top !== undefined) window.scrollTo({ top });
            });
        };
        window.addEventListener("popstate", onPopState);
        return () => {
            window.removeEventListener("popstate", onPopState);
            window.cancelAnimationFrame(frame);
        };
    }, []);

    return <span hidden ref={markerRef} />;
}
