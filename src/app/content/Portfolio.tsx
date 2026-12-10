import { Show } from "solid-js";
import About from "./About";
import Education from "./Education";
import Footer from "./Footer";
import Hero from "./Hero";
import Hobbies from "./Hobbies";
import Project from "./Project";
import Work from "./Work";
import Lenis from "@/components/Lenis/Lenis";

type Props = {
    preview?: boolean;
};

export default function Portfolio(props: Props) {
    return (
        <>
            <Show when={!props.preview}>
                <Lenis />
            </Show>

            <main>
                <Hero />
                <About />
                <Project />
                <Education />
                <Work />
                <Hobbies />
            </main>

            <Footer />
        </>
    );
}
