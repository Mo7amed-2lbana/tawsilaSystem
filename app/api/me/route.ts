import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json(
                { user: null },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: {
                id: session.id,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        if (!user) {
            return NextResponse.json(
                { user: null },
                { status: 401 }
            );
        }

        return NextResponse.json(
            { user },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );

    } catch (error) {
        console.error("Get user error:", error);

        return NextResponse.json(
            { error: "حدث خطأ أثناء جلب بيانات المستخدم" },
            { status: 500 }
        );
    }
}