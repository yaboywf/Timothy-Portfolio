import { useEditor } from "@/app/admin/EditorContext";
import { StorageImage } from "@/components/Image/StorageImage";
import { getWork } from "@/data/project";
import { createMemo, For, Loading, Show } from "solid-js";
import Editable from "@/app/admin/Editable";
import styles from "@/app/content/content.module.css";
import TextView from "@/components/TextEditor/TextView";
import TiltedCard from "@/components/TiltedCard/TiltedCard";

export type WorkData = Awaited<ReturnType<typeof getWork>>;

type WorkContentProps = {
    data: WorkData;
};

export function WorkContent(props: WorkContentProps) {
    const editor = useEditor();

    return (
        <section class={styles.work_container}>
            <Editable
                class={styles.work_title}
                field={{
                    section: "work",
                    key: "title",
                    label: "Work Title",
                    type: "text",
                }}
            >
                <h2>{props.data.title}</h2>
            </Editable>

            <For each={props.data.items}>
                {(experience) => {
                    const picture = () => editor?.getPreview("work", "picture", experience.id) || experience.picture;

                    return (
                        <div class={styles.work_record}>
                            {editor ? (
                                <div class={styles.collection_editable_card}>
                                    <Editable
                                        field={{
                                            section: "work",
                                            recordId: experience.id,
                                            key: "picture",
                                            label: "Work Image",
                                            type: "image",
                                            imageOptions: {
                                                maxWidth: 1200,
                                                maxHeight: 1200,
                                                quality: 0.85,
                                            },
                                        }}
                                    >
                                        <Show
                                            when={picture()}
                                            fallback={
                                                <div class={styles.collection_image_placeholder}>
                                                    <i class="fa-solid fa-image" />
                                                </div>
                                            }
                                        >
                                            <StorageImage path={picture()} alt={experience.title} class={styles.collection_editable_image} loading="lazy" />
                                        </Show>
                                    </Editable>

                                    <Editable
                                        field={{
                                            section: "work",
                                            recordId: experience.id,
                                            key: "title",
                                            label: "Work Record Title",
                                            type: "text",
                                        }}
                                    >
                                        <h3>{experience.title || "Untitled Work"}</h3>
                                    </Editable>
                                </div>
                            ) : (
                                <TiltedCard
                                    imageSrc={experience.picture}
                                    overlayContent={
                                        <div class={styles.overlay}>
                                            <h3>{experience.title}</h3>
                                        </div>
                                    }
                                    captionText={experience.title}
                                />
                            )}

                            <div class={styles.work_details}>
                                <Editable
                                    field={{
                                        section: "work",
                                        recordId: experience.id,
                                        key: "description",
                                        label: "Work Description",
                                        type: "richtext",
                                    }}
                                >
                                    <div data-color-mode="light">
                                        <TextView html={experience.description || (editor ? "<p>Enter description</p>" : "")} />
                                    </div>
                                </Editable>

                                {editor && (
                                    <button type="button" class={styles.collection_remove} disabled={editor.busy()} onClick={() => editor.removeItem("work", experience.id)}>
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
                <button type="button" class={styles.collection_add} disabled={editor.busy()} onClick={() => editor.addItem("work")}>
                    <i class="fa-solid fa-plus" />
                    Add Work Experience
                </button>
            )}
        </section>
    );
}

export default function Work() {
    const work = createMemo(() => getWork());

    return (
        <Loading fallback={null}>
            <WorkContent data={work()} />
        </Loading>
    );
}
