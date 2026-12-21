import { describe, expect, it } from "vitest";
import { describeTimeDifference } from "./time-difference";

describe("describeTimeDifference", () => {
    it.each([
        ["India", 330, "Same time as you"],
        ["London in winter", 0, "5h 30m ahead of you"],
        ["New York in winter", -300, "10h 30m ahead of you"],
        ["Karachi", 300, "30m ahead of you"],
        ["Singapore", 480, "2h 30m behind you"],
        ["Kathmandu", 345, "15m behind you"],
        ["Chatham Islands in winter", 765, "7h 15m behind you"],
        ["St. John's in winter", -210, "9h ahead of you"],
    ])("compares Mumbai with %s", (_place, offset, expected) => {
        expect(describeTimeDifference(offset)).toBe(expected);
    });
});
