/** Mumbai is UTC+5:30 all year. India has no daylight saving time. */
export const mumbaiOffsetMinutes = 330;

/** How Mumbai's clock compares with the visitor's, given the visitor's own offset east of UTC. */
export function describeTimeDifference(visitorOffsetMinutes: number) {
    const difference = mumbaiOffsetMinutes - visitorOffsetMinutes;
    if (difference === 0) return "Same time as you";

    const total = Math.abs(difference);
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    const length = [hours > 0 && `${hours}h`, minutes > 0 && `${minutes}m`]
        .filter(Boolean)
        .join(" ");
    return `${length} ${difference > 0 ? "ahead of" : "behind"} you`;
}
