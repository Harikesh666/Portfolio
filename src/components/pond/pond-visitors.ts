import { drawFireflies } from "./fireflies";
import type { Decor } from "./pond-decor";
import type { Season } from "./pond-season";

// The first flight starts as the pond settles. Leave a gap before the leaf.
const cycleSeconds = 30;
const firstFlight = 0.5;
const firstLeaf = 12;
const landing = 2;
const duration = 10;

export function visitorAt(seconds: number, night: number) {
    const index = Math.floor(seconds / cycleSeconds);
    const phase = seconds - index * cycleSeconds;
    const leaf = phase >= firstLeaf;
    const age = phase - (leaf ? firstLeaf : firstFlight);
    if (age < 0 || age >= duration) return;
    const kind = leaf ? "leaf" : night < 0.5 ? "dragonfly" : "firefly";
    return { kind, age, index } as const;
}

// A brief shower under the flying insects clears before the leaf. Tick steps are capped
// at 50 ms, so even the closest drops land on separate simulation steps.
const shower = [2, 2.48, 2.81, 3.05, 3.22, 3.34, 3.57, 3.71, 3.97, 4.17, 4.55, 5.08, 5.82];

export function rainImpact(before: number, after: number) {
    const cycle = Math.floor(after / cycleSeconds);
    const start = cycle * cycleSeconds;
    if (after - start < shower[0] || before - start >= shower[shower.length - 1]) return;
    const drop = shower.findIndex((time) => before < start + time && after >= start + time);
    if (drop < 0) return;
    const seed = cycle * shower.length + drop + 1;
    return { x: 0.08 + (seed * 0.618 % 1) * 0.84, y: 0.12 + (seed * 0.414 % 1) * 0.76 };
}

/** The landing and the ripple use the same point, even after a resize. */
function landingX(index: number) {
    return 0.46 + 0.13 * Math.sin(index * 2.4);
}

export function leafImpact(before: number, after: number) {
    const visit = visitorAt(after, 0);
    if (visit?.kind !== "leaf" || visit.age < landing || before >= firstLeaf + visit.index * cycleSeconds + landing) return;
    return { x: landingX(visit.index), y: 0.46 };
}

function drawLeaf(ctx: CanvasRenderingContext2D, age: number, index: number, width: number, height: number) {
    const fall = Math.min(1, age / landing);
    const drift = Math.max(0, age - landing);
    const sway = Math.sin(fall * Math.PI * 2);
    const x = landingX(index) * width + height * (0.13 * sway + 0.018 * drift);
    const y = height * (-0.1 + 0.56 * fall + 0.017 * drift);
    ctx.globalAlpha = Math.min(1, duration - age);
    ctx.translate(x, y);
    ctx.rotate(-0.6 + sway * 0.8 + drift * 0.12);
    const size = height * 0.058;
    ctx.scale(size, size * (1 - 0.74 * sway * sway));
    ctx.fillStyle = "#cc752e";
    ctx.beginPath();
    ctx.moveTo(-0.84, 0);
    ctx.bezierCurveTo(-0.52, -0.64, 0.18, -0.55, 1, -0.1);
    ctx.bezierCurveTo(0.4, 0.34, -0.24, 0.68, -0.84, 0);
    ctx.fill();
    ctx.fillStyle = "#efb550";
    ctx.beginPath();
    ctx.moveTo(-0.84, 0);
    ctx.bezierCurveTo(-0.52, -0.64, 0.18, -0.55, 1, -0.1);
    ctx.quadraticCurveTo(0, -0.18, -0.84, 0);
    ctx.fill();
    ctx.strokeStyle = "#805130";
    ctx.lineWidth = 0.065;
    ctx.beginPath();
    ctx.moveTo(-1.16, 0.08);
    ctx.quadraticCurveTo(-0.42, -0.1, 0.72, -0.1);
    ctx.stroke();
}

