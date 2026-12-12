import { describe, expect, it } from "vitest";
import { leafImpact, visitorAt } from "./pond-visitors";

describe("pond visitors", () => {
    it("starts a daylight or moonlight flight before the leaf, with quiet gaps", () => {
        expect(visitorAt(0, 0)).toBeUndefined();
        expect(visitorAt(1, 0)?.kind).toBe("dragonfly");
        expect(visitorAt(1, 1)?.kind).toBe("firefly");
        expect(visitorAt(10.5, 0)).toBeUndefined();
        expect(visitorAt(13, 1)?.kind).toBe("leaf");
        expect(visitorAt(23, 1)).toBeUndefined();
        expect(visitorAt(31, 0)?.kind).toBe("dragonfly");
    });

    it("emits one ripple per landing, including a frame that ends exactly at touchdown", () => {
        expect(leafImpact(13.98, 14)).toEqual({ x: 0.46, y: 0.46 });
        expect(leafImpact(14, 14.02)).toBeUndefined();
        expect(leafImpact(2.49, 2.51)).toBeUndefined();
        expect(leafImpact(43.99, 44.01)?.x).toBeGreaterThan(0.3);
    });
});
