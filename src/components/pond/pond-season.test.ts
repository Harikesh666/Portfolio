import { describe, expect, it } from "vitest";
import { daylightAt, openSkyAt } from "./pond-daylight";
import { seasonAt, seasonalGain } from "./pond-season";
import { rainImpact, visitorAt } from "./pond-visitors";

describe("Mumbai garden seasons", () => {
    it.each([
        ["2026-02-28", "winter", "summer"],
        ["2026-05-31", "summer", "monsoon"],
        ["2026-09-30", "monsoon", "post-monsoon"],
        ["2026-11-30", "post-monsoon", "winter"],
    ])("changes at Mumbai midnight after %s", (date, before, after) => {
        expect(seasonAt(new Date(date + "T18:29:59Z")).name).toBe(before);
        expect(seasonAt(new Date(date + "T18:30:00Z")).name).toBe(after);
    });

    const noon = new Date("2026-07-12T06:30:00Z");
    const monsoon = seasonAt(noon);
    const summer = seasonAt(noon, "summer");

    it("ignores unknown previews and keeps the clocks on the same light curve", () => {
        expect(seasonAt(noon, "unexpected")).toEqual(monsoon);
        expect(seasonAt(noon, "constructor")).toEqual(monsoon);
        for (const dark of [false, true]) {
            const wet = daylightAt(12, dark, monsoon);
            const warm = daylightAt(12, dark, summer);
            expect(wet.lightStrength).toBeLessThan(warm.lightStrength);
            expect(wet.shallow[0]).toBeLessThan(warm.shallow[0]);
            expect(openSkyAt(12, dark, monsoon).zenith[0]).toBeLessThan(openSkyAt(12, dark, summer).zenith[0]);
            expect(daylightAt(23, dark, summer)).toEqual(daylightAt(23, dark, monsoon));
            expect(openSkyAt(23, dark, summer)).toEqual(openSkyAt(23, dark, monsoon));
        }
        expect(seasonalGain(monsoon.ambient, 1)).toBe(1);
    });

    it.each(["winter", "summer", "monsoon", "post-monsoon"])("shows night visitors in %s", (name) => {
        const season = seasonAt(noon, name);
        expect(visitorAt(3, daylightAt(23, false, season).night)?.kind).toBe("firefly");
        expect(visitorAt(3, daylightAt(12, true, season).night)?.kind).toBe("dragonfly");
    });

    it("lands each drop once, inside the pond and clear of the leaf, at different frame rates", () => {
        function drops(fps: number) {
            const points = [];
            for (let frame = 1; frame <= 80 * fps; frame++) {
                const t = frame / fps;
                const drop = rainImpact((frame - 1) / fps, t);
                if (!drop) continue;
                expect(visitorAt(t, 0)?.kind).not.toBe("leaf");
                expect(drop.x).toBeGreaterThan(0);
                expect(drop.x).toBeLessThan(1);
                expect(drop.y).toBeGreaterThan(0);
                expect(drop.y).toBeLessThan(1);
                points.push(drop);
            }
            return points;
        }
        const slow = drops(20);
        expect(slow).toHaveLength(39);
        expect(drops(120)).toEqual(slow);
    });
});
