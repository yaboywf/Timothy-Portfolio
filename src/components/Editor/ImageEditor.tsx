import { optimiseImage } from "@/lib/image";
import { createSignal, Show } from "solid-js";
import styles from "@/app/admin/admin.module.css";

type Props = {
    src: string;
    onChange: (file: File) => void;
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    onProcessingChange?: (processing: boolean) => void;
};

export default function ImageEditor(props: Props) {
    const [processing, setProcessing] = createSignal(false);
    const [error, setError] = createSignal("");

    let fileInput: HTMLInputElement | undefined;

    async function handleFile(file?: File) {
        if (!file || processing()) return;

        setProcessing(true);
        props.onProcessingChange?.(true);
        setError("");

        try {
            const optimised = await optimiseImage(file, {
                maxWidth: props.maxWidth,
                maxHeight: props.maxHeight,
                quality: props.quality,
            });

            props.onChange(optimised);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Unable to process image");
        } finally {
            setProcessing(false);
            props.onProcessingChange?.(false);
        }
    }

    return (
        <>
            <div class={styles.imagePreview}>
                <Show when={props.src} fallback={<p>No image selected</p>}>
                    {(src) => <img src={src()} alt="preview" />}
                </Show>
            </div>

            <input
                ref={(element) => {
                    fileInput = element;
                }}
                type="file"
                accept="image/*"
                hidden
                disabled={processing()}
                onChange={(event) => {
                    const file = event.currentTarget.files?.[0];

                    event.currentTarget.value = "";

                    void handleFile(file);
                }}
            />

            <button type="button" class={styles.secondaryButton} disabled={processing()} onClick={() => fileInput?.click()}>
                <Show
                    when={processing()}
                    fallback={
                        <>
                            <i class="fa-solid fa-upload" />
                            Replace image
                        </>
                    }
                >
                    <i class="fa-solid fa-spinner fa-spin" />
                    Optimising image...
                </Show>
            </button>

            <Show when={error()}>
                <p class={styles.editorError} role="alert">
                    {error()}
                </p>
            </Show>

            <p class={styles.editorHint}>Images are automatically optimised before saving.</p>
        </>
    );
}
