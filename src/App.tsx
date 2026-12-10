import { getRequestEvent } from "@solidjs/web";
import { Errored, Switch, Match } from "solid-js";
import Admin from "@/app/admin/Admin";
import Portfolio from "@/app/content/Portfolio";
import Login from "@/app/login/Login";
import Privacy from "@/app/privacy/privacy";
import "@/styles/globals.css";
import "@/styles/icons.min.css";

function getPathname(): string {
    if (import.meta.env.SSR) {
        const event = getRequestEvent();

        return event ? new URL(event.request.url).pathname : "/";
    }

    return window.location.pathname;
}

export default function App() {
    const pathname = getPathname();

    return (
        <Errored
            fallback={(error) => {
                console.error(error);
                return <p>Something went wrong.</p>;
            }}
        >
            <Switch fallback={<h1>404 | Page Not Found</h1>}>
                <Match when={pathname === "/"}>
                    <Portfolio />
                </Match>

                <Match when={pathname === "/privacy"}>
                    <Privacy />
                </Match>

                <Match when={pathname === "/login"}>
                    <Login />
                </Match>

                <Match when={pathname === "/admin"}>
                    <Admin />
                </Match>
            </Switch>
        </Errored>
    );
}
