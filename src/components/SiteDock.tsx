import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { Link, useLocation, useRouter } from "@tanstack/react-router";
import { CheckIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { openCommandPaletteEvent } from "../lib/command-palette";
import { homeSections, useActiveHomeSection } from "../lib/home-sections";
import {
    siteDockLeftVariants,
    siteDockMenuExitTween,
    siteDockMenuFrom,
    siteDockMenuTo,
    siteDockRightVariants,
    siteDockRowDelayInitial,
    siteDockRowDelayStep,
    siteDockRowFrom,
    siteDockRowTo,
    siteDockRowTween,
    siteDockSurfaceSpring,
} from "../lib/motion";
import { rememberHashlessScroll } from "../lib/use-toc-navigation";
import { useDockTuck } from "../lib/use-dock-tuck";
import { DockFace } from "./DockFace";

const dockLinks = [
    { to: "/", label: "Home" },
    { to: "/articles", label: "Articles" },
    { to: "/about", label: "About" },
    { to: "/resume", label: "Resume" },
    { to: "/contact", label: "Contact" },
] as const;

const articlePathPattern = /^\/articles\/[^/]+\/?$/;
// 44px rows for thumbs, compact from sm where a pointer is precise.
const rowClassName =
    "header-link site-dock__row flex h-11 w-full items-center justify-between gap-3 rounded-xl px-3 text-sm font-medium sm:h-9";

/**
 * Every label shares one grid cell, so a new name never moves its neighbours. Labels before the current one wait above it and
 * later ones below, so the name rolls the way the reader is scrolling.
 */
function RollingLabel({ index, labels }: Readonly<{ index: number; labels: readonly string[] }>) {
    return (
        <span className="site-dock__label">
            {labels.map((label, position) => (
                <span
                    aria-hidden={position === index ? undefined : true}
                    data-place={position < index ? "before" : position > index ? "after" : undefined}
                    key={label}
                >
                    {label}
                </span>
            ))}
        </span>
    );
}

/**
 * The site's floating navigation: a pill at the bottom with a face that looks
 * around. It names where the reader is and widens into a menu of Home's sections and the site's pages. Phones have no header links, so there it
 * shows from the top of the page and steps aside with the article TOC pill's
 * rules. From sm the header has the links, so it arrives once the header has
 * scrolled away and stays until the footer. Articles have no dock, because
 * their table of contents does this job.
 */
export function SiteDock() {
    const pathname = useLocation({ select: (location) => location.pathname });
    const router = useRouter();
    const isArticle = articlePathPattern.test(pathname);
    const isHome = pathname === "/";
    const shouldReduceMotion = useReducedMotion();
    const menuId = useId();
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    const activeSectionId = useActiveHomeSection();
    // The menu belongs to the page it was opened on, so it closes on navigation.
    const [openPathname, setOpenPathname] = useState<string | null>(null);
    const [isFocused, setIsFocused] = useState(false);
    // Someone on the keyboard wants the menu, not its entrance.
    const [isByKeyboard, setIsByKeyboard] = useState(false);
    const isInstant = shouldReduceMotion || isByKeyboard;
    const surfaceTransition = isInstant ? { duration: 0 } : siteDockSurfaceSpring;
    const isOpen = openPathname === pathname;
    const { isFooterInView, isNearTop, isReadingDown } = useDockTuck(!isArticle);
    // Phones and wider screens differ, so styles.css picks which one applies.
    const isTuckedOnPhones = !isOpen && (isFooterInView || (isReadingDown && !isFocused));
    const isTuckedFromSm = !isOpen && (isFooterInView || (isNearTop && !isFocused));

    const pageLabel =
        dockLinks.find((link) => link.to === pathname.replace(/(.)\/+$/, "$1"))?.label ?? "Menu";
    const places = isHome
        ? [pageLabel, ...homeSections.map((section) => section.title)]
        : [pageLabel];
    // "Close" waits last, so it rolls up into place as the menu opens.
    const labels = [...places, "Close"];
    const placeIndex = isHome
        ? homeSections.findIndex((section) => section.id === activeSectionId) + 1
        : 0;

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setIsByKeyboard(true);
            setOpenPathname(null);
            menuButtonRef.current?.focus();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [isOpen]);

    if (isArticle) return null;

    function closeMenu() {
        setOpenPathname(null);
        // The chosen row unmounts, so focus goes back to the pill, not to the body.
        menuButtonRef.current?.focus({ preventScroll: true });
    }

    async function goToSection(event: MouseEvent, id: string) {
        // New tab, new window and the like stay the browser's.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        closeMenu();
        rememberHashlessScroll();
        await router.navigate({
            hash: id,
            hashScrollIntoView: false,
            replace: window.location.hash === `#${id}`,
            resetScroll: false,
        });
        // Smooth or instant is the page's own scroll-behavior, reduced motion included.
        document.getElementById(id)?.scrollIntoView({ block: "start" });
    }

    const rowMotion = (index: number) =>
        isInstant
            ? { initial: false as const }
            : {
                  animate: siteDockRowTo,
                  initial: siteDockRowFrom,
                  transition: { ...siteDockRowTween, delay: siteDockRowDelayInitial + index * siteDockRowDelayStep },
              };
    const sectionCount = isHome ? homeSections.length : 0;

    return (
        <>
            {/* A tap outside the open menu only closes it, and never also
                opens whatever link sits underneath. */}
            {isOpen && (
                <div
                    aria-hidden="true"
                    className="fixed inset-0 z-40"
                    onClick={() => setOpenPathname(null)}
                />
            )}
            <div aria-hidden="true" className="site-dock-scrim" data-open={isOpen ? "" : undefined} />
            <div
                className="site-dock pointer-events-none fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 z-40 w-[280px] -translate-x-1/2"
                data-tucked-phone={isTuckedOnPhones ? "" : undefined}
                data-tucked-wide={isTuckedFromSm ? "" : undefined}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        setIsFocused(false);
                        setOpenPathname(null);
                    }
                }}
                // Only keyboard focus holds the dock in place; a tap leaves focus behind too.
                onFocus={(event) => setIsFocused(event.target.matches(":focus-visible"))}
            >
                <AnimatePresence>
                    {isOpen && (
                        <motion.nav
                            animate={siteDockMenuTo}
                            aria-label="Site"
                            className="pointer-events-auto absolute inset-x-0 bottom-full mb-2 origin-bottom overflow-hidden rounded-[1.25rem] border border-(--toc-border) bg-(--toc-surface) shadow-lg [corner-shape:squircle]"
                            exit={{
                                ...siteDockMenuFrom,
                                transition: isInstant ? { duration: 0 } : siteDockMenuExitTween,
                            }}
                            id={menuId}
                            initial={isInstant ? false : siteDockMenuFrom}
                            transition={surfaceTransition}
                        >
                            <div className="max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {isHome && (
                                <ul
                                    aria-label="On this page"
                                    className="mb-1.5 flex flex-col border-b border-divider pb-1.5"
                                >
                                    {homeSections.map((section, index) => {
                                        const isActive = section.id === activeSectionId;
                                        return (
                                            <motion.li key={section.id} {...rowMotion(index)}>
                                                <a
                                                    aria-current={isActive ? "location" : undefined}
                                                    className={rowClassName}
                                                    data-status={isActive ? "active" : undefined}
                                                    href={`#${section.id}`}
                                                    onClick={(event) => void goToSection(event, section.id)}
                                                >
                                                    {section.title}
                                                    {isActive && <CheckIcon aria-hidden="true" size={14} />}
                                                </a>
                                            </motion.li>
                                        );
                                    })}
                                </ul>
                            )}
                            <ul className="flex flex-col">
                                {dockLinks.map((link, index) => (
                                    <motion.li key={link.to} {...rowMotion(sectionCount + index)}>
                                        <Link
                                            activeOptions={{ exact: true }}
                                            className={rowClassName}
                                            onClick={() => {
                                                closeMenu();
                                                // Already here, so the link means "back to the top".
                                                if (link.to === pathname) window.scrollTo({ top: 0 });
                                            }}
                                            to={link.to}
                                        >
                                            {link.label}
                                        </Link>
                                    </motion.li>
                                ))}
                            </ul>
                            </div>
                        </motion.nav>
                    )}
                </AnimatePresence>
                {/* Two halves of one surface, each clipped at the middle. They slide
                    apart to open, and the controls ride on them, so nothing resizes. */}
                <motion.div
                    animate={isOpen ? "open" : "closed"}
                    className="relative h-11 text-(--toc-major)"
                    initial={false}
                >
                    <span aria-hidden="true" className="site-dock__half" data-side="left">
                        <motion.span transition={surfaceTransition} variants={siteDockLeftVariants} />
                    </span>
                    <span aria-hidden="true" className="site-dock__half" data-side="right">
                        <motion.span transition={surfaceTransition} variants={siteDockRightVariants} />
                    </span>
                    <motion.div
                        className="pointer-events-auto absolute inset-y-0 left-0"
                        transition={surfaceTransition}
                        variants={siteDockLeftVariants}
                    >
                        <button
                            aria-controls={isOpen ? menuId : undefined}
                            aria-expanded={isOpen}
                            aria-label={isOpen ? "Close site menu" : `${places[placeIndex]}, site menu`}
                            // Open, the button also covers the gap the halves leave between the controls.
                            className={`site-dock__button flex h-full items-center gap-2.5 rounded-l-[1.25rem] pl-2 text-sm font-medium ${isOpen ? "w-[235px]" : "w-[123px]"}`}
                            onClick={(event) => {
                                // A click from Enter or Space reports no pointer presses.
                                setIsByKeyboard(event.detail === 0);
                                setOpenPathname(isOpen ? null : pathname);
                            }}
                            ref={menuButtonRef}
                            type="button"
                        >
                            <DockFace isAwake={!(isTuckedOnPhones && isTuckedFromSm)} />
                            <RollingLabel
                                index={isOpen ? labels.length - 1 : placeIndex}
                                key={pathname}
                                labels={labels}
                            />
                        </button>
                    </motion.div>
                    <motion.div
                        className="pointer-events-auto absolute inset-y-0 right-0 flex items-center"
                        transition={surfaceTransition}
                        variants={siteDockRightVariants}
                    >
                        <span aria-hidden="true" className="h-5 w-px bg-(--toc-border)" />
                        <button
                            aria-label="Search the site"
                            className="site-dock__button inline-flex h-full w-11 items-center justify-center rounded-r-[1.25rem]"
                            onClick={() => {
                                setOpenPathname(null);
                                window.dispatchEvent(new Event(openCommandPaletteEvent));
                            }}
                            title="Search (press /)"
                            type="button"
                        >
                            <MagnifyingGlassIcon aria-hidden="true" size={16} />
                        </button>
                    </motion.div>
                </motion.div>
            </div>
        </>
    );
}
