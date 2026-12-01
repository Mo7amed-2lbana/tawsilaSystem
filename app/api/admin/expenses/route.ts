
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
    const a = await requireAdmin();
    if (a.response) return a.response;

    try {
        const rows = await prisma.expense.findMany({
            orderBy: {
                date: "desc",
            },
        });

        return NextResponse.json(rows);
    } catch (error) {
        console.error("GET EXPENSES ERROR:", error);

        return NextResponse.json(
            { error: "تعذر تحميل المصروفات" },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    const a = await requireAdmin();
    if (a.response) return a.response;

    try {
        const b = await req.json();

        const amount = Number(b.amount);
        const date = new Date(`${b.date}T00:00:00.000Z`);

        if (
            !b.title?.trim() ||
            !b.category?.trim() ||
            !Number.isFinite(amount) ||
            amount <= 0 ||
            Number.isNaN(date.getTime())
        ) {
            return NextResponse.json(
                { error: "أدخل بيانات المصروف بشكل صحيح" },
                { status: 400 }
            );
        }

        const row = await prisma.expense.create({
            data: {
                title: b.title.trim(),
                category: b.category.trim(),
                amount,
                date,
                paymentType: b.paymentType || "cash",
                notes: b.notes?.trim() || null,
            },
        });

        return NextResponse.json(row, { status: 201 });
    } catch (error) {
        console.error("POST EXPENSE ERROR:", error);

        return NextResponse.json(
            { error: "تعذر تسجيل المصروف" },
            { status: 500 }
        );
    }
}

export async function DELETE(req: Request) {
    const a = await requireAdmin();
    if (a.response) return a.response;

    try {
        const id = new URL(req.url).searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "معرف المصروف مطلوب" },
                { status: 400 }
            );
        }

        const existing = await prisma.expense.findUnique({
            where: { id },
            select: { id: true },
        });

        if (!existing) {
            return NextResponse.json(
                { error: "المصروف غير موجود أو تم حذفه بالفعل" },
                { status: 404 }
            );
        }

        await prisma.expense.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: "تم حذف المصروف بنجاح",
        });
    } catch (error) {
        console.error("DELETE EXPENSE ERROR:", error);

        return NextResponse.json(
            { error: "حدث خطأ أثناء حذف المصروف" },
            { status: 500 }
        );
    }
}
