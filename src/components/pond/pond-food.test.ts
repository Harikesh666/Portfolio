import { describe, expect, it } from "vitest";
import { driftFood, scatterFood } from "./pond-food";

describe("koi food", () => {
    it("keeps edge taps within reach, even after the current carries the pellets", () => {
        for (const x of [0, 375]) {
            for (const y of [0, 188]) {
                const food = scatterFood(x, y, 375, 188, 4);
                expect(food).toHaveLength(4);
                for (const pellet of food) {
                    driftFood(pellet, 7, 375, 188);
                    expect(pellet.x).toBeGreaterThanOrEqual(6);
                    expect(pellet.x).toBeLessThanOrEqual(369);
                    expect(pellet.y).toBeGreaterThanOrEqual(6);
                    expect(pellet.y).toBeLessThanOrEqual(182);
                }
            }
        }
    });

    it("settles at the same place at 30 and 120 frames per second", () => {
        const slow = { x: 100, y: 100, vx: 120, vy: -80, age: 0 };
        const fast = { ...slow };
        for (let i = 0; i < 30; i++) driftFood(slow, 1 / 30, 375, 188);
        for (let i = 0; i < 120; i++) driftFood(fast, 1 / 120, 375, 188);
        expect(slow.x).toBeCloseTo(fast.x);
        expect(slow.y).toBeCloseTo(fast.y);
        expect(slow.vx).toBeLessThan(1);
    });
});
