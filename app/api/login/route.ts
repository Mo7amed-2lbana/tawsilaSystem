
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return NextResponse.json(
                { error: "من فضلك أدخل البريد الإلكتروني وكلمة المرور" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: {
                email: email.trim().toLowerCase(),
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" },
                { status: 401 }
            );
        }

        const validPassword = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!validPassword) {
            return NextResponse.json(
                { error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" },
                { status: 401 }
            );
        }

        await createSession({
            id: user.id,
            email: user.email,
            role: user.role,
        });

        return NextResponse.json({
            success: true,
            message: "تم تسجيل الدخول بنجاح",
        });

    } catch (error) {
        console.error("Login error:", error);

        return NextResponse.json(
            { error: "حدث خطأ أثناء تسجيل الدخول" },
            { status: 500 }
        );
    }
}
