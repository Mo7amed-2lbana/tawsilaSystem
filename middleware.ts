
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = process.env.JWT_SECRET;

console.log("JWT_SECRET:", !!process.env.JWT_SECRET);
if (!secret) {
    throw new Error("JWT_SECRET is not configured");
}

const key = new TextEncoder().encode(secret);

export async function middleware(request: NextRequest) {
    const token = request.cookies.get("auth_token")?.value;

    let authenticated = false;

    if (token) {
        try {
            const { payload } = await jwtVerify(token, key);

            authenticated =
                typeof payload.userId === "string" &&
                typeof payload.email === "string";
        } catch {
            authenticated = false;
        }
    }

    if (!authenticated) {
        const isApi = request.nextUrl.pathname.startsWith("/api/");

        if (isApi) {
            return NextResponse.json(
                { error: "يجب تسجيل الدخول أولاً" },
                { status: 401 }
            );
        }

        const loginUrl = new URL("/login", request.url);

        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/",
        "/api/reports/:path*",
    ],
};
