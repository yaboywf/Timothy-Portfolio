import { onSettled } from "solid-js";
import LenisInstance from "lenis";

export default function Lenis() {
    onSettled(() => {
        const lenis = new LenisInstance({
            autoRaf: true,
            smoothWheel: true,
        });

        return () => lenis.destroy();
    });

    return null;
}
