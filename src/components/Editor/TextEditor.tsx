import TextEditor from "@/components/TextEditor/TextEditor";

type Props = {
    value: string;
    onChange: (content: string) => void;
    placeholder?: string;
};

export default function RichTextEditor(props: Props) {
    return (
        <TextEditor
            value={props.value}
            onChangeAction={props.onChange}
            placeholder={props.placeholder ?? "Enter content..."}
        />
    );
}