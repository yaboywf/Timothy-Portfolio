import { savePortfolio, type getPortfolio } from "@/data/portfolio";
import { createContext, createSignal, createMemo, useContext, untrack, onSettled } from "solid-js";
import type { Project, Social } from "@/tables";
import type { JSX } from "@solidjs/web";

export type PortfolioData = Awaited<ReturnType<typeof getPortfolio>>;

export type EditorSection = keyof PortfolioData;

export type EditorKey<S extends EditorSection = EditorSection> = S extends EditorSection ? Exclude<Extract<keyof PortfolioData[S], string>, "items"> : never;

export type EditorType = "text" | "richtext" | "image" | "file" | "social";

export type CollectionSection = {
    [S in EditorSection]: PortfolioData[S] extends { items: Project[] } ? S : never;
}[EditorSection];

type ItemKey = "title" | "description" | "picture";

const COLLECTION_TYPES = {
    education: "Education",
    work: "Work",
    hobbies: "Hobby",
    projects: "Project",
} as const satisfies Record<string, Project["type"]>;

type FieldIdentity =
    | {
          [S in EditorSection]: {
              section: S;
              key: EditorKey<S>;
              recordId?: never;
          };
      }[EditorSection]
    | {
          section: CollectionSection;
          key: ItemKey;
          recordId: string;
      };

export type EditorField = FieldIdentity & {
    label: string;
} & (
        | {
              type: "image";
              imageOptions?: {
                  maxWidth?: number;
                  maxHeight?: number;
                  quality?: number;
              };
          }
        | {
              type: Exclude<EditorType, "image">;
          }
    );

type EditorProviderProps = {
    data: PortfolioData;
    children: JSX.Element;
};

type FileMap = Partial<Record<string, File>>;
type PreviewMap = Partial<Record<string, string>>;

function getFieldId(section: string, key: string, recordId?: string) {
    return recordId ? `${section}.${recordId}.${key}` : `${section}.${key}`;
}

function isCollectionSection(section: EditorSection): section is CollectionSection {
    return Object.hasOwn(COLLECTION_TYPES, section);
}

function serializeItem(item: Project) {
    return {
        id: item.id,
        title: item.title,
        description: item.description ?? "",
    };
}

