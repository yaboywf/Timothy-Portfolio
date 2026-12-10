import { Editor } from "@tiptap/core";
import { FontSize, TextStyle, FontFamily } from "@tiptap/extension-text-style";
import { createSignal, createMemo, createEffect, onSettled, Show } from "solid-js";
import styles from "./TextEditor.module.css";
import Color from "@tiptap/extension-color";
import Placeholder from "@tiptap/extension-placeholder";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TextAlign from "@tiptap/extension-text-align";
import StarterKit from "@tiptap/starter-kit";

type Props = {
    value: string;
    onChangeAction?: (html: string) => void;
    onChange?: (html: string) => void;
    placeholder?: string;
    class?: string;
};

export default function TextEditor(props: Props) {
    let elementRef: HTMLDivElement | undefined;

    const [editor, setEditor] = createSignal<Editor | null>(null);
    const [revision, setRevision] = createSignal(0);

    onSettled(() => {
        if (!elementRef) return;

        const instance = new Editor({
            element: elementRef,

            extensions: [
                StarterKit.configure({
                    link: {
                        openOnClick: false,
                    },
                }),

                Placeholder.configure({
                    placeholder: () => props.placeholder ?? "Placeholder",
                }),

                TextStyle,
                FontSize,
                FontFamily,
                Color,

                TextAlign.configure({
                    types: ["heading", "paragraph"],
                }),

                Superscript,
                Subscript,
            ],

            content: props.value,

            onUpdate: ({ editor }) => {
                const callback = props.onChangeAction ?? props.onChange;

                callback?.(editor.getHTML());
            },

            onTransaction: () => {
                setRevision((current) => current + 1);
            },
        });

        setEditor(instance);

        return () => {
            instance.destroy();
        };
    });

    createEffect(
        () => ({
            instance: editor(),
            value: props.value || "",
        }),
        ({ instance, value }) => {
            if (!instance) return;

            if (instance.getHTML() !== value) {
                instance.commands.setContent(value, {
                    emitUpdate: false,
                });
            }
        },
    );

    const editorState = createMemo(() => {
        revision();

        const instance = editor();
        const attributes = instance?.getAttributes("textStyle");

        return {
            fontFamily: attributes?.fontFamily ?? "",
            fontSize: attributes?.fontSize ?? "",

            isList: instance?.isActive("bulletList") || instance?.isActive("orderedList") || false,

            heading: instance?.isActive("heading", { level: 1 })
                ? "h1"
                : instance?.isActive("heading", { level: 2 })
                  ? "h2"
                  : instance?.isActive("heading", { level: 3 })
                    ? "h3"
                    : "paragraph",
        };
    });

    const isActive = (name: string | Record<string, unknown>, attributes?: Record<string, unknown>) => {
        revision();

        const instance = editor();

        if (!instance) return false;

        return typeof name === "string" ? instance.isActive(name, attributes) : instance.isActive(name);
    };

    const addLink = () => {
        const url = window.prompt("Enter link URL");

        if (!url) return;

        editor()?.chain().focus().setLink({ href: url }).run();
    };

    return (
        <div class={`${styles.editor}${props.class ? ` ${props.class}` : ""}`}>
            <Show when={editor()}>
                <div class={styles.toolbar}>
                    <div class={styles.container}>
                        <i class="fa-regular fa-heading"></i>
                        <select
                            aria-label="Heading"
                            value={editorState().heading}
                            onChange={(event) => {
                                const value = event.currentTarget.value;
                                const command = editor()?.chain().focus();

                                if (!command) return;

                                if (value === "paragraph") {
                                    command.setParagraph().run();
                                    return;
                                }

                                command
                                    .setHeading({
                                        level: Number(value.slice(1)) as 1 | 2 | 3,
                                    })
                                    .run();
                            }}
                        >
                            <option value="paragraph">Normal text</option>
                            <option value="h1">Heading 1</option>
                            <option value="h2">Heading 2</option>
                            <option value="h3">Heading 3</option>
                        </select>
                    </div>

                    <div class={styles.container}>
                        <i class="fa-regular fa-font"></i>
                        <select
                            aria-label="Font family"
                            value={editorState().fontFamily}
                            onChange={(event) => editor()?.chain().focus().setFontFamily(event.currentTarget.value).run()}
                        >
                            <option value="" hidden>
                                Font family
                            </option>
                            <option value="'Geist', sans-serif">Geist</option>
                            <option value="Arial, sans-serif">Arial</option>
                            <option value="Georgia, serif">Georgia</option>
                            <option value="'Times New Roman', serif">Times New Roman</option>
                            <option value="'Courier New', monospace">Courier New</option>
                        </select>
                    </div>

                    <div class={styles.container}>
                        <i class="fa-regular fa-text-size"></i>
                        <select aria-label="Font size" value={editorState().fontSize} onChange={(event) => editor()?.chain().focus().setFontSize(event.currentTarget.value).run()}>
                            <option value="" hidden>
                                Font size
                            </option>
                            <option value="12px">12 px</option>
                            <option value="14px">14 px</option>
                            <option value="16px">16 px</option>
                            <option value="18px">18 px</option>
                            <option value="20px">20 px</option>
                        </select>
                    </div>

                    <button
                        type="button"
                        aria-label="Bold"
                        aria-pressed={isActive("bold") ? "true" : "false"}
                        class={isActive("bold") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleBold().run()}
                    >
                        <i class="fa-regular fa-bold"></i>
                    </button>

                    <button
                        type="button"
                        aria-label="Italic"
                        aria-pressed={isActive("italic") ? "true" : "false"}
                        class={isActive("italic") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleItalic().run()}
                    >
                        <i class="fa-regular fa-italic"></i>
                    </button>

                    <button
                        type="button"
                        aria-label="Underline"
                        aria-pressed={isActive("underline") ? "true" : "false"}
                        class={isActive("underline") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleUnderline().run()}
                    >
                        <i class="fa-regular fa-underline"></i>
                    </button>

                    <button
                        type="button"
                        aria-label="Strikethough"
                        aria-pressed={isActive("strike") ? "true" : "false"}
                        class={isActive("strike") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleStrike().run()}
                    >
                        <i class="fa-regular fa-strikethrough"></i>
                    </button>

                    <button
                        type="button"
                        aria-label="Superscript"
                        aria-pressed={isActive("superscript") ? "true" : "false"}
                        class={isActive("superscript") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleSuperscript().run()}
                    >
                        <i class="fa-regular fa-superscript"></i>
                    </button>

                    <button
                        type="button"
                        aria-label="Subscript"
                        aria-pressed={isActive("subscript") ? "true" : "false"}
                        class={isActive("subscript") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleSubscript().run()}
                    >
                        <i class="fa-regular fa-subscript"></i>
                    </button>

                    <button type="button" aria-label="Horizontal Line" onClick={() => editor()?.chain().focus().setHorizontalRule().run()}>
                        <i class="fa-regular fa-horizontal-line" />
                    </button>

                    <button
                        type="button"
                        aria-label="Blockquote"
                        aria-pressed={isActive("blockquote") ? "true" : "false"}
                        class={isActive("blockquote") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleBlockquote().run()}
                    >
                        <i class="fa-solid fa-quote-left" />
                    </button>

                    <div class={styles.divider}></div>

                    <input
                        class={styles.color_picker}
                        type="color"
                        aria-label="Text Color"
                        onChange={(event) => editor()?.chain().focus().setColor(event.currentTarget.value).run()}
                    />

                    <div class={styles.divider}></div>

                    <button type="button" aria-label="Add Link" onClick={addLink}>
                        <i class="fa-regular fa-link"></i>
                    </button>

                    <button type="button" aria-label="Remove Link" onClick={() => editor()?.chain().focus().unsetLink().run()}>
                        <i class="fa-regular fa-link-slash"></i>
                    </button>

                    <div class={styles.divider} />

                    <button
                        type="button"
                        aria-label="Bullet List"
                        aria-pressed={isActive("bulletList") ? "true" : "false"}
                        class={isActive("bulletList") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleBulletList().run()}
                    >
                        <i class="fa-regular fa-list-ul" />
                    </button>

                    <button
                        type="button"
                        aria-label="Ordered List"
                        aria-pressed={isActive("orderedList") ? "true" : "false"}
                        class={isActive("orderedList") ? "active" : ""}
                        onClick={() => editor()?.chain().focus().toggleOrderedList().run()}
                    >
                        <i class="fa-regular fa-list-ol" />
                    </button>

                    <Show when={editorState().isList}>
                        <button type="button" aria-label="Indent" onClick={() => editor()?.chain().focus().sinkListItem("listItem").run()}>
                            <i class="fa-regular fa-indent" />
                        </button>

                        <button type="button" aria-label="Outdent" onClick={() => editor()?.chain().focus().liftListItem("listItem").run()}>
                            <i class="fa-regular fa-outdent" />
                        </button>
                    </Show>

                    <div class={styles.divider} />

                    <button
                        type="button"
                        aria-label="Text Align Left"
                        aria-pressed={isActive({ textAlign: "left" }) ? "true" : "false"}
                        class={isActive({ textAlign: "left" }) ? "active" : ""}
                        onClick={() => editor()?.chain().focus().setTextAlign("left").run()}
                    >
                        <i class="fa-regular fa-align-left"></i>
                    </button>

                    <button
                        type="button"
                        aria-label="Text Align Center"
                        aria-pressed={isActive({ textAlign: "center" }) ? "true" : "false"}
                        class={isActive({ textAlign: "center" }) ? "active" : ""}
                        onClick={() => editor()?.chain().focus().setTextAlign("center").run()}
                    >
                        <i class="fa-regular fa-align-center"></i>
                    </button>

                    <button
                        type="button"
                        aria-label="Text Align Right"
                        aria-pressed={isActive({ textAlign: "right" }) ? "true" : "false"}
                        class={isActive({ textAlign: "right" }) ? "active" : ""}
                        onClick={() => editor()?.chain().focus().setTextAlign("right").run()}
                    >
                        <i class="fa-regular fa-align-right"></i>
                    </button>

                    <div class={styles.divider}></div>

                    <button type="button" aria-label="Undo" onClick={() => editor()?.chain().focus().undo().run()}>
                        <i class="fa-regular fa-arrow-rotate-left"></i>
                    </button>

                    <button type="button" aria-label="Redo" onClick={() => editor()?.chain().focus().redo().run()}>
                        <i class="fa-regular fa-arrow-rotate-right"></i>
                    </button>
                </div>
            </Show>

            <div
                ref={(element) => {
                    elementRef = element;
                }}
                class={styles.editor_content}
            />
        </div>
    );
}
