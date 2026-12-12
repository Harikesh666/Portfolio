export type Stone = Readonly<{ x: number; y: number; rx: number; ry: number; rotation: number; tone: number }>;
type Blade = Readonly<{ angle: number; length: number; bend: number; phase: number; width: number }>;
type Reeds = Readonly<{ x: number; y: number; blades: readonly Blade[] }>;
type LilyPad = { x: number; y: number; radius: number; rotation: number; outline: Path2D; veins: Path2D; vx: number; vy: number; spin: number };

export type Decor = Readonly<{
    stones: readonly Stone[];
    reeds: readonly Reeds[];
    pads: LilyPad[];
}>;

const random = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Pond furniture placed near the edges, leaving the middle for the koi
 * and the upper right clear for the moon's reflection.
 */
export function createDecor(width: number, height: number): Decor {
    const unit = height;
    const stoneSpots = [
        [0.1, 0.82, 1],
        [0.18, 0.9, 0.62],
        [0.9, 0.78, 0.9],
        [0.56, 0.9, 0.55],
        [0.06, 0.24, 0.7],
    ] as const;
    const stones = stoneSpots.map(([fx, fy, scale]) => {
        const rx = unit * random(0.075, 0.1) * scale;
        return {
            x: width * fx + random(-6, 6),
            y: height * fy + random(-4, 4),
            rx,
            ry: rx * random(0.62, 0.8),
            rotation: random(-0.5, 0.5),
            tone: random(0.85, 1.1),
        };
    });

    const clump = (x: number, y: number, lean: number): Reeds => ({
        x,
        y,
        blades: Array.from({ length: 6 }, () => ({
            angle: lean + random(-0.45, 0.45),
            length: unit * random(0.22, 0.38),
            bend: random(-0.35, 0.35),
            phase: random(0, Math.PI * 2),
            width: random(1.4, 2.4),
        })),
    });
    const reeds = [clump(width * 0.03, height * 0.98, -1.25), clump(width * 0.985, height * 0.06, 1.95)];

    const pads: LilyPad[] = [
        [0.3, 0.2, 0.12],
        [0.38, 0.27, 0.075],
        [0.7, 0.86, 0.1],
    ].map(([fx, fy, size]) => ({
        x: width * fx,
        y: height * fy,
        radius: unit * size,
        rotation: random(0, Math.PI * 2),
        ...leafPaths(),
        vx: random(-1.2, 1.2),
        vy: random(-0.6, 0.6),
        spin: random(-0.04, 0.04),
    }));

    return { stones, reeds, pads };
}

/** Lily pads drift very slowly and turn back at the pond's edge. */
export function driftDecor(decor: Decor, width: number, height: number, dt: number) {
    for (const pad of decor.pads) {
        pad.x += pad.vx * dt;
        pad.y += pad.vy * dt;
        pad.rotation += pad.spin * dt;
        if (pad.x < width * 0.08 || pad.x > width * 0.92) pad.vx *= -1;
        if (pad.y < height * 0.1 || pad.y > height * 0.9) pad.vy *= -1;
    }
}

