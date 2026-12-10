import { HydrationScript, NoHydration } from "@solidjs/web";
import type { JSX } from "@solidjs/web";

type DocumentProps = {
    children: JSX.Element;
};

export default function Document(props: DocumentProps) {
    return (
        <html lang="en">
            <NoHydration>
                <head>
                    <meta charset="UTF-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                    <meta name="description" content="Timothy Ho's Portfolio" />

                    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
                    <link rel="apple-touch-icon" href="/images/apple-touch-icon.png" />

                    <meta name="google-site-verification" content="MBRAuFGSho50iCG4bGtJvFtaIf6vyxR0Y1QELHeGwSE" />

                    <meta property="og:title" content="Timothy Ho's Portfolio" />
                    <meta property="og:description" content="Timothy Ho's Portfolio" />
                    <meta property="og:image" content="https://timothyho.pages.dev/apple-touch-icon.png" />
                    <meta property="og:image:width" content="1200" />
                    <meta property="og:image:height" content="630" />
                    <meta property="og:image:alt" content="Timothy Ho's Portfolio Banner" />
                    <meta property="og:type" content="website" />
                    <meta property="og:locale" content="en_SG" />
                    <meta property="og:url" content="https://timothyho.pages.dev" />

                    <meta name="twitter:card" content="summary_large_image" />
                    <meta name="twitter:title" content="Timothy Ho's Portfolio" />
                    <meta name="twitter:description" content="Timothy Ho's Portfolio" />
                    <meta name="twitter:image" content="https://timothyho.pages.dev/apple-touch-icon.png" />

                    <meta name="referrer" content="strict-origin-when-cross-origin" />

                    <title>Timothy Ho</title>

                    <HydrationScript />
                </head>
            </NoHydration>

            <body>{props.children}</body>
        </html>
    );
}
