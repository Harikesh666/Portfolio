import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import {
    dockFaceBlinkMs,
    dockFaceBlinkPauseMs,
    dockFaceBlinkScale,
    dockFaceBlinkTween,
    dockFaceGazeSpring,
    dockFaceGlancePauseMs,
} from "../lib/motion";

/** How far the eyes travel from the centre of the 28px face. */
const reach = { x: 5, y: 4 };

function between([least, most]: readonly [number, number]) {
    return least + Math.random() * (most - least);
}

/**
 * The dock's face. Its eyes follow a mouse, look around on their own when
 * there is none or it has gone still, and blink now and then. It rests once
 * the dock is tucked away, and under reduced motion it only looks straight ahead.
 */
export function DockFace({ isAwake }: Readonly<{ isAwake: boolean }>) {
    const shouldReduceMotion = useReducedMotion();
    const faceRef = useRef<HTMLSpanElement>(null);
    const x = useSpring(0, dockFaceGazeSpring);
    const y = useSpring(0, dockFaceGazeSpring);
    const [isBlinking, setIsBlinking] = useState(false);
    const isMoving = isAwake && !shouldReduceMotion;

    useEffect(() => {
        if (!isMoving) return;
        let frame = 0;
        let glance = 0;
        let pointer = { x: 0, y: 0 };

        const scheduleGlance = () => {
            window.clearTimeout(glance);
            glance = window.setTimeout(() => {
                // Mostly somewhere else, sometimes back to the reader.
                const isAhead = Math.random() < 0.3;
                x.set(isAhead ? 0 : between([-reach.x, reach.x]));
                y.set(isAhead ? 0 : between([-reach.y, reach.y]));
                scheduleGlance();
            }, between(dockFaceGlancePauseMs));
        };
        const lookAtPointer = () => {
            frame = 0;
            const bounds = faceRef.current?.getBoundingClientRect();
            if (!bounds) return;
            const dx = pointer.x - (bounds.left + bounds.width / 2);
            const dy = pointer.y - (bounds.top + bounds.height / 2);
            const distance = Math.max(Math.hypot(dx, dy), bounds.width / 2);
            x.set((dx / distance) * reach.x);
            y.set((dy / distance) * reach.y);
        };
        const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            pointer = { x: event.clientX, y: event.clientY };
            if (!frame) frame = window.requestAnimationFrame(lookAtPointer);
            scheduleGlance();
        };

        scheduleGlance();
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        return () => {
            window.removeEventListener("pointermove", onPointerMove);
            window.cancelAnimationFrame(frame);
            window.clearTimeout(glance);
        };
    }, [isMoving, x, y]);

    useEffect(() => {
        if (!isMoving) return;
        let timeout = 0;
        const waitToBlink = () => {
            timeout = window.setTimeout(() => {
                setIsBlinking(true);
                timeout = window.setTimeout(() => {
                    setIsBlinking(false);
                    waitToBlink();
                }, dockFaceBlinkMs);
            }, between(dockFaceBlinkPauseMs));
        };
        waitToBlink();
        return () => {
            window.clearTimeout(timeout);
            setIsBlinking(false);
        };
    }, [isMoving]);

    return (
        <span aria-hidden="true" className="dock-face" ref={faceRef}>
            <motion.span className="dock-face__eyes" style={{ x, y }}>
                {["left", "right"].map((eye) => (
                    <motion.span
                        animate={{ scaleY: isBlinking ? dockFaceBlinkScale : 1 }}
                        className="dock-face__eye"
                        initial={false}
                        key={eye}
                        transition={dockFaceBlinkTween}
                    />
                ))}
            </motion.span>
        </span>
    );
}
