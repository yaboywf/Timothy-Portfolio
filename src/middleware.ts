import "@varlock/cloudflare-integration/init";
import { login, callback, logout, getSession, redirect } from "@/lib/auth";
import type { StartMiddleware } from "@solidjs/vite-plugin";

const middleware: StartMiddleware = async (event, next) => {
    const request = event.request;
    const { pathname } = new URL(request.url);

    switch (pathname) {
        case "/api/auth/login":
            return request.method === "GET" ? login() : new Response(null, { status: 405 });

        case "/api/auth/login/callback":
            return request.method === "GET" ? callback(request) : new Response(null, { status: 405 });

        case "/api/auth/logout":
            return request.method === "POST" ? logout(request) : new Response(null, { status: 405 });

        case "/login":
        case "/admin": {
            event.response.headers.set("Cache-Control", "private, no-store");

            const session = await getSession(request);

            if (pathname === "/login" && session) {
                return redirect("/admin");
            }

            if (pathname === "/admin" && !session) {
                return redirect("/login");
            }

            return next();
        }

        default:
            return next();
    }
};

export default middleware;
