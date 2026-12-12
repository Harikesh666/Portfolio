import type { Season } from "./pond-season";

// Uneven starting points keep a small group near the banks rather than in a row.
const flights = [
    { x: 0.19, y: 0.46, speed: 0.82, phase: 0.6 },
    { x: 0.65, y: 0.58, speed: 1.08, phase: 3.1 },
    { x: 0.47, y: 0.28, speed: 0.71, phase: 5.2 },
    { x: 0.83, y: 0.33, speed: 0.92, phase: 1.9 },
    { x: 0.32, y: 0.64, speed: 1.17, phase: 4.4 },
];

/** The abdomen lights up quickly and fades while the beetle continues to fly. */
export function drawFireflies(
    ctx: CanvasRenderingContext2D, age: number, duration: number,
    width: number, height: number, season: Season, backdrop: "water" | "light" | "dark",
) {
    const fade = Math.min(1, age * 2, duration - age);
    if (fade <= 0) return;
    const count = season.name === "summer" ? flights.length : 3;
    const reach = Math.min(width * 0.1, 68);
    for (let i = 0; i < count; i++) {
        const flight = flights[i];
        const t = age * flight.speed + flight.phase;
        const bend = t * 2.3 + flight.phase;
        const x = width * flight.x + reach * (Math.sin(t) + 0.19 * Math.sin(bend));
        const y = height * (flight.y + 0.14 * Math.cos(t * 1.4) + 0.035 * Math.sin(bend));
        // Orient the head along the tangent, with the luminous tail trailing it.
        const dx = reach * (Math.cos(t) + 0.437 * Math.cos(bend));
        const dy = height * (-0.196 * Math.sin(t * 1.4) + 0.0805 * Math.cos(bend));
        const cycle = (age * (0.43 + i * 0.037) + i * 0.33 + 0.04 * Math.sin(t)) % 1;
        const pulse = Math.exp(-(((cycle - 0.25) / (cycle < 0.25 ? 0.105 : 0.25)) ** 2));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(dy, dx));
        ctx.scale(0.82 + 0.12 * (i % 3), 0.82 + 0.12 * (i % 3));
        ctx.globalAlpha = fade * 0.88;
        ctx.fillStyle = "#241e15";
        ctx.beginPath();
        ctx.ellipse(1.9, 0, 3.2, 1.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#b6672a";
        ctx.fillRect(3, -1.25, 1, 2.5);
        ctx.fillStyle = backdrop === "light" ? "rgba(78,65,33,0.35)" : "rgba(226,220,155,0.36)";
        const span = 0.65 + 0.3 * Math.sin(age * 94 + i);
        for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.ellipse(1.6, side * 2.15 * span, 2.7 * span, 0.76, -side * 1.1, 0, Math.PI * 2);
            ctx.fill();
        }
        const light = backdrop === "light";
        const radius = 6 + 10 * pulse;
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        glow.addColorStop(0, light ? "#ed9718" : "#ffef7f");
        glow.addColorStop(0.28, light ? "rgba(248,168,14,0.52)" : "rgba(221,251,99,0.46)");
        glow.addColorStop(1, "rgba(235,234,82,0)");
        ctx.globalAlpha = fade * (0.1 + pulse * 0.9);
        ctx.fillStyle = glow;
        ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
        ctx.fillStyle = light ? "#f6ad21" : "#efff83";
        ctx.globalAlpha = fade * (0.35 + 0.65 * pulse);
        ctx.beginPath();
        ctx.ellipse(-0.6, 0, 1.8, 1.23, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = fade * pulse;
        ctx.fillStyle = "#ffffd0";
        ctx.fillRect(-1.55, -0.7, 1.75, 1.4);
        ctx.restore();
        if (backdrop === "water") {
            ctx.globalAlpha = fade * pulse * 0.4;
            ctx.fillStyle = "#fff58a";
            for (let j = 0; j < 3; j++) {
                const ripple = Math.sin(age * 4.5 + j * 2);
                ctx.fillRect(x - 2 + ripple, y + 10 + j * 2, 4 + ripple, 0.85);
            }
        }
    }
}
