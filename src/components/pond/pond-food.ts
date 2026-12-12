export type Pellet = { x: number; y: number; age: number; vx: number; vy: number };

/** Leave room for the pellet and its initial highlight, even at a corner. */
function inside(value: number, extent: number) {
    const margin = Math.min(6, extent / 2);
    return Math.max(margin, Math.min(extent - margin, value));
}

/** Fan out from a tap. Reflect outward throws at the banks. */
export function scatterFood(x: number, y: number, width: number, height: number, count: number) {
    const start = Math.random() * Math.PI * 2;
    return Array.from({ length: count }, (_, i): Pellet => {
        const angle = start + (i + Math.random() * 0.35) * Math.PI * 2 / count;
        const speed = 68 + Math.random() * 74;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        return {
            x: inside(x, width),
            y: inside(y, height),
            age: 0,
            vx: x < 26 ? Math.abs(vx) : x > width - 26 ? -Math.abs(vx) : vx,
            vy: y < 26 ? Math.abs(vy) : y > height - 26 ? -Math.abs(vy) : vy,
        };
    });
}

/** Integrate exponential drag exactly so the scatter distance is independent of frame rate. */
export function driftFood(pellet: Pellet, dt: number, width: number, height: number) {
    const drag = 7;
    const decay = Math.exp(-drag * dt);
    const travel = (1 - decay) / drag;
    pellet.x = inside(pellet.x + pellet.vx * travel, width);
    pellet.y = inside(pellet.y + pellet.vy * travel + dt * 1.5, height);
    pellet.vx *= decay;
    pellet.vy *= decay;
    pellet.age += dt;
}
