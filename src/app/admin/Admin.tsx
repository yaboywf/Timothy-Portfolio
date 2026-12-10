import { EditorProvider, useRequiredEditor } from "./EditorContext";
import { AboutContent } from "@/app/content/About";
import { EducationContent } from "@/app/content/Education";
import { HeroContent } from "@/app/content/Hero";
import { HobbiesContent } from "@/app/content/Hobbies";
import { ProjectsContent } from "@/app/content/Project";
import { WorkContent } from "@/app/content/Work";
import { getPortfolio } from "@/data/portfolio";
import { createMemo, Loading, Show } from "solid-js";
import styles from "./admin.module.css";
import EditorPanel from "./EditorPanel";

function AdminWorkspace() {
    const editor = useRequiredEditor();

    const saveStatus = createMemo(() => {
        if (editor.saving()) return "Saving changes...";
        if (editor.processing()) return "Optimising image...";
        if (editor.dirty()) return "Unsaved changes";

        return "All changes saved";
    });

    return (
        <div class={styles.workspace}>
            <header class={styles.toolbar}>
                <div class={styles.toolbarTitle}>
                    <h1>Portfolio Editor</h1>

                    <span class={styles.saveStatus}>{saveStatus()}</span>
                </div>

                <div class={styles.toolbarActions}>
                    <a href="/" target="_blank" rel="noopener noreferrer" class={styles.toolbarButton}>
                        <i class="fa-regular fa-arrow-up-right-from-square" />
                        View Portfolio
                    </a>

                    <form action="/api/auth/logout" method="post">
                        <button type="submit" class={styles.toolbarButton} disabled={editor.busy()}>
                            <i class="fa-regular fa-right-from-bracket" />
                            Sign Out
                        </button>
                    </form>
                </div>
            </header>

            <div class={styles.panels}>
                <div class={styles.previewPanel}>
                    <div class={styles.previewViewport} inert={editor.busy()}>
                        <main>
                            <HeroContent data={editor.data().hero} />
                            <AboutContent data={editor.data().about} />
                            <ProjectsContent data={editor.data().projects} />
                            <EducationContent data={editor.data().education} />
                            <WorkContent data={editor.data().work} />
                            <HobbiesContent data={editor.data().hobbies} />
                        </main>
                    </div>
                </div>

                <div class={styles.editorContainer}>
                    <div class={styles.editorContent} inert={editor.saving()}>
                        <EditorPanel />
                    </div>

                    <Show when={editor.error()}>
                        <div class={styles.saveError} role="alert">
                            <i class="fa-solid fa-circle-exclamation" />
                            <span>{editor.error()}</span>
                        </div>
                    </Show>

                    <footer class={styles.editorFooter}>
                        <button type="button" class={styles.discardButton} disabled={!editor.dirty() || editor.busy()} onClick={() => editor.discard()}>
                            Discard
                        </button>

                        <button type="button" class={styles.saveButton} disabled={!editor.dirty() || editor.busy()} onClick={() => void editor.save()}>
                            <Show when={editor.saving()} fallback="Save Changes">
                                <i class="fa-solid fa-spinner fa-spin" />
                                Saving...
                            </Show>
                        </button>
                    </footer>
                </div>
            </div>
        </div>
    );
}

export default function Admin() {
    const portfolio = createMemo(() => getPortfolio());

    return (
        <Loading fallback={<p>Loading portfolio editor...</p>}>
            <EditorProvider data={portfolio()}>
                <AdminWorkspace />
            </EditorProvider>
        </Loading>
    );
}
