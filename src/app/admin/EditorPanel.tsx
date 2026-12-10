import { useRequiredEditor } from "./EditorContext";
import { getStorageUrl } from "@/lib/storage";
import { Match, Show, Switch } from "solid-js";
import type { Social } from "@/tables";
import styles from "./admin.module.css";
import FileEditor from "@/components/Editor/FileEditor";
import ImageEditor from "@/components/Editor/ImageEditor";
import SocialEditor from "@/components/Editor/SocialEditor";
import RichTextEditor from "@/components/Editor/TextEditor";

export default function EditorPanel() {
    const editor = useRequiredEditor();

    return (
        <Show
            when={editor.selected()}
            fallback={
                <div class={styles.editorEmpty}>
                    <p>Select an element in the preview to edit it.</p>
                </div>
            }
        >
            {(selected) => {
                const field = () => selected();

                const imageOptions = () => {
                    const current = field();

                    return current.type === "image" ? current.imageOptions : undefined;
                };

                const value = () => editor.getField(field().section, field().key, field().recordId);

                const stringValue = () => {
                    const current = value();

                    return typeof current === "string" ? current : "";
                };

                const fileSource = () => editor.getPreview(field().section, field().key, field().recordId) || getStorageUrl(stringValue());

                function updateValue(value: string | Social[]) {
                    editor.updateField(field().section, field().key, value, field().recordId);
                }

                function replaceFile(file: File) {
                    editor.replaceFile(field().section, field().key, file, field().recordId);
                }

                return (
                    <>
                        <div class={styles.editorHeader}>
                            <span>{field().section}</span>
                            <h2>{field().label}</h2>
                        </div>

                        <div class={styles.editorBody}>
                            <Switch>
                                <Match when={field().type === "text"}>
                                    <label class={styles.formGroup}>
                                        <span>{field().label}</span>

                                        <input type="text" value={stringValue()} onInput={(event) => updateValue(event.currentTarget.value)} />
                                    </label>
                                </Match>

                                <Match when={field().type === "richtext"}>
                                    <RichTextEditor value={stringValue()} onChange={updateValue} placeholder={`Enter ${field().label.toLowerCase()}...`} />
                                </Match>

                                <Match when={field().type === "image"}>
                                    <ImageEditor
                                        src={fileSource()}
                                        maxWidth={imageOptions()?.maxWidth}
                                        maxHeight={imageOptions()?.maxHeight}
                                        quality={imageOptions()?.quality}
                                        onChange={replaceFile}
                                        onProcessingChange={editor.setProcessing}
                                    />
                                </Match>

                                <Match when={field().type === "file"}>
                                    <FileEditor
                                        src={fileSource()}
                                        pending={!!editor.getPendingFile(field().section, field().key, field().recordId)}
                                        label={field().label.toLowerCase()}
                                        accept="application/pdf"
                                        onChange={replaceFile}
                                    />
                                </Match>

                                <Match when={field().type === "social"}>
                                    <SocialEditor value={value() as Social[]} onChange={updateValue} />
                                </Match>
                            </Switch>
                        </div>
                    </>
                );
            }}
        </Show>
    );
}
