import { children, createEffect, createMemo, createSignal, onCleanup, omit } from "solid-js";
import type { JSX } from "@solidjs/web";
import styles from "./cardswap.module.css";
import gsap from "gsap";

export interface CardProps extends JSX.HTMLAttributes<HTMLDivElement> {
    customClass?: string;
}

export function Card(props: CardProps) {
    const rest = omit(props, "customClass", "class");

    return (
        <div
            {...rest}
            class={[styles.card, props.customClass, props.class]}
        />
    );
}

const makeSlot = (i: number, distX: number, distY: number, total: number) => ({
    x: i * distX,
    y: -i * distY,
    z: -i * distX * 1.5,
    zIndex: total - i,
});

const placeNow = (element: HTMLElement, slot: ReturnType<typeof makeSlot>, skew: number) =>
    gsap.set(element, {
        x: slot.x,
        y: slot.y,
        z: slot.z,
        xPercent: -50,
        yPercent: -50,
        skewY: skew,
        transformOrigin: "center center",
        zIndex: slot.zIndex,
        force3D: true,
    });

function toCSSSize(value: string | number): string {
    return typeof value === "number" ? `${value}px` : value;
}

interface CardSwapProps {
    width?: number | string;
    height?: number | string;
    cardDistance?: number;
    verticalDistance?: number;
    delay?: number;
    pauseOnHover?: boolean;
    onCardClick?: (index: number) => void;
    skewAmount?: number;
    easing?: "elastic" | "smooth";
    children?: JSX.Element;
}

export default function CardSwap(props: CardSwapProps) {
    const resolved = children(() => props.children);

    const [container, setContainer] = createSignal<HTMLDivElement>();

    const width = () => toCSSSize(props.width ?? 800);
    const height = () => toCSSSize(props.height ?? 500);

    const config = createMemo(() =>
        (props.easing ?? "elastic") === "elastic"
            ? {
                  ease: "elastic.out(0.6,0.9)",
                  durDrop: 2,
                  durMove: 2,
                  durReturn: 2,
                  promoteOverlap: 0.9,
                  returnDelay: 0.05,
              }
            : {
                  ease: "power1.inOut",
                  durDrop: 0.8,
                  durMove: 0.8,
                  durReturn: 0.8,
                  promoteOverlap: 0.45,
                  returnDelay: 0.2,
              },
    );

    createEffect(
        () => ({
            container: container(),
            cards: resolved.toArray(),
            width: width(),
            height: height(),
            cardDistance: props.cardDistance ?? 60,
            verticalDistance: props.verticalDistance ?? 70,
            delay: props.delay ?? 5000,
            skewAmount: props.skewAmount ?? 6,
            pauseOnHover: props.pauseOnHover ?? false,
            config: config(),
        }),
        ({ container, cards, width, height, cardDistance, verticalDistance, delay, skewAmount, pauseOnHover, config }) => {
            if (!container) return;

            const elements = cards.filter((card): card is HTMLElement => card instanceof HTMLElement);

            const total = elements.length;

            if (!total) return;

            let order = Array.from({ length: total }, (_, index) => index);

            let timeline: gsap.core.Timeline | undefined;
            let timeout: number | undefined;
            let isSwapping = false;
            let isPaused = false;
            let disposed = false;

            const context = gsap.context(() => {
                elements.forEach((element, index) => {
                    gsap.set(element, {
                        width,
                        height,
                    });

                    placeNow(element, makeSlot(index, cardDistance, verticalDistance, total), skewAmount);
                });
            }, container);

            function clearTimer() {
                window.clearTimeout(timeout);
                timeout = undefined;
            }

            function scheduleNextSwap() {
                clearTimer();

                if (disposed || isPaused || total < 2) return;

                timeout = window.setTimeout(swap, delay);
            }

            function swap() {
                if (disposed || isPaused || isSwapping || total < 2) {
                    return;
                }

                const [front, ...rest] = order;
                const elFront = elements[front];

                if (!elFront) return;

                isSwapping = true;

                timeline = gsap.timeline({
                    onComplete: () => {
                        order = [...rest, front];
                        isSwapping = false;
                        timeline = undefined;

                        scheduleNextSwap();
                    },
                });

                timeline.to(elFront, {
                    y: "+=500",
                    duration: config.durDrop,
                    ease: config.ease,
                });

                timeline.addLabel("promote", `-=${config.durDrop * config.promoteOverlap}`);

                rest.forEach((index, position) => {
                    const element = elements[index];

                    if (!element) return;

                    const slot = makeSlot(position, cardDistance, verticalDistance, total);

                    timeline!.set(element, { zIndex: slot.zIndex }, "promote");

                    timeline!.to(
                        element,
                        {
                            x: slot.x,
                            y: slot.y,
                            z: slot.z,
                            duration: config.durMove,
                            ease: config.ease,
                        },
                        `promote+=${position * 0.15}`,
                    );
                });

                const backSlot = makeSlot(total - 1, cardDistance, verticalDistance, total);

                timeline.addLabel("return", `promote+=${config.durMove * config.returnDelay}`);

                timeline.set(elFront, { zIndex: backSlot.zIndex }, "return");

                timeline.to(
                    elFront,
                    {
                        x: backSlot.x,
                        y: backSlot.y,
                        z: backSlot.z,
                        duration: config.durReturn,
                        ease: config.ease,
                    },
                    "return",
                );
            }

            function handleMouseEnter() {
                if (!pauseOnHover) return;

                isPaused = true;
                clearTimer();
                timeline?.pause();
            }

            function handleMouseLeave() {
                if (!pauseOnHover) return;

                isPaused = false;

                if (timeline) {
                    timeline.resume();
                } else {
                    scheduleNextSwap();
                }
            }

            function handleClick(event: MouseEvent) {
                const target = event.target;

                if (!(target instanceof Node)) return;

                const index = elements.findIndex((element) => element.contains(target));

                if (index !== -1) {
                    props.onCardClick?.(index);
                }
            }

            container.addEventListener("mouseenter", handleMouseEnter);

            container.addEventListener("mouseleave", handleMouseLeave);

            container.addEventListener("click", handleClick);

            scheduleNextSwap();

            onCleanup(() => {
                disposed = true;

                clearTimer();
                timeline?.kill();
                context.revert();

                container.removeEventListener("mouseenter", handleMouseEnter);

                container.removeEventListener("mouseleave", handleMouseLeave);

                container.removeEventListener("click", handleClick);
            });
        },
    );

    return (
        <div
            ref={setContainer}
            class={styles["card-swap-container"]}
            style={{
                width: width(),
                height: height(),
            }}
        >
            {resolved()}
        </div>
    );
}
