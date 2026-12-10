import { useEditor } from "@/app/admin/EditorContext";
import { StorageImage } from "@/components/Image/StorageImage";
import { getHobbies } from "@/data/project";
import { createMemo, For, Loading, Show } from "solid-js";
import Editable from "@/app/admin/Editable";
import styles from "@/app/content/content.module.css";
import TextView from "@/components/TextEditor/TextView";
import TiltedCard from "@/components/TiltedCard/TiltedCard";

export type HobbiesData = Awaited<ReturnType<typeof getHobbies>>;

type HobbiesContentProps = {
    data: HobbiesData;
};

export function HobbiesContent(props: HobbiesContentProps) {
    const editor = useEditor();

    return (
        <section class={styles.hobbies_container}>
            <Editable
                class={styles.hobbies_title}
                field={{
                    section: "hobbies",
                    key: "title",
                    label: "Hobbies Title",
                    type: "text",
                }}
            >
                <h2>{props.data.title}</h2>
            </Editable>

            <For each={props.data.items}>
                {(hobby) => {
                    const picture = () => editor?.getPreview("hobbies", "picture", hobby.id) || hobby.picture;

                    return (
                        <div class={styles.hobby}>
                            {editor ? (
                                <div class={styles.collection_editable_card}>
                                    <Editable
                                        field={{
                                            section: "hobbies",
                                            recordId: hobby.id,
                                            key: "picture",
                                            label: "Hobby Image",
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
                                            <StorageImage path={picture()} alt={hobby.title} class={styles.collection_editable_image} loading="lazy" />
                                        </Show>
                                    </Editable>

                                    <Editable
                                        field={{
                                            section: "hobbies",
                                            recordId: hobby.id,
                                            key: "title",
                                            label: "Hobby Record Title",
                                            type: "text",
                                        }}
                                    >
                                        <h3>{hobby.title || "Untitled Hobby"}</h3>
                                    </Editable>
                                </div>
                            ) : (
                                <TiltedCard
                                    imageSrc={hobby.picture}
                                    overlayContent={
                                        <div class={styles.overlay}>
                                            <h3>{hobby.title}</h3>
                                        </div>
                                    }
                                    captionText={hobby.title}
                                />
                            )}

                            <Editable
                                field={{
                                    section: "hobbies",
                                    recordId: hobby.id,
                                    key: "description",
                                    label: "Hobby Description",
                                    type: "richtext",
                                }}
                            >
                                <div data-color-mode="light">
                                    <TextView html={hobby.description || (editor ? "<p>Enter description</p>" : "")} />
                                </div>
                            </Editable>

                            {editor && (
                                <button type="button" class={styles.collection_remove} disabled={editor.busy()} onClick={() => editor.removeItem("hobbies", hobby.id)}>
                                    <i class="fa-solid fa-trash" />
                                    Remove
                                </button>
                            )}
                        </div>
                    );
                }}
            </For>

            {editor && (
                <button type="button" class={styles.collection_add} disabled={editor.busy()} onClick={() => editor.addItem("hobbies")}>
                    <i class="fa-solid fa-plus" />
                    Add Hobby
                </button>
            )}
        </section>
    );
}

export default function Hobbies() {
    const hobbies = createMemo(() => getHobbies());

    return (
        <Loading fallback={null}>
            <HobbiesContent data={hobbies()} />
        </Loading>
    );
}
