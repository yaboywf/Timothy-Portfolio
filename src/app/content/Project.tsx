import { useEditor } from "@/app/admin/EditorContext";
import { StorageImage } from "@/components/Image/StorageImage";
import { getProjects } from "@/data/project";
import { createMemo, For, Loading, Show } from "solid-js";
import CardSwap, { Card } from "@/components/CardSwap/CardSwap";
import Editable from "@/app/admin/Editable";
import styles from "@/app/content/content.module.css";
import TextView from "@/components/TextEditor/TextView";

export type ProjectsData = Awaited<ReturnType<typeof getProjects>>;

type ProjectsContentProps = {
    data: ProjectsData;
};

export function ProjectsContent(props: ProjectsContentProps) {
    const editor = useEditor();

    if (editor) {
        return (
            <section class={styles.projects_editor}>
                <div class={styles.projects_heading}>
                    <Editable
                        field={{
                            section: "projects",
                            key: "title",
                            label: "Project Title",
                            type: "text",
                        }}
                    >
                        <h2>{props.data.title}</h2>
                    </Editable>

                    <Editable
                        field={{
                            section: "projects",
                            key: "subtitle",
                            label: "Project Subtitle",
                            type: "text",
                        }}
                    >
                        <p>{props.data.subtitle}</p>
                    </Editable>
                </div>

                <For each={props.data.items}>
                    {(project) => {
                        const picture = () => editor.getPreview("projects", "picture", project.id) || project.picture;

                        return (
                            <div class={styles.projects_record}>
                                <Editable
                                    class={styles.projects_record_title}
                                    field={{
                                        section: "projects",
                                        recordId: project.id,
                                        key: "title",
                                        label: "Project Record Title",
                                        type: "text",
                                    }}
                                >
                                    <h3>{project.title || "Untitled Project"}</h3>
                                </Editable>

                                <Editable
                                    field={{
                                        section: "projects",
                                        recordId: project.id,
                                        key: "picture",
                                        label: "Project Image",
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
                                        <StorageImage path={picture()} alt={project.title} class={styles.collection_editable_image} loading="lazy" />
                                    </Show>
                                </Editable>

                                <div class={styles.projects_details}>
                                    <Editable
                                        field={{
                                            section: "projects",
                                            recordId: project.id,
                                            key: "description",
                                            label: "Project Description",
                                            type: "richtext",
                                        }}
                                    >
                                        <div data-color-mode="light">
                                            <TextView html={project.description || "<p>Enter description</p>"} />
                                        </div>
                                    </Editable>

                                    <button type="button" class={styles.collection_remove} disabled={editor.busy()} onClick={() => editor.removeItem("projects", project.id)}>
                                        <i class="fa-solid fa-trash" />
                                        Remove
                                    </button>
                                </div>
                            </div>
                        );
                    }}
                </For>

                <button type="button" class={styles.collection_add} disabled={editor.busy()} onClick={() => editor.addItem("projects")}>
                    <i class="fa-solid fa-plus" />
                    Add Project
                </button>
            </section>
        );
    }

    return (
        <section class={styles.card_container}>
            <h2 class={styles.title}>{props.data.title}</h2>

            <p class={styles.subtitle}>{props.data.subtitle}</p>

            <Show when={props.data.items.length > 0}>
                <CardSwap cardDistance={60} verticalDistance={70} delay={10000} pauseOnHover={false}>
                    <For each={props.data.items}>
                        {(project) => (
                            <Card class={styles.card}>
                                <h3>{project.title}</h3>

                                <div data-color-mode="light">
                                    <StorageImage path={project.picture} alt={project.title} class={styles.image} loading="lazy" />

                                    <TextView html={project.description ?? ""} />
                                </div>
                            </Card>
                        )}
                    </For>
                </CardSwap>
            </Show>
        </section>
    );
}

export default function Projects() {
    const projects = createMemo(() => getProjects());

    return (
        <Loading fallback={null}>
            <ProjectsContent data={projects()} />
        </Loading>
    );
}