/** Smooth stones on the pond floor, lit from the upper left. Drawn once per resize. */
export function drawStones(context: CanvasRenderingContext2D, decor: Decor) {
    for (const stone of decor.stones) {
        context.save();
        context.translate(stone.x, stone.y);
        context.rotate(stone.rotation);

        context.fillStyle = "rgba(10, 25, 24, 0.22)";
        context.beginPath();
        context.ellipse(stone.rx * 0.18, stone.ry * 0.3, stone.rx * 1.04, stone.ry * 0.98, 0, 0, Math.PI * 2);
        context.fill();

        const lit = context.createRadialGradient(
            -stone.rx * 0.35,
            -stone.ry * 0.45,
            stone.rx * 0.1,
            0,
            0,
            stone.rx * 1.1,
        );
        const t = stone.tone;
        lit.addColorStop(0, `rgba(${226 * t}, ${230 * t}, ${224 * t}, 0.62)`);
        lit.addColorStop(0.45, `rgba(${132 * t}, ${142 * t}, ${136 * t}, 0.6)`);
        lit.addColorStop(1, `rgba(${58 * t}, ${68 * t}, ${66 * t}, 0.66)`);
        context.fillStyle = lit;
        context.beginPath();
        context.ellipse(0, 0, stone.rx, stone.ry, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();
    }
}

/** Build each leaf once. Its shadow shares the scalloped edge and curved cleft. */
function leafPaths() {
    const outline = new Path2D();
    const veins = new Path2D();
    const seed = random(0, Math.PI * 2);
    const gap = random(0.09, 0.23);
    outline.moveTo(0.09, 0);
    outline.quadraticCurveTo(0.93, -0.02, 0.92, gap);
    for (let i = 0; i <= 64; i++) {
        const a = gap + (Math.PI * 2 - 2 * gap) * i / 64;
        const r = 0.96 + 0.046 * Math.sin(5 * a + seed) + 0.022 * Math.cos(13 * a + seed);
        outline.lineTo(r * Math.cos(a), 0.89 * r * Math.sin(a));
    }
    outline.quadraticCurveTo(0.87, -0.04, 0.09, 0);
    outline.closePath();
    for (let i = 1; i < 11; i++) {
        const a = (i + random(-0.14, 0.14)) * Math.PI / 5.5;
        const x = Math.cos(a);
        const y = Math.sin(a) * 0.89;
        veins.moveTo(0.09, 0);
        veins.quadraticCurveTo(0.4 * x + 0.09, 0.4 * y, 0.84 * x, 0.84 * y);
        for (const side of [-1, 1]) {
            veins.moveTo(0.07 + 0.41 * x, 0.41 * y);
            veins.lineTo(0.69 * x - side * 0.13 * y, 0.69 * y + side * 0.12 * x);
        }
    }
    return { outline, veins };
}

function placePad(context: CanvasRenderingContext2D, pad: LilyPad) {
    context.save();
    context.translate(pad.x, pad.y);
    context.rotate(pad.rotation);
    context.scale(pad.radius, pad.radius);
}

export function tracePadShadows(context: CanvasRenderingContext2D, decor: Decor) {
    for (const pad of decor.pads) {
        placePad(context, pad);
        context.fill(pad.outline);
        context.restore();
    }
}

export function drawLilyPads(context: CanvasRenderingContext2D, decor: Decor) {
    for (const pad of decor.pads) {
        placePad(context, pad);
        const young = pad === decor.pads[1];
        // Keep the light at the upper left as the leaf turns.
        const dx = Math.cos(-2.3 - pad.rotation);
        const dy = Math.sin(-2.3 - pad.rotation);
        const leaf = context.createRadialGradient(dx * 0.54, dy * 0.54, 0, 0, 0, 1.08);
        leaf.addColorStop(0, young ? "#b6cc75" : "#91b565");
        leaf.addColorStop(0.7, young ? "#739947" : "#497f50");
        leaf.addColorStop(1, "#275740");
        context.fillStyle = leaf;
        context.fill(pad.outline);
        context.lineWidth = 0.65 / pad.radius;
        context.strokeStyle = "rgba(235, 244, 175, 0.27)";
        context.stroke(pad.veins);
        context.strokeStyle = "rgba(204, 229, 143, 0.45)";
        context.stroke(pad.outline);
        // A bead of water with a pinpoint reflection.
        context.beginPath();
        context.arc(-0.33, 0.26, 0.095, 0, Math.PI * 2);
        context.fillStyle = "rgba(14, 56, 41, 0.4)";
        context.fill();
        context.stroke();
        context.beginPath();
        context.arc(-0.33 + dx * 0.045, 0.26 + dy * 0.045, 0.036, 0, Math.PI * 2);
        context.fillStyle = "rgba(248, 255, 232, 0.9)";
        context.fill();
        context.restore();
    }
}

/** Reeds growing up through the water at the corners, swaying gently. */
export function drawReeds(context: CanvasRenderingContext2D, decor: Decor, time: number) {
    context.lineCap = "round";
    for (const clump of decor.reeds) {
        for (const blade of clump.blades) {
            const sway = Math.sin(time * 0.55 + blade.phase) * 0.06;
            const angle = blade.angle + sway;
            const tip = {
                x: clump.x + Math.cos(angle) * blade.length,
                y: clump.y + Math.sin(angle) * blade.length,
            };
            const bendAngle = angle + Math.PI / 2;
            const control = {
                x: (clump.x + tip.x) / 2 + Math.cos(bendAngle) * blade.length * blade.bend * 0.4,
                y: (clump.y + tip.y) / 2 + Math.sin(bendAngle) * blade.length * blade.bend * 0.4,
            };
            const wx = Math.cos(bendAngle) * blade.width;
            const wy = Math.sin(bendAngle) * blade.width;
            context.fillStyle = blade.bend > 0 ? "#456948" : "#2e5643";
            context.beginPath();
            context.moveTo(clump.x, clump.y);
            context.quadraticCurveTo(control.x + wx, control.y + wy, tip.x, tip.y);
            context.quadraticCurveTo(control.x - wx, control.y - wy, clump.x, clump.y);
            context.fill();
        }
    }
}
