import { useEditor } from "@/app/admin/EditorContext";
import { StorageImage } from "@/components/Image/StorageImage";
import { getAbout } from "@/data/general";
import { createMemo, Loading } from "solid-js";
import Editable from "@/app/admin/Editable";
import styles from "@/app/content/content.module.css";
import TextView from "@/components/TextEditor/TextView";

export type AboutData = Awaited<ReturnType<typeof getAbout>>;

type AboutContentProps = {
    data: AboutData;
};

export function AboutContent(props: AboutContentProps) {
    const editor = useEditor();

    return (
        <section class={styles.about_me}>
            <Editable
                class={styles.about_title_editable}
                field={{
                    section: "about",
                    key: "title",
                    label: "About Me Title",
                    type: "text",
                }}
            >
                <h2 class={styles.title}>{props.data.title}</h2>
            </Editable>

            <Editable
                class={styles.about_image_editable}
                field={{
                    section: "about",
                    key: "picture",
                    label: "About Me Picture",
                    type: "image",
                    imageOptions: {
                        maxWidth: 800,
                        maxHeight: 800,
                        quality: 0.85,
                    },
                }}
            >
                <StorageImage path={editor?.getPreview("about", "picture") || props.data.picture} alt="Introduction" class={styles.image} loading="lazy" />
            </Editable>

            <Editable
                class={styles.about_description_editable}
                field={{
                    section: "about",
                    key: "description",
                    label: "About Me Description",
                    type: "richtext",
                }}
            >
                <article data-color-mode="light">
                    <TextView html={props.data.description} />
                </article>
            </Editable>
        </section>
    );
}

export default function About() {
    const about = createMemo(() => getAbout());

    return (
        <Loading fallback={null}>
            <AboutContent data={about()} />
        </Loading>
    );
}
