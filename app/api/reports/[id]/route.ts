
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json(
                { error: "يجب تسجيل الدخول" },
                { status: 401 }
            );
        }

        const { id } = await params;

        const report = await prisma.report.findUnique({
            where: { id },
        });

        if (!report) {
            return NextResponse.json(
                { error: "التقرير غير موجود" },
                { status: 404 }
            );
        }

        if (
            session.role !== "admin" &&
            report.userId !== session.id
        ) {
            return NextResponse.json(
                { error: "غير مسموح لك بحذف هذا التقرير" },
                { status: 403 }
            );
        }

        await prisma.report.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
        });

    } catch (error) {
        console.error(error);

        return NextResponse.json(
            { error: "تعذر حذف التقرير" },
            { status: 500 }
        );
    }
}
