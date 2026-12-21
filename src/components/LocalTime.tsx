import { useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clockDigitFrom, clockDigitTo, clockDigitTween, clockDigitUp } from "../lib/motion";
import { describeTimeDifference, mumbaiOffsetMinutes } from "../lib/time-difference";
import { HoverPeek } from "./HoverPeek";

const secondMs = 1000;
const minuteMs = 60 * secondMs;
const mumbaiTime = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
});

/** Notifies at every boundary of `unitMs`, on the second or the minute itself. */
function subscribeToTicks(unitMs: number, onTick: () => void) {
    let interval: number | undefined;
    const timeout = window.setTimeout(
        () => {
            onTick();
            interval = window.setInterval(onTick, unitMs);
        },
        unitMs - (Date.now() % unitMs),
    );

    return () => {
        window.clearTimeout(timeout);
        window.clearInterval(interval);
    };
}

const subscribeToMinutes = (onTick: () => void) => subscribeToTicks(minuteMs, onTick);
const subscribeToSeconds = (onTick: () => void) => subscribeToTicks(secondMs, onTick);
const subscribeToNothing = () => () => {};

// Same number for every call within a tick, as useSyncExternalStore needs.
const getMinute = () => Math.floor(Date.now() / minuteMs) * minuteMs;
const getSecond = () => Math.floor(Date.now() / secondMs) * secondMs;

/** Prerendered HTML has no time, so hydration always matches. */
function getServerSnapshot() {
    return null;
}

const hourMarks = Array.from({ length: 12 }, (_, index) => index);

/** The dock face's disc as a clock. The second hand springs from tick to tick. */
function ClockFace({
    hours,
    minutes,
    seconds,
}: Readonly<{ hours: number; minutes: number; seconds: number }>) {
    return (
        <svg className="clock-face" viewBox="0 0 44 44">
            <circle className="clock-face__disc" cx="22" cy="22" r="21" />
            {hourMarks.map((mark) => (
                <path
                    d={mark % 3 === 0 ? "M22 3.5V7" : "M22 3.5V5.5"}
                    key={mark}
                    opacity="0.6"
                    strokeWidth={mark % 3 === 0 ? 1.4 : 0.8}
                    transform={`rotate(${mark * 30} 22 22)`}
                />
            ))}
            <path
                d="M22 22V12"
                strokeWidth="2"
                transform={`rotate(${(hours % 12) * 30 + minutes / 2} 22 22)`}
            />
            <path
                d="M22 22V7.5"
                strokeWidth="1.4"
                transform={`rotate(${minutes * 6 + seconds / 10} 22 22)`}
            />
            {/* A new hand each minute, so it never spins back from 59 to 0. */}
            <path
                className="clock-face__second"
                d="M22 25.5V6"
                key={minutes}
                strokeWidth="0.8"
                style={{ transform: `rotate(${seconds * 6}deg)` }}
            />
        </svg>
    );
}

/** One character of the time. When it changes, the new one rolls in from below. */
function RollingDigit({ digit }: Readonly<{ digit: string }>) {
    const shouldReduceMotion = useReducedMotion();
    if (shouldReduceMotion) return <span>{digit}</span>;

    return (
        <span className="inline-grid overflow-hidden">
            <AnimatePresence initial={false}>
                <motion.span
                    animate={clockDigitTo}
                    className="[grid-area:1/1]"
                    exit={clockDigitUp}
                    initial={clockDigitFrom}
                    key={digit}
                    transition={clockDigitTween}
                >
                    {digit}
                </motion.span>
            </AnimatePresence>
        </span>
    );
}

/** Mumbai's clock, live while the card is open, and how far it is from the visitor's. */
function ClockCard({ isOpen }: Readonly<{ isOpen: boolean }>) {
    const now = useSyncExternalStore(
        isOpen ? subscribeToSeconds : subscribeToNothing,
        getSecond,
        getServerSnapshot,
    );
    if (now === null) return null;

    // Shifted by Mumbai's offset, the UTC fields read as Mumbai's clock.
    const mumbai = new Date(now + mumbaiOffsetMinutes * minuteMs);
    const hours = mumbai.getUTCHours();
    const minutes = mumbai.getUTCMinutes();
    const seconds = mumbai.getUTCSeconds();
    const time = [hours % 12 || 12, ...[minutes, seconds].map((part) => String(part).padStart(2, "0"))].join(":");

    return (
        <span className="block w-52">
            <span className="flex items-center gap-3">
                <ClockFace hours={hours} minutes={minutes} seconds={seconds} />
                <span>
                    <span className="block text-xs leading-4 text-muted">Mumbai · IST</span>
                    <span className="flex items-baseline text-xl leading-6 font-semibold text-foreground-strong tabular-nums">
                        {/* Counted from the end, so 9:59 turning 10:00 keeps each digit's place. */}
                        {[...time].map((digit, index) => (
                            <RollingDigit digit={digit} key={time.length - index} />
                        ))}
                        <span className="ml-1 text-xs font-medium text-muted">{hours < 12 ? "am" : "pm"}</span>
                    </span>
                </span>
            </span>
            <span className="mt-2.5 flex justify-between border-t border-divider pt-2 text-xs text-muted">
                <span>{describeTimeDifference(-new Date(now).getTimezoneOffset())}</span>
                <span className="tabular-nums">UTC+5:30</span>
            </span>
        </span>
    );
}

/**
 * Harikesh's local time in Mumbai. It renders only after hydration. Every
 * caller places it last on its line, so nothing after it shifts when the time
 * appears, and no fixed-width slot is needed to hold the space. Hovering it
 * opens a live clock with the difference from the visitor's own; screen readers get the same
 * difference as text, because the card is hidden from them.
 */
export function LocalTime({ compact = false }: { compact?: boolean }) {
    const now = useSyncExternalStore(subscribeToMinutes, getMinute, getServerSnapshot);

    return (
        <HoverPeek
            className="local-time inline-flex items-baseline gap-1"
            peek={(isOpen) => <ClockCard isOpen={isOpen} />}
        >
            <span className={compact ? "max-[390px]:sr-only" : undefined}>Mumbai</span>
            <span className="tabular-nums">
                {now === null ? null : (
                    <>
                        <span className="sr-only">, local time </span>
                        {mumbaiTime.format(now).toLowerCase()} IST
                        <span className="sr-only">
                            , {describeTimeDifference(-new Date(now).getTimezoneOffset()).toLowerCase()}
                        </span>
                    </>
                )}
            </span>
        </HoverPeek>
    );
}
