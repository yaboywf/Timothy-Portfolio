import { useEditor } from "@/app/admin/EditorContext";
import { StorageImage } from "@/components/Image/StorageImage";
import { getEducation } from "@/data/project";
import { createMemo, For, Loading, Show } from "solid-js";
import Editable from "@/app/admin/Editable";
import styles from "@/app/content/content.module.css";
import TextView from "@/components/TextEditor/TextView";

export type EducationData = Awaited<ReturnType<typeof getEducation>>;

type EducationContentProps = {
    data: EducationData;
};

export function EducationContent(props: EducationContentProps) {
    const editor = useEditor();

    return (
        <section class={styles.education_main}>
            <div class={styles.education_title}>
                <Editable
                    field={{
                        section: "education",
                        key: "title",
                        label: "Education Title",
                        type: "text",
                    }}
                >
                    <h2>{props.data.title}</h2>
                </Editable>

                <Editable
                    field={{
                        section: "education",
                        key: "subtitle",
                        label: "Education Subtitle",
                        type: "text",
                    }}
                >
                    <p>{props.data.subtitle}</p>
                </Editable>
            </div>

            <div class={styles.education_container}>
                <For each={props.data.items}>
                    {(item) => {
                        const picture = () => editor?.getPreview("education", "picture", item.id) || item.picture;

                        return (
                            <div class={styles.card}>
                                <div class={styles.left}>
                                    <Editable
                                        field={{
                                            section: "education",
                                            recordId: item.id,
                                            key: "picture",
                                            label: "Education Image",
                                            type: "image",
                                            imageOptions: {
                                                maxWidth: 180,
                                                maxHeight: 180,
                                                quality: 0.9,
                                            },
                                        }}
                                    >
                                        <Show
                                            when={picture()}
                                            fallback={
                                                <div class={styles.education_image_placeholder}>
                                                    <i class="fa-solid fa-image" />
                                                </div>
                                            }
                                        >
                                            <StorageImage path={picture()} alt={item.title} class={styles.image} loading="lazy" />
                                        </Show>
                                    </Editable>

                                    <div class={styles.line} />
                                </div>

                                <div class={styles.education_details}>
                                    <Editable
                                        field={{
                                            section: "education",
                                            recordId: item.id,
                                            key: "title",
                                            label: "Education Record Title",
                                            type: "text",
                                        }}
                                    >
                                        <h3>{item.title || (editor ? "Untitled Education" : "")}</h3>
                                    </Editable>

                                    <Editable
                                        field={{
                                            section: "education",
                                            recordId: item.id,
                                            key: "description",
                                            label: "Education Description",
                                            type: "richtext",
                                        }}
                                    >
                                        <div data-color-mode="light">
                                            <TextView html={item.description || (editor ? "<p>Enter description</p>" : "")} />
                                        </div>
                                    </Editable>

                                    {editor && (
                                        <button type="button" class={styles.collection_remove} disabled={editor.busy()} onClick={() => editor.removeItem("education", item.id)}>
                                            <i class="fa-solid fa-trash" />
                                            Remove
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    }}
                </For>

                {editor && (
                    <button type="button" class={styles.collection_add} disabled={editor.busy()} onClick={() => editor.addItem("education")}>
                        <i class="fa-solid fa-plus" />
                        Add Education
                    </button>
                )}
            </div>
        </section>
    );
}

export default function Education() {
    const education = createMemo(() => getEducation());

    return (
        <Loading fallback={null}>
            <EducationContent data={education()} />
        </Loading>
    );
}
