
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail, Eye, EyeOff, ArrowRight } from "lucide-react";

export default function page() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");


    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        try {
            setLoading(true);
            // const response = await fetch("/api/auth/login", {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    password,
                }),
            });

            const result = await response.json();

            console.log(result)

            if (!response.ok) {
                setError(result.error || "بيانات تسجيل الدخول غير صحيحة");
                return;
            }

            router.replace("/");
            router.refresh();

        } catch {
            setError("تعذر الاتصال بالسيرفر، حاول مرة أخرى");
        } finally {
            setLoading(false);
        }
    };


    return (
        <main
            dir="rtl"
            className="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#f1f4f9] via-white to-[#f8f1df] px-4 py-3"
        >
            {/* Background Decoration */}
            <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#c9942e]/10 blur-3xl" />
            <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#071f49]/10 blur-3xl" />

            <div className="relative z-10 w-full max-w-md">

                {/* Logo */}
                <div className="mb-7 text-center">
                    <Link href="/">
                        <img
                            src="/logo.png"
                            alt="توصيلة للخدمات اللوجستية"
                            className="mx-auto h-24 w-auto object-contain"
                        />
                    </Link>

                    <h1 className="mt-4 text-3xl font-black text-[#071f49]">
                        مرحباً بعودتك
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        سجل دخولك للوصول إلى لوحة التحكم
                    </p>
                </div>

                {/* Login Card */}
                <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl shadow-[#071f49]/10 sm:p-9">

                    <div className="mb-7">
                        <h2 className="text-xl font-black text-[#071f49]">
                            تسجيل الدخول
                        </h2>

                        <p className="mt-2 text-sm text-gray-400">
                            أدخل بيانات حسابك للمتابعة
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-sm font-bold text-[#071f49]">
                                إسم المستخدم
                            </label>

                            <div className="relative">
                                <Mail
                                    size={19}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="0597690276"
                                    className="h-14 w-full rounded-xl border border-gray-200 bg-gray-50 pr-12 pl-4 text-sm outline-none transition focus:border-[#c9942e] focus:ring-2 focus:ring-[#c9942e]/20"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="mb-2 block text-sm font-bold text-[#071f49]">
                                كلمة المرور
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={19}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="أدخل كلمة المرور"
                                    className="h-14 w-full rounded-xl border border-gray-200 bg-gray-50 pr-12 pl-12 text-sm outline-none transition focus:border-[#c9942e] focus:ring-2 focus:ring-[#c9942e]/20"
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#071f49]"
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="rounded-xl bg-red-50 p-3 text-center text-sm font-bold text-red-600">
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-l from-[#e9b83f] to-[#c9942e] font-black text-[#071f49] shadow-lg shadow-[#c9942e]/20 transition hover:-translate-y-1 hover:shadow-xl disabled:opacity-60"
                        >
                            {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
                            {!loading && <ArrowRight size={19} />}
                        </button>

                    </form>

                    <div className="mt-7 border-t border-gray-100 pt-6 text-center">
                        <p className="text-xs text-gray-400">
                            © {new Date().getFullYear()} توصيلة للخدمات اللوجستية
                        </p>
                    </div>

                </div>

            </div>
        </main>
    );
}
