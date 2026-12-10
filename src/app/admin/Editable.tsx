/* eslint-disable jsx-a11y/prefer-tag-over-role */

import { useEditor, type EditorField } from "./EditorContext";
import type { JSX } from "@solidjs/web";
import styles from "./admin.module.css";

type EditableProps = {
    field: EditorField;
    children: JSX.Element;
    class?: string;
};

export default function Editable(props: EditableProps) {
    const editor = useEditor();

    if (!editor) {
        return props.children;
    }

    const isSelected = () => {
        const selected = editor.selected();

        return selected?.section === props.field.section && selected?.key === props.field.key && selected?.recordId === props.field.recordId;
    };

    function select(event: Event) {
        event.preventDefault();
        event.stopPropagation();

        editor!.select(props.field);
    }

    return (
        <div
            class={{
                [styles.editable]: true,
                [styles.selected]: isSelected(),
                ...(props.class ? { [props.class]: true } : {}),
            }}
            role="button"
            tabindex={0}
            aria-label={`Edit ${props.field.label}`}
            aria-pressed={isSelected() ? "true" : "false"}
            onClick={select}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    select(event);
                }
            }}
        >
            <span class={styles.editableLabel}>{props.field.label}</span>

            {props.children}
        </div>
    );
}
