import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        jobTitle: true,
        baseSalary: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: { reports: true },
        },
      },
    });

    return NextResponse.json(users);
  } catch {
    return NextResponse.json(
      { error: "تعذر تحميل بيانات الموظفين" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const b = await req.json();

    if (
      !b.name?.trim() ||
      !b.email?.trim() ||
      !b.password ||
      String(b.password).length < 8
    ) {
      return NextResponse.json(
        {
          error: "الاسم ورقم الدخول وكلمة مرور من 8 أحرف مطلوبة",
        },
        { status: 400 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name: String(b.name).trim(),
        email: String(b.email).trim().toLowerCase(),
        passwordHash: await bcrypt.hash(String(b.password), 12),
        role: b.role === "admin" ? "admin" : "courier",
        jobTitle: b.jobTitle || "مندوب توصيل",
        baseSalary: Math.max(0, Number(b.baseSalary) || 0),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        jobTitle: true,
        baseSalary: true,
        isActive: true,
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (e: any) {
    return NextResponse.json(
      {
        error:
          e.code === "P2002"
            ? "رقم الدخول مستخدم بالفعل"
            : "تعذر إضافة الموظف",
      },
      { status: 400 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const b = await req.json();

    if (!b.id) {
      return NextResponse.json(
        { error: "معرف الموظف مطلوب" },
        { status: 400 }
      );
    }

    const data: any = {};

    for (const k of ["name", "jobTitle", "role", "isActive"]) {
      if (b[k] !== undefined) {
        data[k] = b[k];
      }
    }

    if (b.baseSalary !== undefined) {
      data.baseSalary = Math.max(0, Number(b.baseSalary) || 0);
    }

    if (b.password) {
      if (String(b.password).length < 8) {
        return NextResponse.json(
          { error: "كلمة المرور لا تقل عن 8 أحرف" },
          { status: 400 }
        );
      }

      data.passwordHash = await bcrypt.hash(String(b.password), 12);
    }

    const user = await prisma.user.update({
      where: { id: b.id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        jobTitle: true,
        baseSalary: true,
        isActive: true,
      },
    });

    return NextResponse.json(user);
  } catch {
    return NextResponse.json(
      { error: "تعذر تحديث الموظف" },
      { status: 400 }
    );
  }
}