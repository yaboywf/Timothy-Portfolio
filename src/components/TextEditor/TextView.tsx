import styles from "./TextEditor.module.css";

type RichTextContentProps = {
    html?: string | null;
    className?: string;
};

export default function TextView(props: RichTextContentProps) {
    return <div class={`${styles.editor_content} ${props.className ?? ""}`.trim()} innerHTML={props.html ?? ""} />;
}
