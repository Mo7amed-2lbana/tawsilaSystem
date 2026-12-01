
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { email, password } = body;

    // التحقق من البيانات المدخلة
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: "من فضلك أدخل رقم الجوال وكلمة المرور" },
        { status: 400 }
      );
    }

    // البحث عن المستخدم
    const user = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
    });

    // المستخدم غير موجود
    if (!user) {
      console.log("Login failed: User not found");

      return NextResponse.json(
        { error: "بيانات الدخول غير صحيحة" },
        { status: 401 }
      );
    }

    // التحقق من كلمة المرور
    const validPassword = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!validPassword) {
      console.log("Login failed: Incorrect password");

      return NextResponse.json(
        { error: "كلمة المرور غير صحيحة" },
        { status: 401 }
      );
    }

    // التحقق من حالة الحساب
    // if (!user.isActive) {
    //   console.log("Login failed: Account is inactive");

    //   return NextResponse.json(
    //     { error: "هذا الحساب غير نشط، يرجى التواصل مع الإدارة" },
    //     { status: 401 }
    //   );
    // }

    // إنشاء جلسة تسجيل الدخول
    await createSession({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    console.log(`Login successful: ${user.email}`);

    return NextResponse.json({
      success: true,
      message: "تم تسجيل الدخول بنجاح",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { error: "حدث خطأ أثناء تسجيل الدخول" },
      { status: 500 }
    );
  }
}
