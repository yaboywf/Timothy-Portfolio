import { omit, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { getStorageUrl } from "@/lib/storage";

export type StorageImageProps = JSX.IntrinsicElements["img"] & {
    path?: string;
};

export function StorageImage(props: StorageImageProps) {
    const imgProps = omit(props, "path", "src");

    return (
        <Show when={props.path}>
            {(path) => (
                <img
                    {...imgProps}
                    src={getStorageUrl(path())}
                    alt={imgProps.alt ?? ""}
                />
            )}
        </Show>
    );
}