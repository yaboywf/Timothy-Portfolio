import sanitizeHtml from "sanitize-html";

export function sanitizeRichText(content: string): string {
    return sanitizeHtml(content, {
        allowedTags: [
            "p",
            "br",
            "strong",
            "b",
            "em",
            "i",
            "u",
            "s",
            "strike",
            "span",
            "sub",
            "sup",
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "ul",
            "ol",
            "li",
            "blockquote",
            "hr",
            "a",
            "pre",
            "code",
        ],
        allowedAttributes: {
            "*": ["style"],
            a: ["href", "target", "rel"],
            ol: ["start"],
        },
        allowedStyles: {
            "*": {
                color: [/^#[0-9a-fA-F]{3,8}$/, /^rgb\(\d+,\s*\d+,\s*\d+\)$/],
                "font-size": [/^\d+(\.\d+)?(px|pt|em|rem)$/],
                "font-family": [/^[a-zA-Z0-9\s,'"-]+$/],
                "text-align": [/^(left|right|center|justify)$/],
            },
        },
        allowedSchemes: ["http", "https", "mailto"],
        allowProtocolRelative: false,
    });
}
