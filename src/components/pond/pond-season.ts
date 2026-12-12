/** Art direction by Mumbai month, not a live weather reading. Kept self-contained
 * so the pre-paint script and the lazy scenes can use the same palette. */
export function seasonAt(now: Date, preview: string | null = null) {
    const month = new Date(now.getTime() + 330 * 60_000).getUTCMonth() + 1;
    const calendar = month <= 2 || month === 12 ? "winter"
        : month <= 5 ? "summer"
        : month <= 9 ? "monsoon"
        : "post-monsoon";
    const name = preview === "summer" || preview === "monsoon" || preview === "post-monsoon" || preview === "winter"
        ? preview : calendar;

    // Daylight tint, direct sunlight and ambient brightness. Leave moonlight alone.
    const palettes = {
        summer: { tint: [1.12, 1.04, 0.94], sun: 1.12, ambient: 1 },
        monsoon: { tint: [0.79, 0.93, 0.95], sun: 0.65, ambient: 0.87 },
        "post-monsoon": { tint: [1, 1, 1], sun: 1, ambient: 1 },
        winter: { tint: [0.96, 0.98, 1.05], sun: 0.86, ambient: 0.96 },
    } as const;
    return { name, ...palettes[name] };
}

export type Season = ReturnType<typeof seasonAt>;

export function readSeason() {
    return seasonAt(new Date(), new URLSearchParams(window.location.search).get("pond-season"));
}

/** Ease back to the unmodified night palette as daylight disappears. */
export function seasonalGain(gain: number, night: number) {
    return gain + (1 - gain) * night;
}
