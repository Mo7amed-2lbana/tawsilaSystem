import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "يجب تسجيل الدخول أولاً" },
        { status: 401 }
      );
    }

    const reports = await prisma.report.findMany({
      where:
        session.role === "admin"
          ? {}
          : { userId: session.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        date: "desc",
      },
    });

    const result = reports.map((report) => ({
      id: report.id,
      date: report.date.toISOString().slice(0, 10),
      userId: report.user.id,
      name: report.user.name,
      loaded: report.loaded,
      delivered: report.delivered,
      rate: report.rate,
    }));

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET REPORTS ERROR:", error);

    return NextResponse.json(
      { error: "حدث خطأ أثناء تحميل التقارير" },
      { status: 500 }
    );
  }
}