/** Narrow forewings and broad hindwings, with a dark patch near each leading edge. */
function wing(ctx: CanvasRenderingContext2D, hind: boolean, beat: number) {
    ctx.save();
    ctx.translate(0, hind ? 0.8 : -1.1);
    ctx.rotate((hind ? 0.26 : -0.24) + beat * 0.12);
    ctx.scale((hind ? 0.92 : 1) * (1 - 0.48 * beat * beat), hind ? 1.18 : 0.9);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(5, -1.3, 17, -2.8, 21, -1.1);
    ctx.bezierCurveTo(22.8, 0.1, 18.8, 2, 14, 2.1);
    if (hind) ctx.bezierCurveTo(8, 2.3, 3, 4.4, 0, 0);
    else ctx.bezierCurveTo(9, 2, 5, 0.2, 0, 0);
    ctx.closePath();
    ctx.fillStyle = "rgba(213,244,239,0.33)";
    ctx.strokeStyle = "rgba(20,46,43,0.8)";
    ctx.lineWidth = 0.48;
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    ctx.strokeStyle = "rgba(32,58,58,0.6)";
    ctx.lineWidth = 0.32;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -0.8, 21, -0.4);
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(10, 1.4, 18, 0.7);
    for (let i = 4; i < 21; i += 2) {
        ctx.moveTo(i, -2);
        ctx.lineTo(i + 0.6, -0.4);
        ctx.lineTo(i - 0.6, 3);
    }
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,234,0.65)";
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(20, -2.5);
    ctx.lineTo(13, -0.8);
    ctx.fill();
    ctx.fillStyle = "#583a24";
    ctx.fillRect(16.6, -2.1, 2.1, 0.95);
    ctx.restore();
}

function drawDragonfly(ctx: CanvasRenderingContext2D, age: number, pad: Decor["pads"][number], width: number) {
    // Follow the moving pad while perched. Flight eases to rest at both ends.
    const approach = Math.max(0, 1 - age / 2.6) ** 2;
    const departure = Math.max(0, 1 - (duration - age) / 1.8) ** 2;
    const flight = approach + departure;
    const x = pad.x + (width + 30 - pad.x) * approach - (pad.x + 30) * departure;
    const y = pad.y + Math.sin(Math.PI * flight) * pad.radius * 2.2;
    ctx.translate(x, y);
    const size = Math.max(1, pad.radius / 22);
    ctx.scale(size, size);
    const lift = Math.min(1, flight * 18);
    const heading = -1.03 - lift * (0.54 + 0.42 * Math.sin(flight * Math.PI * 2));
    // The shadow closes up as the legs meet the pad.
    ctx.save();
    ctx.translate(1 + lift * 3, 1.7 + lift * 7);
    ctx.rotate(heading);
    ctx.fillStyle = "rgba(7,25,19,0.26)";
    ctx.beginPath();
    ctx.ellipse(0, 5, 1.6, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.rotate(heading);
    ctx.lineCap = "round";
    ctx.strokeStyle = "#192623";
    ctx.lineWidth = 0.6;
    const flutter = Math.exp(-(((age - 5.6) / 0.2) ** 2)) * 0.52;
    for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        for (let leg = -1; leg <= 1; leg++) {
            ctx.beginPath();
            ctx.moveTo(0, leg);
            ctx.lineTo(3, leg * 2);
            ctx.lineTo(4, leg * 4 - 1.5);
            ctx.stroke();
        }
        const beat = lift + flutter;
        wing(ctx, true, beat * Math.sin(age * 78 + 1.1));
        wing(ctx, false, beat * Math.sin(age * 78));
        ctx.restore();
    }
    // A narrow segmented abdomen with a dark tip and a sunlit turquoise ridge.
    for (let i = 0; i < 9; i++) {
        const radius = 1.18 - i * 0.065;
        const offset = 2 + i * 1.86;
        ctx.fillStyle = "#102932";
        ctx.fillRect(-radius, offset, radius * 2, 2);
        ctx.fillStyle = i === 8 ? "#224650" : "#5ad5dd";
        ctx.fillRect(-radius * 0.85, offset, radius, 1.38);
    }
    ctx.fillStyle = "#0e3038";
    ctx.beginPath();
    ctx.ellipse(0, -0.8, 2.15, 3.9, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const side of [-1, 1]) {
        ctx.fillStyle = "#4fd2cc";
        ctx.fillRect(side * 1.25 - 0.4, -2.4, 0.8, 3.2);
        ctx.fillStyle = "#09272b";
        ctx.beginPath();
        ctx.arc(side * 1.27, -5, 1.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#93d7ac";
        ctx.beginPath();
        ctx.arc(side * 1.27 - 0.4, -5.6, 0.65, 0, Math.PI * 2);
        ctx.fill();
    }
}

export function drawVisitor(
    ctx: CanvasRenderingContext2D, seconds: number, night: number, decor: Decor, width: number, height: number,
    season: Season,
) {
    const visit = visitorAt(seconds, night);
    if (!visit) return;
    ctx.save();
    if (visit.kind === "leaf") drawLeaf(ctx, visit.age, visit.index, width, height);
    else if (visit.kind === "firefly") drawFireflies(ctx, visit.age, duration, width, height, season, "water");
    else drawDragonfly(ctx, visit.age, decor.pads[0], width);
    ctx.restore();
}
