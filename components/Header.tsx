
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Phone, MessageCircle, MapPin, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

type User = {
    id: string;
    name: string;
    email: string;
    role: string;
};

export default function Header() {
    const router = useRouter();

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);

    // التحقق من حالة تسجيل الدخول
    useEffect(() => {
        const getUser = async () => {
            try {
                const response = await fetch("/api/me", {
                    cache: "no-store",
                });

                if (response.ok) {
                    const result = await response.json();
                    setUser(result.user);
                } else {
                    setUser(null);
                }
            } catch (error) {
                console.error("User fetch error:", error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        getUser();
    }, []);

    // تسجيل الخروج
    const handleLogout = async () => {
        try {
            setLoggingOut(true);

            const response = await fetch("/api/logout", {
                method: "POST",
            });

            if (!response.ok) {
                throw new Error("تعذر تسجيل الخروج");
            }

            setUser(null);
            router.replace("/login");
            router.refresh();

        } catch (error) {
            console.error("Logout error:", error);
            setLoggingOut(false);
        }
    };

    return (
        <header className="fixed top-0 z-50 w-full">

            {/* Header Top */}
            <div className="hidden bg-navy text-white md:block">
                <div className="container-shell flex h-10 items-center justify-between text-xs">

                    <div className="flex items-center gap-6">

                        <span className="flex items-center gap-2">
                            <MapPin size={14} />
                            الرياض - المملكة العربية السعودية
                        </span>

                        <a
                            href="tel:920012345"
                            className="flex items-center gap-2"
                        >
                            <Phone size={14} />
                            0560489211
                        </a>

                        <a
                            href="https://wa.me/966592673861"
                            className="flex items-center gap-2"
                        >
                            <MessageCircle size={14} />
                            0592673861
                        </a>

                    </div>
                </div>
            </div>

            {/* Navbar */}
            <div className="bg-white/90 shadow-lg backdrop-blur-md">
                <div className="container-shell">

                    <div className="flex h-[72px] items-center justify-between rounded-b-2xl">

                        {/* Logo */}
                        <Link href="/" className="flex items-center">
                            <Image
                                src="/logo.png"
                                alt="توصيلة للخدمات اللوجستية"
                                width={116}
                                height={90}
                                className="h-[70px] w-auto object-contain"
                                priority
                            />
                        </Link>

                        {/* Authentication Buttons */}
                        <div className="flex items-center gap-3">

                            {!loading && (
                                <>
                                    {user ? (
                                        <>
                                            {/* Welcome Message */}
                                            <div className="hidden rounded-full border border-amber-100 bg-amber-50 px-5 py-3 text-sm font-extrabold text-navy sm:block">
                                                مرحباً بك يا{" "}
                                                <span className="text-[#bd861e]">
                                                    {user.name}
                                                </span>
                                                👋
                                            </div>

                                            {/* Logout */}
                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                disabled={loggingOut}
                                                className="flex items-center gap-2 rounded-full bg-red-50 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                                            >
                                                <LogOut size={17} />
                                                {loggingOut
                                                    ? "جاري الخروج..."
                                                    : "تسجيل الخروج"}
                                            </button>
                                        </>
                                    ) : (
                                        /* Login */
                                        <Link
                                            href="/login"
                                            className="rounded-full bg-gradient-to-l from-gold to-[#e9b83f] px-6 py-3 text-sm font-extrabold text-navy shadow-lg shadow-gold/20 transition hover:-translate-y-0.5"
                                        >
                                            تسجيل الدخول
                                            <span className="mr-2">←</span>
                                        </Link>
                                    )}
                                </>
                            )}

                        </div>

                    </div>
                </div>
            </div>

        </header>
    );
}
