import { isAuthorisedUser } from "@/data/users";
import { getRequestEvent } from "@solidjs/web";
import { base64url, createRemoteJWKSet, jwtVerify, SignJWT } from "jose";
import { ENV } from "varlock/env";

const SESSION_COOKIE = "session";
const SESSION_DURATION = 60 * 60 * 24 * 5;
const OAUTH_DURATION = 60 * 10;

const OAUTH_COOKIES = {
    state: "oauth_state",
    nonce: "oauth_nonce",
    verifier: "oauth_verifier",
} as const;

const googleJWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export type Session = {
    sub: string;
    email: string;
};

function getCookie(request: Request, name: string): string | undefined {
    return request.headers
        .get("cookie")
        ?.split(";")
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith(`${name}=`))
        ?.slice(name.length + 1);
}

function setCookie(headers: Headers, name: string, value: string, maxAge: number) {
    headers.append(
        "Set-Cookie",
        [`${name}=${value}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAge}`, ...(new URL(ENV.APP_URL).protocol === "https:" ? ["Secure"] : [])].join("; "),
    );
}

function clearOAuthCookies(headers: Headers) {
    for (const name of Object.values(OAUTH_COOKIES)) {
        setCookie(headers, name, "", 0);
    }
}

export function redirect(destination: string, headers = new Headers()) {
    headers.set("Location", destination);
    headers.set("Cache-Control", "no-store");

    return new Response(null, {
        status: 303,
        headers,
    });
}

export async function getSession(request = getRequestEvent()?.request): Promise<Session | null> {
    if (!request) return null;

    const token = getCookie(request, SESSION_COOKIE);

    if (!token) return null;

    const origin = new URL(ENV.APP_URL).origin;
    const secret = new TextEncoder().encode(ENV.JWT_SECRET);

    let session: Session;

    try {
        const { payload } = await jwtVerify(token, secret, {
            algorithms: ["HS256"],
            issuer: origin,
            audience: origin,
            requiredClaims: ["sub", "email", "iat", "exp"],
        });

        if (typeof payload.sub !== "string" || typeof payload.email !== "string") {
            return null;
        }

        session = {
            sub: payload.sub,
            email: payload.email,
        };
    } catch {
        return null;
    }

    return (await isAuthorisedUser(session.email)) ? session : null;
}

export async function requireAdmin(): Promise<Session> {
    const session = await getSession();

    if (!session) {
        throw new Error("Unauthorised");
    }

    return session;
}

export async function login(): Promise<Response> {
    const origin = new URL(ENV.APP_URL).origin;

    const state = base64url.encode(crypto.getRandomValues(new Uint8Array(32)));

    const nonce = base64url.encode(crypto.getRandomValues(new Uint8Array(32)));

    const verifier = base64url.encode(crypto.getRandomValues(new Uint8Array(32)));

    const challenge = base64url.encode(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));

    const params = new URLSearchParams({
        client_id: ENV.GOOGLE_CLIENT_ID,
        redirect_uri: `${origin}/api/auth/login/callback`,
        response_type: "code",
        scope: "openid email",
        prompt: "select_account",
        state,
        nonce,
        code_challenge: challenge,
        code_challenge_method: "S256",
    });

    const headers = new Headers();

    setCookie(headers, OAUTH_COOKIES.state, state, OAUTH_DURATION);
    setCookie(headers, OAUTH_COOKIES.nonce, nonce, OAUTH_DURATION);
    setCookie(headers, OAUTH_COOKIES.verifier, verifier, OAUTH_DURATION);

    return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, headers);
}

export async function callback(request: Request): Promise<Response> {
    const headers = new Headers();
    const origin = new URL(ENV.APP_URL).origin;

    clearOAuthCookies(headers);

    try {
        const { searchParams } = new URL(request.url);

        const code = searchParams.get("code");
        const state = searchParams.get("state");

        const expectedState = getCookie(request, OAUTH_COOKIES.state);
        const nonce = getCookie(request, OAUTH_COOKIES.nonce);
        const verifier = getCookie(request, OAUTH_COOKIES.verifier);

        if (searchParams.has("error") || !code || !state || !expectedState || state !== expectedState || !nonce || !verifier) {
            return redirect("/login?error=invalid_login", headers);
        }

        const response = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                code,
                client_id: ENV.GOOGLE_CLIENT_ID,
                client_secret: ENV.GOOGLE_CLIENT_SECRET,
                redirect_uri: `${origin}/api/auth/login/callback`,
                grant_type: "authorization_code",
                code_verifier: verifier,
            }),
        });

        if (!response.ok) {
            throw new Error("Google token exchange failed");
        }

        const tokens = (await response.json()) as {
            id_token?: string;
        };

        if (!tokens.id_token) {
            throw new Error("Missing Google ID token");
        }

        const { payload } = await jwtVerify(tokens.id_token, googleJWKS, {
            algorithms: ["RS256"],
            issuer: ["https://accounts.google.com", "accounts.google.com"],
            audience: ENV.GOOGLE_CLIENT_ID,
            requiredClaims: ["sub", "iat", "exp", "nonce"],
        });

        if (payload.nonce !== nonce || typeof payload.sub !== "string" || typeof payload.email !== "string" || payload.email_verified !== true) {
            throw new Error("Invalid Google identity");
        }

        const email = payload.email.trim().toLowerCase();

        if (!(await isAuthorisedUser(email))) {
            return redirect("/login?error=access_denied", headers);
        }

        const token = await new SignJWT({ email })
            .setProtectedHeader({ alg: "HS256" })
            .setSubject(payload.sub)
            .setIssuer(origin)
            .setAudience(origin)
            .setIssuedAt()
            .setExpirationTime(Math.floor(Date.now() / 1000) + SESSION_DURATION)
            .setJti(crypto.randomUUID())
            .sign(new TextEncoder().encode(ENV.JWT_SECRET));

        setCookie(headers, SESSION_COOKIE, token, SESSION_DURATION);

        return redirect("/admin", headers);
    } catch (error) {
        console.error("Google authentication failed:", error);

        return redirect("/login?error=login_failed", headers);
    }
}

export function logout(request: Request): Response {
    if (request.headers.get("origin") !== new URL(ENV.APP_URL).origin) {
        return new Response("Forbidden", { status: 403 });
    }

    const headers = new Headers();

    setCookie(headers, SESSION_COOKIE, "", 0);
    clearOAuthCookies(headers);

    return redirect("/login", headers);
}
