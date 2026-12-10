import { Show } from "solid-js";
import styles from "@/app/admin/admin.module.css";

type Props = {
    src: string;
    pending?: boolean;
    label?: string;
    accept?: string;
    onChange: (file: File) => void;
};

export default function FileEditor(props: Props) {
    let fileInput: HTMLInputElement | undefined;

    return (
        <>
            <div class={styles.filePreview}>
                <i class="fa-solid fa-file-pdf" />

                <span>{props.pending ? `New ${props.label ?? "file"} selected` : props.src ? `Current ${props.label ?? "file"}` : `No ${props.label ?? "file"} uploaded`}</span>
            </div>

            <Show when={props.src}>
                {(url) => (
                    <a href={url()} target="_blank" rel="noopener noreferrer" class={styles.secondaryButton}>
                        View {props.label ?? "file"}
                    </a>
                )}
            </Show>

            <input
                ref={(element) => {
                    fileInput = element;
                }}
                type="file"
                accept={props.accept ?? "application/pdf"}
                hidden
                onChange={(event) => {
                    const file = event.currentTarget.files?.[0];

                    if (file) props.onChange(file);

                    event.currentTarget.value = "";
                }}
            />

            <button type="button" class={styles.secondaryButton} onClick={() => fileInput?.click()}>
                <i class="fa-solid fa-upload" />
                Replace {props.label ?? "file"}
            </button>
        </>
    );
}