function createEditor(initialData: PortfolioData) {
    const [savedData, setSavedData] = createSignal(initialData);
    const [data, setData] = createSignal(initialData);

    const [selected, setSelected] = createSignal<EditorField | null>(null);
    const [pendingFiles, setPendingFiles] = createSignal<FileMap>({});
    const [previews, setPreviews] = createSignal<PreviewMap>({});

    const [saving, setSaving] = createSignal(false);
    const [processing, setProcessing] = createSignal(false);
    const [error, setError] = createSignal("");

    const busy = createMemo(() => saving() || processing());

    const dirty = createMemo(() => JSON.stringify(data()) !== JSON.stringify(savedData()) || Object.keys(pendingFiles()).length > 0);

    function select(field: EditorField | null) {
        if (busy()) return;

        setSelected(field);
    }

    function getField<S extends EditorSection, K extends EditorKey<S>>(section: S, key: K): PortfolioData[S][K & keyof PortfolioData[S]];

    function getField(section: EditorSection, key: EditorKey | ItemKey, recordId: string | undefined): string | Social[] | null | undefined;

    function getField(section: EditorSection, key: EditorKey | ItemKey, recordId?: string) {
        if (recordId) {
            if (!isCollectionSection(section)) return undefined;

            const item = data()[section].items.find((item) => item.id === recordId);

            return item?.[key as ItemKey];
        }

        const current = data()[section];

        return current[key as keyof typeof current];
    }

    function updateField(section: EditorSection, key: EditorKey | ItemKey, value: string | Social[], recordId?: string) {
        if (saving()) return;

        if (recordId) {
            if (!isCollectionSection(section) || typeof value !== "string") {
                return;
            }

            setData((current) => ({
                ...current,
                [section]: {
                    ...current[section],
                    items: current[section].items.map((item) => (item.id === recordId ? { ...item, [key]: value } : item)),
                },
            }));
        } else {
            setData((current) => ({
                ...current,
                [section]: {
                    ...current[section],
                    [key]: value,
                },
            }));
        }

        setError("");
    }

    function getPendingFile(section: EditorSection, key: string, recordId?: string) {
        return pendingFiles()[getFieldId(section, key, recordId)];
    }

    function getPreview(section: EditorSection, key: string, recordId?: string) {
        return previews()[getFieldId(section, key, recordId)];
    }

    function replaceFile(section: EditorSection, key: string, file: File, recordId?: string) {
        if (saving()) return;

        if (recordId && (!isCollectionSection(section) || !data()[section].items.some((item) => item.id === recordId))) {
            return;
        }

        const id = getFieldId(section, key, recordId);
        const previous = previews()[id];
        const url = URL.createObjectURL(file);

        if (previous) {
            URL.revokeObjectURL(previous);
        }

        setPendingFiles((current) => ({
            ...current,
            [id]: file,
        }));

        setPreviews((current) => ({
            ...current,
            [id]: url,
        }));

        setError("");
    }

    function clearFile(id: string) {
        const url = previews()[id];

        if (url) {
            URL.revokeObjectURL(url);
        }

        setPendingFiles((current) => {
            const next = { ...current };

            delete next[id];

            return next;
        });

        setPreviews((current) => {
            const next = { ...current };

            delete next[id];

            return next;
        });
    }

    function clearFiles() {
        for (const url of Object.values(previews())) {
            if (url) URL.revokeObjectURL(url);
        }

        setPendingFiles({});
        setPreviews({});
    }

    function addItem(section: CollectionSection) {
        if (busy()) return;

        const item: Project = {
            id: crypto.randomUUID(),
            title: "",
            description: "",
            picture: "",
            type: COLLECTION_TYPES[section],
            created: new Date().toISOString(),
        };

        setData((current) => ({
            ...current,
            [section]: {
                ...current[section],
                items: [item, ...current[section].items],
            },
        }));

        setSelected({
            section,
            recordId: item.id,
            key: "title",
            label: `${COLLECTION_TYPES[section]} Record Title`,
            type: "text",
        });

        setError("");
    }

    function removeItem(section: CollectionSection, id: string) {
        if (busy()) return;

        setData((current) => ({
            ...current,
            [section]: {
                ...current[section],
                items: current[section].items.filter((item) => item.id !== id),
            },
        }));

        clearFile(getFieldId(section, "picture", id));

        const field = selected();

        if (field?.section === section && field.recordId === id) {
            setSelected(null);
        }

        setError("");
    }

    function discard() {
        if (busy()) return;

        setData(savedData());
        setSelected(null);
        clearFiles();
        setError("");
    }

    function commit(value: PortfolioData) {
        setSavedData(value);
        setData(value);
        clearFiles();

        const field = selected();

        if (field?.recordId && isCollectionSection(field.section) && !value[field.section].items.some((item) => item.id === field.recordId)) {
            setSelected(null);
        }
    }

    async function save() {
        if (busy() || !dirty()) return;

        setSaving(true);
        setError("");

        try {
            const current = data();
            const saved = savedData();
            const files = pendingFiles();
            const formData = new FormData();

            for (const section of Object.keys(current) as EditorSection[]) {
                const currentSection = current[section];
                const savedSection = saved[section];

                for (const [key, value] of Object.entries(currentSection)) {
                    if (key === "items") continue;

                    const previous = Object.entries(savedSection).find(([previousKey]) => previousKey === key)?.[1];

                    if (JSON.stringify(value) === JSON.stringify(previous)) {
                        continue;
                    }

                    formData.set(getFieldId(section, key), typeof value === "string" ? value : JSON.stringify(value));
                }

                if (!isCollectionSection(section)) continue;

                const savedItems = new Map(saved[section].items.map((item) => [item.id, item]));

                const currentItems = new Map(current[section].items.map((item) => [item.id, item]));

                const created = current[section].items.filter((item) => !savedItems.has(item.id)).map(serializeItem);

                const updated = current[section].items
                    .filter((item) => {
                        const previous = savedItems.get(item.id);

                        if (!previous) return false;

                        return item.title !== previous.title || item.description !== previous.description || !!files[getFieldId(section, "picture", item.id)];
                    })
                    .map(serializeItem);

                const deleted = saved[section].items.filter((item) => !currentItems.has(item.id)).map((item) => item.id);

                for (const item of [...created, ...updated]) {
                    if (!item.title.trim()) {
                        throw new Error(`${COLLECTION_TYPES[section]} record title is required`);
                    }
                }

                for (const item of created) {
                    if (!files[getFieldId(section, "picture", item.id)]) {
                        throw new Error(`Image required for ${item.title}`);
                    }
                }

                if (created.length || updated.length || deleted.length) {
                    formData.set(`${section}.changes`, JSON.stringify({ created, updated, deleted }));
                }
            }

            for (const [key, file] of Object.entries(files)) {
                if (file) {
                    formData.set(key, file);
                }
            }

            const result = await savePortfolio(formData);

            commit(result);
        } catch (error) {
            setError(error instanceof Error ? error.message : "Unable to save changes");
        } finally {
            setSaving(false);
        }
    }

    onSettled(() => {
        return () => {
            for (const url of Object.values(previews())) {
                if (url) URL.revokeObjectURL(url);
            }
        };
    });

    return {
        data,
        savedData,
        selected,
        select,
        dirty,
        pendingFiles,
        previews,
        saving,
        processing,
        setProcessing,
        busy,
        error,
        getField,
        updateField,
        getPendingFile,
        getPreview,
        replaceFile,
        addItem,
        removeItem,
        discard,
        commit,
        save,
    };
}

const EditorContext = createContext<ReturnType<typeof createEditor> | null>(null);

export function EditorProvider(props: EditorProviderProps) {
    const editor = createEditor(untrack(() => props.data));

    return <EditorContext value={editor}>{props.children}</EditorContext>;
}

export function useEditor() {
    return useContext(EditorContext);
}

export function useRequiredEditor() {
    const editor = useContext(EditorContext);

    if (!editor) {
        throw new Error("Component requires EditorProvider");
    }

    return editor;
}
