import { varlockVitePlugin } from "@varlock/vite-integration";
import { visualizer } from "rollup-plugin-visualizer";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vite-plus";
import type {} from "@yaboywf/font-subsetter/vite";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
    fmt: {
        printWidth: 180,
        tabWidth: 4,
        singleQuote: false,
        semi: true,
        trailingComma: "all",
        sortPackageJson: false,
        sortImports: {
            groups: ["value-named-import", "type-import", "value-named-default-import", "value-default-import", "side_effect", "unknown"],
            newlinesBetween: false,
            order: "asc",
        },
    },

    lint: {
        plugins: ["oxc", "typescript", "unicorn", "jsx-a11y"],
        jsPlugins: [
            {
                name: "vite-plus",
                specifier: "vite-plus/oxlint-plugin",
            },
        ],
        categories: {
            correctness: "warn",
        },
        ignorePatterns: ["dist/**", "coverage/**", "node_modules/**"],
        rules: {
            "no-unused-vars": "error",
            "no-unused-expressions": "error",
            "no-var": "error",
            "prefer-const": "error",

            "typescript/no-explicit-any": "error",
            "typescript/ban-ts-comment": "error",
            "typescript/no-non-null-asserted-optional-chain": "error",
            "typescript/consistent-type-imports": [
                "error",
                {
                    prefer: "type-imports",
                    fixStyle: "separate-type-imports",
                },
            ],

            "vite-plus/prefer-vite-plus-imports": "error",
        },
        overrides: [
            {
                files: ["src/**/*.{jsx,tsx}"],
                rules: {
                    "jsx-a11y/heading-has-content": "error",
                    "jsx-a11y/anchor-has-content": "error",
                    "jsx-a11y/anchor-is-valid": "error",
                    "jsx-a11y/alt-text": "error",
                    "jsx-a11y/click-events-have-key-events": "error",
                    "jsx-a11y/no-static-element-interactions": "error",
                    "jsx-a11y/interactive-supports-focus": "error",
                    "jsx-a11y/control-has-associated-label": "warn",
                },
            },
        ],
        options: {
            typeAware: true,
            typeCheck: true,
        },
    },

    plugins: [
        varlockVitePlugin({
            ssrInjectMode: "init-only",
        }),

        solid({
            start: {
                renderMode: "stream",
                middleware: "./src/middleware.ts",
            },
            ssr: true,
            serverFunctions: true,
        }),

        visualizer({
            filename: "stats.html",
            open: false,
            gzipSize: true,
            brotliSize: true,
        }),

        VitePWA({
            injectRegister: "inline",
            registerType: "autoUpdate",
            workbox: {
                globPatterns: ["**/*.{js,css,html,ico,png,jpg,jpeg,svg,webp,woff,woff2,ttf}"],
                globIgnores: [
                    "**/Admin-*.js",
                    "**/Admin-*.css",
                    "**/Login-*.js",
                    "**/Login-*.css",
                    "**/layout-*.js",
                    "**/supabase-*.js",
                    "**/stats.html",
                    "**/webfonts/solid.ttf",
                    "**/webfonts/regular.ttf",
                    "**/webfonts/brands.ttf",
                ],
                runtimeCaching: [
                    {
                        urlPattern: ({ url, request }) =>
                            request.method === "GET" && url.origin === "https://dqmldihyiupobespwasu.supabase.co" && url.pathname === "/rest/v1/General",

                        handler: "NetworkFirst",

                        options: {
                            cacheName: "supabase-general",
                            networkTimeoutSeconds: 3,

                            cacheableResponse: {
                                statuses: [0, 200],
                            },

                            expiration: {
                                maxEntries: 10,
                                maxAgeSeconds: 60 * 60 * 24 * 30,
                            },
                        },
                    },
                ],
            },
        }),
    ],

    resolve: {
        tsconfigPaths: true,
    },

    fontSubset: {
        scanDirs: ["src", "public"],

        outputDirectory: "public/webfonts",

        cssDirectory: "src/styles",

        extensions: [".js", ".jsx", ".ts", ".tsx", ".css", ".scss", ".html"],

        fonts: ["brands", "regular"],

        outputs: {
            solid: "solid-subset.woff2",
            regular: "regular-subset.woff2",
            brands: "brands-subset.woff2",
        },

        include: ["regular:fa-code", "regular:fa-server", "regular:fa-database", "regular:fa-mobile", "regular:fa-gamepad", "regular:fa-infinity"],
    },

    build: {
        emitAssets: true,
    },

    ssr: {
        external: ["cloudflare:workers"],
        noExternal: ["@yaboywf/font-subsetter"],
    },
});
