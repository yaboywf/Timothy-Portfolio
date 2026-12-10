/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */

import { getStorageUrl } from "@/lib/storage";
import { createSignal, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import styles from "./tiltedcard.module.css";

export interface TiltedCardProps {
    imageSrc: string;
    altText?: string;
    captionText?: string;
    containerHeight?: string | number;
    containerWidth?: string | number;
    imageHeight?: string | number;
    imageWidth?: string | number;
    scaleOnHover?: number;
    rotateAmplitude?: number;
    showMobileWarning?: boolean;
    showTooltip?: boolean;
    overlayContent?: JSX.Element;
    displayOverlayContent?: boolean;
}

function toCSSSize(value: string | number): string {
    return typeof value === "number" ? `${value}px` : value;
}

export default function TiltedCard(props: TiltedCardProps) {
    const [innerRef, setInnerRef] = createSignal<HTMLDivElement>();
    const [captionRef, setCaptionRef] = createSignal<HTMLElement>();

    let lastY = 0;

    const imageWidth = () => toCSSSize(props.imageWidth ?? "300px");
    const imageHeight = () => toCSSSize(props.imageHeight ?? "300px");

    function handleMouseMove(event: MouseEvent & { currentTarget: HTMLElement }) {
        const figure = event.currentTarget;
        const inner = innerRef();
        const caption = captionRef();

        if (!inner) return;

        const rect = figure.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const offsetX = event.clientX - rect.left - rect.width / 2;
        const offsetY = event.clientY - rect.top - rect.height / 2;

        const amplitude = props.rotateAmplitude ?? 14;

        const rotateX = (offsetY / (rect.height / 2)) * -amplitude;
        const rotateY = (offsetX / (rect.width / 2)) * amplitude;

        inner.style.setProperty("--rotate-x", `${rotateX}deg`);
        inner.style.setProperty("--rotate-y", `${rotateY}deg`);

        if (caption && (props.showTooltip ?? true)) {
            const velocityY = offsetY - lastY;

            caption.style.setProperty("--caption-x", `${event.clientX - rect.left}px`);

            caption.style.setProperty("--caption-y", `${event.clientY - rect.top}px`);

            caption.style.setProperty("--caption-rotate", `${-velocityY * 0.6}deg`);
        }

        lastY = offsetY;
    }

    function handleMouseEnter() {
        innerRef()?.style.setProperty("--scale", String(props.scaleOnHover ?? 1.1));

        captionRef()?.style.setProperty("--caption-opacity", "1");
    }

    function handleMouseLeave() {
        const inner = innerRef();
        const caption = captionRef();

        inner?.style.setProperty("--scale", "1");
        inner?.style.setProperty("--rotate-x", "0deg");
        inner?.style.setProperty("--rotate-y", "0deg");

        caption?.style.setProperty("--caption-opacity", "0");
        caption?.style.setProperty("--caption-rotate", "0deg");

        lastY = 0;
    }

    return (
        <figure
            class={styles.tilted_card_figure}
            style={{
                height: toCSSSize(props.containerHeight ?? "300px"),
                width: toCSSSize(props.containerWidth ?? "100%"),
            }}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <Show when={props.showMobileWarning ?? false}>
                <div class={styles.tilted_card_mobile_alert}>This effect is not optimized for mobile. Check on desktop.</div>
            </Show>

            <div
                ref={setInnerRef}
                class={styles.tilted_card_inner}
                style={{
                    width: imageWidth(),
                    height: imageHeight(),
                }}
            >
                <img
                    src={getStorageUrl(props.imageSrc)}
                    alt={props.altText ?? "Tilted card image"}
                    class={styles.tilted_card_img}
                    style={{
                        width: imageWidth(),
                        height: imageHeight(),
                    }}
                    loading="lazy"
                />

                <Show when={(props.displayOverlayContent ?? true) && props.overlayContent != null}>
                    <div class={styles.tilted_card_overlay}>{props.overlayContent}</div>
                </Show>
            </div>

            <Show when={props.showTooltip ?? true}>
                <figcaption ref={setCaptionRef} class={styles.tilted_card_caption}>
                    {props.captionText ?? ""}
                </figcaption>
            </Show>
        </figure>
    );
}
