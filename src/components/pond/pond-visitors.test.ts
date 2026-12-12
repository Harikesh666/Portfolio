import { describe, expect, it } from "vitest";
import { leafImpact, visitorAt } from "./pond-visitors";

describe("pond visitors", () => {
    it("leaves quiet gaps and keeps the dragonfly out of moonlight", () => {
        expect(visitorAt(0, 0)).toBeUndefined();
        expect(visitorAt(9, 1)?.kind).toBe("leaf");
        expect(visitorAt(19, 0)).toBeUndefined();
        expect(visitorAt(46, 0)?.kind).toBe("dragonfly");
        expect(visitorAt(46, 1)).toBeUndefined();
        expect(visitorAt(79, 0)?.kind).toBe("leaf");
    });

    it("emits one ripple per landing, including a frame that ends exactly at touchdown", () => {
        expect(leafImpact(9.98, 10)).toEqual({ x: 0.46, y: 0.46 });
        expect(leafImpact(10, 10.02)).toBeUndefined();
        expect(leafImpact(43.99, 44.01)).toBeUndefined();
        expect(leafImpact(77.99, 78.01)?.x).toBeGreaterThan(0.3);
    });
});
