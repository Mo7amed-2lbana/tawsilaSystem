
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// الشركات المتاحة
const companies = [
  "تاميكس",
  "ديليكس",
  "شيبا",
  "أي مايل",
  "لوجستيكا",
  "أرامكس",
  "ميل",
  "J&T",
] as const;

type Company = (typeof companies)[number];

// ==========================================
// جلب التقارير
// ==========================================
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "يجب تسجيل الدخول" },
        { status: 401 }
      );
    }

    const isAdmin = session.role === "admin";

    const reports = await prisma.report.findMany({
      where: isAdmin ? {} : { userId: session.id },

      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },

      orderBy: [
        { date: "desc" },
        { createdAt: "desc" },
      ],
    });

    const result = reports.map((report:{id:string,
      date: string,
      userId:string,
      name: string,
      company: string,
      loaded: string,
      delivered: string,
      rate: string}) => ({
      id: report.id,
      date: report.date.toISOString().slice(0, 10),
      userId: report.user.id,
      name: report.user.name,
      company: report.company,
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
      { error: "حدث خطأ أثناء جلب التقارير" },
      { status: 500 }
    );
  }
}

// ==========================================
// إضافة تقرير جديد
// ==========================================
export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "يجب تسجيل الدخول أولاً" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const { date, loaded, delivered, company } = body;

    // التحقق من الشركة
    if (
      typeof company !== "string" ||
      !companies.includes(company as Company)
    ) {
      return NextResponse.json(
        { error: "من فضلك اختر شركة صحيحة" },
        { status: 400 }
      );
    }

    // التحقق من البيانات
    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isInteger(loaded) ||
      !Number.isInteger(delivered) ||
      loaded <= 0 ||
      delivered < 0 ||
      delivered > loaded
    ) {
      return NextResponse.json(
        { error: "بيانات التقرير غير صحيحة" },
        { status: 400 }
      );
    }

    // التحقق من التاريخ
    const reportDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(reportDate.getTime()) ||
      reportDate.toISOString().slice(0, 10) !== date
    ) {
      return NextResponse.json(
        { error: "التاريخ غير صحيح" },
        { status: 400 }
      );
    }

    // إنشاء التقرير وربطه بالمستخدم الحالي
    const report = await prisma.report.create({
      data: {
        date: reportDate,
        company,
        loaded,
        delivered,
        rate: (delivered / loaded) * 100,
        userId: session.id,
      },
    });

    return NextResponse.json(
      {
        success: true,
        report,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("REPORT POST ERROR:", error);

    return NextResponse.json(
      { error: "تعذر حفظ التقرير" },
      { status: 500 }
    );
  }
}
