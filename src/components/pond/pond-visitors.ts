import type { Decor } from "./pond-decor";
import type { Season } from "./pond-season";

/** Seconds of visible playback before the first visit, then between visits. */
const firstVisit = 8;
const interval = 34;
/** A leaf falls, touches down and drifts. The dragonfly rests between flights. */
const landing = 2;
const duration = 10;

export function visitorAt(seconds: number, night: number, season?: Season) {
    if (seconds < firstVisit) return;
    const elapsed = seconds - firstVisit;
    const age = elapsed % interval;
    if (age >= duration) return;
    const index = Math.floor(elapsed / interval);
    const kind = index % 2 === 0 ? "leaf" : night < 0.5 ? "dragonfly" : "firefly";
    if (kind === "firefly" && season?.name !== "summer") return;
    return { kind, age, index } as const;
}

// One brief shower in the quiet gap before each leaf. Tick steps are capped
// at 50 ms, so even the closest drops land on separate simulation steps.
const shower = [2, 2.48, 2.81, 3.05, 3.22, 3.34, 3.57, 3.71, 3.97, 4.17, 4.55, 5.08, 5.82];

export function rainImpact(before: number, after: number) {
    const cycle = Math.floor(after / (2 * interval));
    const start = cycle * 2 * interval;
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
    if (visit?.kind !== "leaf" || visit.age < landing || before >= firstVisit + visit.index * interval + landing) return;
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

function drawDragonfly(ctx: CanvasRenderingContext2D, age: number, pad: Decor["pads"][number], width: number) {
    // Follow the moving pad while perched. Flight eases to rest at both ends.
    const approach = Math.max(0, 1 - age / 2.6) ** 2;
    const departure = Math.max(0, 1 - (duration - age) / 1.8) ** 2;
    const flight = approach + departure;
    const x = pad.x + (width + 30 - pad.x) * approach - (pad.x + 30) * departure;
    const y = pad.y + Math.sin(Math.PI * flight) * pad.radius * 2.2;
    ctx.translate(x, y);
    ctx.rotate(-1.03 + 0.46 * Math.sin(flight * Math.PI * 2));
    const size = pad.radius / 24;
    ctx.scale(size, size);
    const span = 1 - Math.min(1, flight * 12) * (0.28 + 0.23 * Math.sin(age * 42));
    ctx.lineWidth = 0.65;
    for (const side of [-1, 1]) {
        for (const pair of [-1, 1]) {
            ctx.beginPath();
            ctx.ellipse(side * 8 * span, pair * 2.8, 8.3 * span, 1.9, side * pair * 0.24, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(218,249,244,0.55)";
            ctx.strokeStyle = "rgba(44,83,85,0.8)";
            ctx.fill();
            ctx.stroke();
        }
    }
    ctx.lineCap = "round";
    ctx.strokeStyle = "#173947";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 13);
    ctx.stroke();
    ctx.strokeStyle = "#62d0cc";
    ctx.lineWidth = 1.25;
    ctx.setLineDash([2, 1]);
    ctx.stroke();
    ctx.fillStyle = "#15333a";
    ctx.beginPath();
    ctx.ellipse(0, -5, 2.6, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
}

/** A low, slow flight over the left bank with a fainter glimmer on the water. */
function drawFirefly(ctx: CanvasRenderingContext2D, age: number, width: number, height: number) {
    const x = width * (0.12 + age * 0.031 + 0.025 * Math.sin(age * 1.4));
    const y = height * (0.55 + 0.13 * Math.cos(age * 1.7) - age * 0.02);
    const pulse = 0.5 + 0.5 * Math.cos(age * 2.7);
    ctx.globalAlpha = Math.min(1, age, duration - age) * (0.18 + 0.82 * pulse * pulse);
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 13);
    glow.addColorStop(0, "rgba(255, 245, 153, 0.8)");
    glow.addColorStop(1, "rgba(210, 241, 132, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 13, y - 13, 26, 26);
    ctx.fillStyle = "#fffac0";
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha *= 0.32;
    ctx.beginPath();
    ctx.ellipse(x, y + 14, 3 + Math.sin(age * 5), 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
}

export function drawVisitor(
    ctx: CanvasRenderingContext2D, seconds: number, night: number, decor: Decor, width: number, height: number,
    season: Season,
) {
    const visit = visitorAt(seconds, night, season);
    if (!visit) return;
    ctx.save();
    if (visit.kind === "leaf") drawLeaf(ctx, visit.age, visit.index, width, height);
    else if (visit.kind === "firefly") drawFirefly(ctx, visit.age, width, height);
    else drawDragonfly(ctx, visit.age, decor.pads[0], width);
    ctx.restore();
}
