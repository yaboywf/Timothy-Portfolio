import { createMemo, createSignal, For, onSettled } from "solid-js";
import styles from "./textEffect.module.css";

type Props = {
    text: string;
    delay?: number;
    animateBy?: "words" | "characters";
    threshold?: number;
    rootMargin?: string;
    class?: string;
};

export default function TextEffect(props: Props) {
    let elementRef: HTMLParagraphElement | undefined;

    const [inView, setInView] = createSignal(false);

    const animateBy = () => props.animateBy ?? "words";
    const delay = () => props.delay ?? 200;

    const elements = createMemo(() => (animateBy() === "words" ? props.text.split(" ") : Array.from(props.text)));

    onSettled(() => {
        const element = elementRef;

        if (!element) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry?.isIntersecting) return;

                setInView(true);
                observer.disconnect();
            },
            {
                threshold: props.threshold ?? 0.1,
                rootMargin: props.rootMargin ?? "0px",
            },
        );

        observer.observe(element);

        return () => observer.disconnect();
    });

    return (
        <p
            ref={(element) => {
                elementRef = element;
            }}
            class={`${props.class ?? ""} ${inView() ? styles.visible : ""}`}
            style={{
                display: "flex",
                "flex-wrap": "wrap",
            }}
        >
            <For each={elements()}>
                {(segment, index) => (
                    <span
                        class={styles.blur_segment}
                        style={{
                            "transition-delay": `${index() * delay()}ms`,
                        }}
                    >
                        {segment === " " ? "\u00A0" : segment}
                        {animateBy() === "words" && index() < elements().length - 1 && "\u00A0"}
                    </span>
                )}
            </For>
        </p>
    );
}
