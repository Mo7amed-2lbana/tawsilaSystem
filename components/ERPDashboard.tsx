
"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type FormEvent,
} from "react";

import {
    LayoutDashboard,
    Users,
    ClipboardList,
    CarFront,
    Wallet,
    Receipt,
    LogOut,
    Plus,
    Search,
    RefreshCw,
    Truck,
    TrendingUp,
    CheckCircle2,
    AlertCircle,
    Menu,
    X,
} from "lucide-react";

import { useRouter } from "next/navigation";
import Reports from "@/components/sections/Reports";

type User = {
    id: string;
    name: string;
    email: string;
    role: string;
    jobTitle?: string | null;
    baseSalary: number;
    isActive: boolean;
    _count?: { reports: number };
};

type Vehicle = {
    id: string;
    plateNumber: string;
    type: string;
    make?: string | null;
    model?: string | null;
    status: string;
    monthlyRent: number;
    assignedTo?: { id: string; name: string } | null;
};

type Expense = {
    id: string;
    title: string;
    category: string;
    amount: number;
    date: string;
    paymentType: string;
    notes?: string | null;
};

type Payroll = {
    id: string;
    month: number;
    year: number;
    baseSalary: number;
    bonus: number;
    deductions: number;
    netSalary: number;
    status: string;
    user: { id: string; name: string };
};

type Summary = {
    employees: number;
    activeEmployees: number;
    vehicles: number;
    availableVehicles: number;
    loaded: number;
    delivered: number;
    reports: number;
    monthlyExpenses: number;
    users: User[];
};

const money = (n: number) =>
    new Intl.NumberFormat("ar-SA", {
        style: "currency",
        currency: "SAR",
        maximumFractionDigits: 0,
    }).format(n || 0);

const today = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const nav = [
    { id: "overview", label: "الرئيسية", icon: LayoutDashboard },
    { id: "reports", label: "التقارير اليومية", icon: ClipboardList },
    { id: "employees", label: "الموظفون والمناديب", icon: Users },
    { id: "fleet", label: "إدارة الأسطول", icon: CarFront },
    { id: "expenses", label: "المصروفات", icon: Receipt },
    { id: "payroll", label: "الرواتب والمستحقات", icon: Wallet },
];

export default function ERPDashboard() {
    const router = useRouter();

    const [user, setUser] = useState<any>(null);
    const [section, setSection] = useState("overview");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [mobile, setMobile] = useState(false);

    const [summary, setSummary] = useState<Summary | null>(null);
    const [employees, setEmployees] = useState<User[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [payroll, setPayroll] = useState<Payroll[]>([]);
    const [search, setSearch] = useState("");

    const [employee, setEmployee] = useState({
        name: "",
        email: "",
        password: "",
        jobTitle: "مندوب توصيل",
        baseSalary: "0",
    });

    const [editingEmployee, setEditingEmployee] = useState<User | null>(null);

    const [editForm, setEditForm] = useState({
        name: "",
        jobTitle: "",
        baseSalary: "0",
        role: "courier",
        isActive: true,
        password: "",
    });

    const [vehicle, setVehicle] = useState({
        plateNumber: "",
        type: "فان",
        make: "",
        model: "",
        monthlyRent: "0",
    });

    const [expense, setExpense] = useState({
        title: "",
        category: "وقود",
        amount: "",
        date: today(),
        paymentType: "cash",
        notes: "",
    });

    const [pay, setPay] = useState({
        userId: "",
        month: String(new Date().getMonth() + 1),
        year: String(new Date().getFullYear()),
        baseSalary: "",
        bonus: "0",
        deductions: "0",
    });

    const request = useCallback(
        async (url: string, options?: RequestInit) => {
            const r = await fetch(url, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...(options?.headers || {}),
                },
                cache: "no-store",
            });

            const d = await r.json().catch(() => ({}));

            if (!r.ok) {
                throw new Error(d.error || "حدث خطأ غير متوقع");
            }

            return d;
        },
        []
    );

    const payrollUrl = useCallback(
        (month: string | number, year: string | number) =>
            `/api/admin/payroll?month=${month}&year=${year}`,
        []
    );

    const load = useCallback(async () => {
        setBusy(true);
        setError("");

        try {
            const me = await request("/api/me");
            setUser(me.user);

            if (me.user.role !== "admin") {
                setSection("reports");
            } else {
                const [s, e, v, x] = await Promise.all([
                    request("/api/admin/summary"),
                    request("/api/admin/users"),
                    request("/api/admin/vehicles"),
                    request("/api/admin/expenses"),
                ]);

                setSummary(s);
                setEmployees(e);
                setVehicles(v);
                setExpenses(x);

                const currentMonth = new Date().getMonth() + 1;
                const currentYear = new Date().getFullYear();

                const p = await request(
                    payrollUrl(currentMonth, currentYear)
                );

                setPayroll(p);
            }
        } catch (e: any) {
            setError(e.message);

            if (
                e.message.includes("تسجيل الدخول") ||
                e.message.includes("Unauthorized")
            ) {
                router.replace("/login");
            }
        } finally {
            setBusy(false);
        }
    }, [request, router, payrollUrl]);

    useEffect(() => {
        load();
    }, [load]);

    const reloadSection = async () => {
        try {
            if (section === "employees") {
                setEmployees(await request("/api/admin/users"));
            }

            if (section === "fleet") {
                setVehicles(await request("/api/admin/vehicles"));
            }

            if (section === "expenses") {
                setExpenses(await request("/api/admin/expenses"));
            }

            if (section === "payroll") {
                setPayroll(
                    await request(payrollUrl(pay.month, pay.year))
                );
            }

            if (section === "overview") {
                setSummary(await request("/api/admin/summary"));
            }
        } catch (e: any) {
            setError(e.message);
        }
    };

    const action = async (
        fn: () => Promise<any>,
        success: string
    ) => {
        setBusy(true);
        setError("");
        setNotice("");

        try {
            await fn();
            setNotice(success);
            await reloadSection();
        } catch (e: any) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    };

    const openEmployeeEdit = (x: User) => {
        setEditingEmployee(x);

        setEditForm({
            name: x.name || "",
            jobTitle: x.jobTitle || "",
            baseSalary: String(x.baseSalary ?? 0),
            role: x.role || "courier",
            isActive: x.isActive,
            password: "",
        });
    };

    const saveEmployeeEdit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!editingEmployee) return;

        if (!editForm.name.trim()) {
            setError("يرجى إدخال اسم الموظف");
            return;
        }

        if (editForm.password && editForm.password.length < 8) {
            setError("كلمة المرور لا تقل عن 8 أحرف");
            return;
        }

        setBusy(true);
        setError("");
        setNotice("");

        try {
            await request("/api/admin/users", {
                method: "PATCH",
                body: JSON.stringify({
                    id: editingEmployee.id,
                    name: editForm.name.trim(),
                    jobTitle: editForm.jobTitle.trim(),
                    baseSalary: Number(editForm.baseSalary),
                    role: editForm.role,
                    isActive: editForm.isActive,
                    ...(editForm.password
                        ? { password: editForm.password }
                        : {}),
                }),
            });

            const updatedUsers = await request("/api/admin/users");

            setEmployees(updatedUsers);
            setEditingEmployee(null);
            setNotice("تم تحديث بيانات الموظف بنجاح");
        } catch (e: any) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    };

    const logout = async () => {
        await fetch("/api/logout", { method: "POST" });
        router.replace("/login");
    };

    const filteredEmployees = useMemo(
        () =>
            employees.filter((x) =>
                `${x.name} ${x.email}`
                    .toLowerCase()
                    .includes(search.toLowerCase())
            ),
        [employees, search]
    );

    const isAdmin = user?.role === "admin";

    const stat = (
        label: string,
        value: string,
        sub: string,
        Icon: any
    ) => (
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-500">
                    {label}
                </span>
                <span className="rounded-xl bg-amber-50 p-3 text-amber-600">
                    <Icon size={21} />
                </span>
            </div>
            <div className="mt-4 text-3xl font-black text-slate-900">
                {value}
            </div>
            <div className="mt-1 text-xs text-slate-400">{sub}</div>
        </div>
    );

    const input =
        "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

    const label = "mb-1.5 block text-xs font-bold text-slate-600";

    const btn =
        "inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-700 disabled:opacity-50";

    return (
        <div dir="rtl" className="min-h-screen bg-[#f5f7fb] text-slate-800">
            <aside
                className={`fixed inset-y-0 right-0 z-40 flex w-[270px] flex-col bg-[#101f3d] text-white transition-transform duration-300 ${
                    mobile ? "translate-x-0" : "translate-x-full"
                } lg:translate-x-0`}
            >
                <div className="flex h-24 items-center gap-3 border-b border-white/10 px-6">
                    <img
                        src="/logo.png"
                        alt="شعار المؤسسة"
                        className="h-14 w-14 rounded-xl bg-white object-contain p-1"
                    />

                    <div>
                        <div className="font-black">عايض البقمي</div>
                        <div className="mt-1 text-xs text-slate-300">
                            نظام الإدارة اللوجستية ERP
                        </div>
                    </div>

                    <button
                        type="button"
                        aria-label="إغلاق القائمة"
                        className="mr-auto lg:hidden"
                        onClick={() => setMobile(false)}
                    >
                        <X />
                    </button>
                </div>

                <div className="px-5 py-5">
                    <div className="rounded-2xl bg-white/10 p-4">
                        <div className="text-xs text-slate-300">مرحباً بك</div>
                        <div className="mt-1 font-extrabold">
                            {user?.name || "جاري التحميل..."}
                        </div>
                        <div className="mt-1 text-[11px] text-amber-300">
                            {isAdmin ? "مدير النظام" : "مندوب توصيل"}
                        </div>
                    </div>
                </div>

                <nav className="flex-1 space-y-1 px-3">
                    {(isAdmin
                        ? nav
                        : nav.filter((n) => n.id === "reports")
                    ).map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                                setSection(item.id);
                                setMobile(false);
                                setError("");
                                setNotice("");
                            }}
                            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
                                section === item.id
                                    ? "bg-amber-400 text-[#152342] shadow-lg"
                                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                            }`}
                        >
                            <item.icon size={19} />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="p-4">
                    <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 hover:bg-red-500/15 hover:text-red-200"
                    >
                        <LogOut size={18} />
                        تسجيل الخروج
                    </button>

                    <div className="mt-4 text-center text-[10px] text-slate-500">
                        Logistics ERP • Version 1.0
                    </div>
                </div>
            </aside>

            {mobile && (
                <button
                    aria-label="إغلاق القائمة"
                    onClick={() => setMobile(false)}
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                />
            )}

            <main className="min-h-screen lg:mr-[270px]">
                <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-100 bg-white/90 px-4 backdrop-blur md:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            className="rounded-xl border p-2 lg:hidden"
                            onClick={() => setMobile(true)}
                        >
                            <Menu size={19} />
                        </button>

                        <div>
                            <div className="text-xs text-slate-400">
                                نظام إدارة المؤسسة /{" "}
                                {nav.find((n) => n.id === section)?.label}
                            </div>

                            <h1 className="mt-1 text-lg font-black text-slate-900">
                                {nav.find((n) => n.id === section)?.label ||
                                    "لوحة التحكم"}
                            </h1>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={load}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                        <RefreshCw size={15} />
                        تحديث البيانات
                    </button>
                </header>

                <div className="mx-auto max-w-[1500px] space-y-6 p-4 md:p-8">
                    {error && (
                        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">
                            <AlertCircle size={18} />
                            {error}
                        </div>
                    )}

                    {notice && (
                        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-bold text-emerald-700">
                            <CheckCircle2 size={18} />
                            {notice}
                        </div>
                    )}

                    {section === "overview" && isAdmin && (
                        <>
                            <div className="rounded-3xl bg-gradient-to-l from-[#14284d] to-[#263f69] p-6 text-white shadow-lg md:p-8">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <div className="text-sm font-bold text-amber-300">
                                            لوحة متابعة العمليات
                                        </div>

                                        <h2 className="mt-2 text-2xl font-black md:text-3xl">
                                            أهلاً بك في نظام إدارة المؤسسة
                                        </h2>

                                        <p className="mt-2 text-sm text-slate-300">
                                            تابع أداء المناديب، الشحنات،
                                            الأسطول والمصروفات من مكان واحد.
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                                        <Truck size={34} className="text-amber-300" />
                                    </div>
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {stat(
                                    "إجمالي المناديب",
                                    String(summary?.employees ?? "—"),
                                    `${summary?.activeEmployees ?? 0} مندوب نشط`,
                                    Users
                                )}

                                {stat(
                                    "المركبات",
                                    String(summary?.vehicles ?? "—"),
                                    `${summary?.availableVehicles ?? 0} متاحة`,
                                    CarFront
                                )}

                                {stat(
                                    "الشحنات المحملة هذا الشهر",
                                    (summary?.loaded ?? 0).toLocaleString("en"),
                                    `${summary?.reports ?? 0} تقرير يومي`,
                                    ClipboardList
                                )}

                                {stat(
                                    "مصروفات الشهر",
                                    money(summary?.monthlyExpenses ?? 0),
                                    "إجمالي المصروفات المسجلة",
                                    Wallet
                                )}
                            </div>

                            <div className="grid gap-5 xl:grid-cols-3">
                                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-black">
                                            ملخص أداء التوصيل
                                        </h3>
                                        <TrendingUp className="text-amber-500" />
                                    </div>

                                    <div className="mt-6 grid grid-cols-2 gap-4">
                                        <div className="rounded-xl bg-slate-50 p-5">
                                            <div className="text-xs text-slate-500">
                                                الشحنات المسلمة
                                            </div>
                                            <div className="mt-2 text-3xl font-black text-emerald-600">
                                                {(summary?.delivered ?? 0).toLocaleString("en")}
                                            </div>
                                        </div>

                                        <div className="rounded-xl bg-slate-50 p-5">
                                            <div className="text-xs text-slate-500">
                                                الشحنات غير المسلمة
                                            </div>
                                            <div className="mt-2 text-3xl font-black text-amber-600">
                                                {Math.max(
                                                    0,
                                                    (summary?.loaded ?? 0) -
                                                        (summary?.delivered ?? 0)
                                                ).toLocaleString("en")}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-5">
                                        <div className="mb-2 flex justify-between text-xs font-bold">
                                            <span>نسبة التسليم</span>
                                            <span>
                                                {summary?.loaded
                                                    ? (
                                                          (summary.delivered /
                                                              summary.loaded) *
                                                          100
                                                      ).toFixed(1)
                                                    : "0.0"}
                                                %
                                            </span>
                                        </div>

                                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-emerald-500"
                                                style={{
                                                    width: `${
                                                        summary?.loaded
                                                            ? Math.min(
                                                                  100,
                                                                  (summary.delivered /
                                                                      summary.loaded) *
                                                                      100
                                                              )
                                                            : 0
                                                    }%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                                    <h3 className="font-black">
                                        اختصارات سريعة
                                    </h3>

                                    <div className="mt-4 space-y-2">
                                        {nav
                                            .filter((n) => n.id !== "overview")
                                            .map((n) => (
                                                <button
                                                    type="button"
                                                    key={n.id}
                                                    onClick={() =>
                                                        setSection(n.id)
                                                    }
                                                    className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm font-bold hover:bg-amber-50"
                                                >
                                                    <span className="flex items-center gap-2">
                                                        <n.icon
                                                            size={17}
                                                            className="text-amber-600"
                                                        />
                                                        {n.label}
                                                    </span>
                                                    <span>←</span>
                                                </button>
                                            ))}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {section === "reports" && (
                        <div className="rounded-2xl bg-white p-2 shadow-sm md:p-5">
                            <Reports />
                        </div>
                    )}

                    {section === "employees" && isAdmin && (
                        <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
                            <section className="h-fit rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                <h3 className="mb-4 flex items-center gap-2 font-black">
                                    <Plus size={18} />
                                    إضافة موظف / مندوب
                                </h3>

                                <form
                                    className="space-y-3"
                                    onSubmit={(e) => {
                                        e.preventDefault();

                                        action(
                                            async () => {
                                                await request(
                                                    "/api/admin/users",
                                                    {
                                                        method: "POST",
                                                        body: JSON.stringify(employee),
                                                    }
                                                );

                                                setEmployee({
                                                    name: "",
                                                    email: "",
                                                    password: "",
                                                    jobTitle: "مندوب توصيل",
                                                    baseSalary: "0",
                                                });
                                            },
                                            "تم إضافة الموظف بنجاح"
                                        );
                                    }}
                                >
                                    {[
                                        ["الاسم الكامل", "name"],
                                        ["رقم الدخول / البريد الإلكتروني", "email"],
                                        ["المسمى الوظيفي", "jobTitle"],
                                        ["كلمة المرور", "password"],
                                        ["الراتب الأساسي", "baseSalary"],
                                    ].map(([t, k]) => (
                                        <div key={k}>
                                            <label className={label}>{t}</label>

                                            <input
                                                required
                                                type={
                                                    k === "password"
                                                        ? "password"
                                                        : k === "baseSalary"
                                                          ? "number"
                                                          : "text"
                                                }
                                                min={k === "baseSalary" ? 0 : undefined}
                                                className={input}
                                                value={(employee as any)[k]}
                                                onChange={(e) =>
                                                    setEmployee({
                                                        ...employee,
                                                        [k]: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>
                                    ))}

                                    <button
                                        type="submit"
                                        disabled={busy}
                                        className={`${btn} w-full`}
                                    >
                                        حفظ الموظف
                                    </button>
                                </form>
                            </section>

                            <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="font-black">
                                        سجل الموظفين ({employees.length})
                                    </h3>

                                    <div className="relative">
                                        <Search
                                            className="absolute right-3 top-3 text-slate-400"
                                            size={16}
                                        />

                                        <input
                                            className={`${input} pr-9`}
                                            placeholder="بحث بالاسم أو رقم الدخول"
                                            value={search}
                                            onChange={(e) =>
                                                setSearch(e.target.value)
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[680px] text-right text-sm">
                                        <thead className="bg-slate-50 text-xs text-slate-500">
                                            <tr>
                                                {[
                                                    "الموظف",
                                                    "رقم الدخول",
                                                    "المسمى",
                                                    "الراتب",
                                                    "الحالة",
                                                    "إجراء",
                                                ].map((x) => (
                                                    <th className="p-3" key={x}>
                                                        {x}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredEmployees.map((x) => (
                                                <tr
                                                    className="border-b border-slate-100"
                                                    key={x.id}
                                                >
                                                    <td className="p-3 font-bold">
                                                        {x.name}
                                                    </td>

                                                    <td className="p-3" dir="ltr">
                                                        {x.email}
                                                    </td>

                                                    <td className="p-3">
                                                        {x.jobTitle || "—"}
                                                    </td>

                                                    <td className="p-3">
                                                        {money(x.baseSalary)}
                                                    </td>

                                                    <td className="p-3">
                                                        <span
                                                            className={`rounded-full px-2 py-1 text-xs font-bold ${
                                                                x.isActive
                                                                    ? "bg-emerald-50 text-emerald-700"
                                                                    : "bg-red-50 text-red-600"
                                                            }`}
                                                        >
                                                            {x.isActive ? "نشط" : "موقوف"}
                                                        </span>
                                                    </td>

                                                    <td className="p-3">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openEmployeeEdit(x)
                                                                }
                                                                className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 hover:bg-amber-100"
                                                            >
                                                                تعديل
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    action(
                                                                        () =>
                                                                            request(
                                                                                "/api/admin/users",
                                                                                {
                                                                                    method: "PATCH",
                                                                                    body: JSON.stringify({
                                                                                        id: x.id,
                                                                                        isActive: !x.isActive,
                                                                                    }),
                                                                                }
                                                                            ),
                                                                        x.isActive
                                                                            ? "تم إيقاف الحساب"
                                                                            : "تم تفعيل الحساب"
                                                                    )
                                                                }
                                                                className="rounded-lg border px-3 py-2 text-xs font-bold"
                                                            >
                                                                {x.isActive
                                                                    ? "إيقاف"
                                                                    : "تفعيل"}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    {filteredEmployees.length === 0 && (
                                        <p className="p-8 text-center text-sm text-slate-400">
                                            لا توجد نتائج
                                        </p>
                                    )}
                                </div>
                            </section>
                        </div>
                    )}

                    {section === "fleet" && isAdmin && (
                        <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
                            <section className="h-fit rounded-2xl bg-white p-5 shadow-sm">
                                <h3 className="mb-4 font-black">إضافة مركبة</h3>

                                <form
                                    className="space-y-3"
                                    onSubmit={(e) => {
                                        e.preventDefault();

                                        action(
                                            async () => {
                                                await request(
                                                    "/api/admin/vehicles",
                                                    {
                                                        method: "POST",
                                                        body: JSON.stringify(vehicle),
                                                    }
                                                );

                                                setVehicle({
                                                    plateNumber: "",
                                                    type: "فان",
                                                    make: "",
                                                    model: "",
                                                    monthlyRent: "0",
                                                });
                                            },
                                            "تم تسجيل المركبة"
                                        );
                                    }}
                                >
                                    {[
                                        ["رقم اللوحة", "plateNumber"],
                                        ["نوع المركبة", "type"],
                                        ["الشركة المصنعة", "make"],
                                        ["الموديل", "model"],
                                        ["الإيجار الشهري", "monthlyRent"],
                                    ].map(([t, k]) => (
                                        <div key={k}>
                                            <label className={label}>{t}</label>

                                            <input
                                                required={
                                                    k === "plateNumber" ||
                                                    k === "type"
                                                }
                                                type={
                                                    k === "monthlyRent"
                                                        ? "number"
                                                        : "text"
                                                }
                                                min={
                                                    k === "monthlyRent"
                                                        ? 0
                                                        : undefined
                                                }
                                                className={input}
                                                value={(vehicle as any)[k]}
                                                onChange={(e) =>
                                                    setVehicle({
                                                        ...vehicle,
                                                        [k]: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>
                                    ))}

                                    <button
                                        type="submit"
                                        className={`${btn} w-full`}
                                        disabled={busy}
                                    >
                                        إضافة المركبة
                                    </button>
                                </form>
                            </section>

                            <section className="rounded-2xl bg-white p-5 shadow-sm">
                                <h3 className="mb-4 font-black">
                                    سجل الأسطول ({vehicles.length})
                                </h3>

                                <div className="grid gap-3 md:grid-cols-2">
                                    {vehicles.map((v) => (
                                        <div
                                            key={v.id}
                                            className="rounded-xl border border-slate-100 p-4"
                                        >
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <div className="font-black">
                                                        {v.type} {v.make || ""}{" "}
                                                        {v.model || ""}
                                                    </div>

                                                    <div className="mt-1 text-xs text-slate-500">
                                                        لوحة: {v.plateNumber}
                                                    </div>
                                                </div>

                                                <CarFront className="text-amber-500" />
                                            </div>

                                            <div className="mt-3 flex items-center justify-between text-xs">
                                                <span>
                                                    {money(v.monthlyRent)} / شهر
                                                </span>

                                                <select
                                                    className="rounded-lg border p-2"
                                                    value={v.status}
                                                    onChange={(e) =>
                                                        action(
                                                            () =>
                                                                request(
                                                                    "/api/admin/vehicles",
                                                                    {
                                                                        method: "PATCH",
                                                                        body: JSON.stringify({
                                                                            id: v.id,
                                                                            status: e.target.value,
                                                                        }),
                                                                    }
                                                                ),
                                                            "تم تحديث حالة المركبة"
                                                        )
                                                    }
                                                >
                                                    <option value="available">متاحة</option>
                                                    <option value="assigned">مع مندوب</option>
                                                    <option value="maintenance">صيانة</option>
                                                    <option value="rented">مؤجرة</option>
                                                </select>
                                            </div>

                                            <div className="mt-2 text-xs text-slate-400">
                                                {v.assignedTo
                                                    ? `المندوب: ${v.assignedTo.name}`
                                                    : "غير مخصصة لمندوب"}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {vehicles.length === 0 && (
                                    <p className="py-10 text-center text-sm text-slate-400">
                                        لم تتم إضافة مركبات بعد
                                    </p>
                                )}
                            </section>
                        </div>
                    )}

                    {section === "expenses" && isAdmin && (
                        <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
                            <section className="h-fit rounded-2xl bg-white p-5 shadow-sm">
                                <h3 className="mb-4 font-black">
                                    تسجيل مصروف
                                </h3>

                                <form
                                    className="space-y-3"
                                    onSubmit={(e) => {
                                        e.preventDefault();

                                        action(
                                            async () => {
                                                await request(
                                                    "/api/admin/expenses",
                                                    {
                                                        method: "POST",
                                                        body: JSON.stringify(expense),
                                                    }
                                                );

                                                setExpense({
                                                    title: "",
                                                    category: "وقود",
                                                    amount: "",
                                                    date: today(),
                                                    paymentType: "cash",
                                                    notes: "",
                                                });
                                            },
                                            "تم تسجيل المصروف"
                                        );
                                    }}
                                >
                                    <div>
                                        <label className={label}>
                                            وصف المصروف
                                        </label>

                                        <input
                                            required
                                            className={input}
                                            value={expense.title}
                                            onChange={(e) =>
                                                setExpense({
                                                    ...expense,
                                                    title: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label className={label}>التصنيف</label>

                                        <select
                                            className={input}
                                            value={expense.category}
                                            onChange={(e) =>
                                                setExpense({
                                                    ...expense,
                                                    category: e.target.value,
                                                })
                                            }
                                        >
                                            {[
                                                "وقود",
                                                "صيانة",
                                                "إيجار سيارات",
                                                "رواتب",
                                                "اتصالات",
                                                "رسوم حكومية",
                                                "أخرى",
                                            ].map((x) => (
                                                <option key={x}>{x}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={label}>
                                            المبلغ (ريال)
                                        </label>

                                        <input
                                            required
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            className={input}
                                            value={expense.amount}
                                            onChange={(e) =>
                                                setExpense({
                                                    ...expense,
                                                    amount: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label className={label}>التاريخ</label>

                                        <input
                                            required
                                            type="date"
                                            className={input}
                                            value={expense.date}
                                            onChange={(e) =>
                                                setExpense({
                                                    ...expense,
                                                    date: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label className={label}>
                                            طريقة الدفع
                                        </label>

                                        <select
                                            className={input}
                                            value={expense.paymentType}
                                            onChange={(e) =>
                                                setExpense({
                                                    ...expense,
                                                    paymentType: e.target.value,
                                                })
                                            }
                                        >
                                            <option value="cash">نقدي</option>
                                            <option value="transfer">
                                                تحويل بنكي
                                            </option>
                                            <option value="card">بطاقة</option>
                                        </select>
                                    </div>

                                    <button
                                        type="submit"
                                        className={`${btn} w-full`}
                                        disabled={busy}
                                    >
                                        حفظ المصروف
                                    </button>
                                </form>
                            </section>

                            <section className="rounded-2xl bg-white p-5 shadow-sm">
                                <div className="mb-4 flex justify-between">
                                    <h3 className="font-black">
                                        سجل المصروفات
                                    </h3>

                                    <b className="text-amber-600">
                                        {money(
                                            expenses.reduce(
                                                (s, x) => s + x.amount,
                                                0
                                            )
                                        )}
                                    </b>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[550px] text-right text-sm">
                                        <thead className="bg-slate-50 text-xs text-slate-500">
                                            <tr>
                                                <th className="p-3">البيان</th>
                                                <th className="p-3">التصنيف</th>
                                                <th className="p-3">التاريخ</th>
                                                <th className="p-3">المبلغ</th>
                                                <th className="p-3">حذف</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {expenses.map((x) => (
                                                <tr
                                                    className="border-b"
                                                    key={x.id}
                                                >
                                                    <td className="p-3 font-bold">
                                                        {x.title}
                                                    </td>

                                                    <td className="p-3">
                                                        {x.category}
                                                    </td>

                                                    <td className="p-3">
                                                        {new Date(
                                                            x.date
                                                        ).toLocaleDateString("ar-SA")}
                                                    </td>

                                                    <td className="p-3 font-bold">
                                                        {money(x.amount)}
                                                    </td>

                                                    <td className="p-3">
                                                        <button
                                                            type="button"
                                                            disabled={busy}
                                                            onClick={() => {
                                                                if (
                                                                    !confirm(
                                                                        "هل تريد حذف المصروف؟"
                                                                    )
                                                                ) {
                                                                    return;
                                                                }

                                                                action(
                                                                    () =>
                                                                        request(
                                                                            `/api/admin/expenses?id=${encodeURIComponent(x.id)}`,
                                                                            {
                                                                                method: "DELETE",
                                                                            }
                                                                        ),
                                                                    "تم حذف المصروف"
                                                                );
                                                            }}
                                                            className="text-xs font-bold text-red-600 hover:text-red-800 disabled:opacity-50"
                                                        >
                                                            حذف
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    {expenses.length === 0 && (
                                        <p className="p-8 text-center text-slate-400">
                                            لا توجد مصروفات مسجلة
                                        </p>
                                    )}
                                </div>
                            </section>
                        </div>
                    )}

                    {section === "payroll" && isAdmin && (
                        <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
                            <section className="h-fit rounded-2xl bg-white p-5 shadow-sm">
                                <h3 className="mb-4 font-black">
                                    إعداد مسير راتب
                                </h3>

                                <form
                                    className="space-y-3"
                                    onSubmit={(e) => {
                                        e.preventDefault();

                                        action(
                                            async () => {
                                                await request(
                                                    "/api/admin/payroll",
                                                    {
                                                        method: "POST",
                                                        body: JSON.stringify(pay),
                                                    }
                                                );

                                                setPayroll(
                                                    await request(
                                                        payrollUrl(
                                                            pay.month,
                                                            pay.year
                                                        )
                                                    )
                                                );
                                            },
                                            "تم حفظ مسير الراتب"
                                        );
                                    }}
                                >
                                    <div>
                                        <label className={label}>الموظف</label>

                                        <select
                                            required
                                            className={input}
                                            value={pay.userId}
                                            onChange={(e) => {
                                                const u = employees.find(
                                                    (x) =>
                                                        x.id === e.target.value
                                                );

                                                setPay({
                                                    ...pay,
                                                    userId: e.target.value,
                                                    baseSalary: String(
                                                        u?.baseSalary || 0
                                                    ),
                                                });
                                            }}
                                        >
                                            <option value="">اختر الموظف</option>

                                            {employees
                                                .filter(
                                                    (x) => x.role === "courier"
                                                )
                                                .map((x) => (
                                                    <option
                                                        key={x.id}
                                                        value={x.id}
                                                    >
                                                        {x.name}
                                                    </option>
                                                ))}
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className={label}>الشهر</label>

                                            <select
                                                className={input}
                                                value={pay.month}
                                                onChange={(e) =>
                                                    setPay({
                                                        ...pay,
                                                        month: e.target.value,
                                                    })
                                                }
                                            >
                                                {Array.from(
                                                    { length: 12 },
                                                    (_, i) => (
                                                        <option
                                                            key={i + 1}
                                                            value={i + 1}
                                                        >
                                                            {i + 1}
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                        </div>

                                        <div>
                                            <label className={label}>السنة</label>

                                            <input
                                                className={input}
                                                type="number"
                                                value={pay.year}
                                                onChange={(e) =>
                                                    setPay({
                                                        ...pay,
                                                        year: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>
                                    </div>

                                    {[
                                        ["الراتب الأساسي", "baseSalary"],
                                        ["البونص", "bonus"],
                                        ["الخصومات", "deductions"],
                                    ].map(([t, k]) => (
                                        <div key={k}>
                                            <label className={label}>
                                                {t} (ريال)
                                            </label>

                                            <input
                                                className={input}
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={(pay as any)[k]}
                                                onChange={(e) =>
                                                    setPay({
                                                        ...pay,
                                                        [k]: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>
                                    ))}

                                    <div className="rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">
                                        صافي الراتب:{" "}
                                        {money(
                                            (Number(pay.baseSalary) || 0) +
                                                (Number(pay.bonus) || 0) -
                                                (Number(pay.deductions) || 0)
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={busy}
                                        className={`${btn} w-full`}
                                    >
                                        حفظ المسير
                                    </button>
                                </form>

                                <p className="mt-3 text-[11px] leading-5 text-slate-400">
                                    يتم إدخال الراتب والبونص والخصومات يدوياً
                                    حالياً؛ لم يتم تطبيق شرائح الرواتب تلقائياً
                                    قبل اعتماد قواعد الاحتساب.
                                </p>
                            </section>

                            <section className="rounded-2xl bg-white p-5 shadow-sm">
                                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="font-black">
                                        مسير الرواتب
                                    </h3>

                                    <div className="flex gap-2">
                                        <select
                                            className="rounded-lg border p-2 text-sm"
                                            value={pay.month}
                                            onChange={(e) =>
                                                setPay({
                                                    ...pay,
                                                    month: e.target.value,
                                                })
                                            }
                                        >
                                            <option value="1">يناير</option>
                                            <option value="2">فبراير</option>
                                            <option value="3">مارس</option>
                                            <option value="4">أبريل</option>
                                            <option value="5">مايو</option>
                                            <option value="6">يونيو</option>
                                            <option value="7">يوليو</option>
                                            <option value="8">أغسطس</option>
                                            <option value="9">سبتمبر</option>
                                            <option value="10">أكتوبر</option>
                                            <option value="11">نوفمبر</option>
                                            <option value="12">ديسمبر</option>
                                        </select>

                                        <input
                                            className="w-24 rounded-lg border p-2 text-sm"
                                            type="number"
                                            value={pay.year}
                                            onChange={(e) =>
                                                setPay({
                                                    ...pay,
                                                    year: e.target.value,
                                                })
                                            }
                                        />

                                        <button
                                            type="button"
                                            onClick={async () => {
                                                try {
                                                    setError("");
                                                    setPayroll(
                                                        await request(
                                                            payrollUrl(
                                                                pay.month,
                                                                pay.year
                                                            )
                                                        )
                                                    );
                                                } catch (e: any) {
                                                    setError(e.message);
                                                }
                                            }}
                                            className="rounded-lg bg-slate-100 px-3 text-xs font-bold"
                                        >
                                            عرض
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[600px] text-right text-sm">
                                        <thead className="bg-slate-50 text-xs text-slate-500">
                                            <tr>
                                                {[
                                                    "الموظف",
                                                    "أساسي",
                                                    "بونص",
                                                    "خصومات",
                                                    "الصافي",
                                                    "الحالة",
                                                ].map((x) => (
                                                    <th className="p-3" key={x}>
                                                        {x}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {payroll.map((x) => (
                                                <tr
                                                    className="border-b"
                                                    key={x.id}
                                                >
                                                    <td className="p-3 font-bold">
                                                        {x.user.name}
                                                    </td>

                                                    <td className="p-3">
                                                        {money(x.baseSalary)}
                                                    </td>

                                                    <td className="p-3">
                                                        {money(x.bonus)}
                                                    </td>

                                                    <td className="p-3">
                                                        {money(x.deductions)}
                                                    </td>

                                                    <td className="p-3 font-black text-emerald-700">
                                                        {money(x.netSalary)}
                                                    </td>

                                                    <td className="p-3">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                action(
                                                                    () =>
                                                                        request(
                                                                            "/api/admin/payroll",
                                                                            {
                                                                                method: "PATCH",
                                                                                body: JSON.stringify({
                                                                                    id: x.id,
                                                                                    status:
                                                                                        x.status ===
                                                                                        "paid"
                                                                                            ? "pending"
                                                                                            : "paid",
                                                                                }),
                                                                            }
                                                                        ),
                                                                    "تم تحديث حالة الصرف"
                                                                )
                                                            }
                                                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                                                                x.status === "paid"
                                                                    ? "bg-emerald-50 text-emerald-700"
                                                                    : "bg-amber-50 text-amber-700"
                                                            }`}
                                                        >
                                                            {x.status === "paid"
                                                                ? "تم الصرف"
                                                                : "قيد الصرف"}
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    {payroll.length === 0 && (
                                        <p className="p-8 text-center text-slate-400">
                                            لا يوجد مسير رواتب لهذه الفترة
                                        </p>
                                    )}
                                </div>
                            </section>
                        </div>
                    )}

                    {editingEmployee && (
                        <div
                            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
                            onClick={(e) => {
                                if (e.target === e.currentTarget) {
                                    setEditingEmployee(null);
                                }
                            }}
                        >
                            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
                                <div className="mb-5 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900">
                                            تعديل بيانات الموظف
                                        </h3>

                                        <p className="mt-1 text-xs text-slate-400">
                                            {editingEmployee.email}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setEditingEmployee(null)
                                        }
                                        className="rounded-lg border p-2 text-slate-500 hover:bg-slate-50"
                                    >
                                        <X size={19} />
                                    </button>
                                </div>

                                <form
                                    onSubmit={saveEmployeeEdit}
                                    className="space-y-4"
                                >
                                    <div>
                                        <label className={label}>
                                            الاسم الكامل
                                        </label>

                                        <input
                                            required
                                            className={input}
                                            value={editForm.name}
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    name: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div>
                                        <label className={label}>
                                            رقم الدخول
                                        </label>

                                        <input
                                            disabled
                                            className={`${input} cursor-not-allowed bg-slate-100`}
                                            value={editingEmployee.email}
                                            dir="ltr"
                                        />
                                    </div>

                                    <div>
                                        <label className={label}>
                                            المسمى الوظيفي
                                        </label>

                                        <input
                                            className={input}
                                            value={editForm.jobTitle}
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    jobTitle: e.target.value,
                                                })
                                            }
                                        />
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div>
                                            <label className={label}>
                                                الراتب الأساسي
                                            </label>

                                            <input
                                                required
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                className={input}
                                                value={editForm.baseSalary}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        baseSalary: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className={label}>
                                                الصلاحية
                                            </label>

                                            <select
                                                className={input}
                                                value={editForm.role}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        role: e.target.value,
                                                    })
                                                }
                                            >
                                                <option value="courier">
                                                    مندوب توصيل
                                                </option>
                                                <option value="admin">
                                                    مدير النظام
                                                </option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className={label}>
                                            حالة الحساب
                                        </label>

                                        <select
                                            className={input}
                                            value={
                                                editForm.isActive
                                                    ? "active"
                                                    : "inactive"
                                            }
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    isActive:
                                                        e.target.value ===
                                                        "active",
                                                })
                                            }
                                        >
                                            <option value="active">نشط</option>
                                            <option value="inactive">
                                                موقوف
                                            </option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className={label}>
                                            كلمة المرور الجديدة (اختياري)
                                        </label>

                                        <input
                                            type="password"
                                            minLength={8}
                                            className={input}
                                            placeholder="اتركها فارغة إذا لا تريد تغييرها"
                                            value={editForm.password}
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    password: e.target.value,
                                                })
                                            }
                                        />

                                        <p className="mt-1 text-[11px] text-slate-400">
                                            إذا أدخلت كلمة مرور جديدة يجب ألا
                                            تقل عن 8 أحرف.
                                        </p>
                                    </div>

                                    <div className="flex gap-3 pt-2">
                                        <button
                                            type="submit"
                                            disabled={
                                                busy || !editForm.name.trim()
                                            }
                                            className={`${btn} flex-1`}
                                        >
                                            {busy
                                                ? "جاري الحفظ..."
                                                : "حفظ التعديلات"}
                                        </button>

                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={() =>
                                                setEditingEmployee(null)
                                            }
                                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                                        >
                                            إلغاء
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {busy && (
                        <div className="text-center text-xs text-slate-400">
                            جاري تنفيذ العملية...
                        </div>
                    )}

                    {!isAdmin && section !== "reports" && (
                        <div className="rounded-2xl bg-white p-8 text-center">
                            هذه الصفحة متاحة للإدارة فقط.
                        </div>
                    )}

                    <footer className="pt-4 text-center text-[11px] text-slate-400">
                        © {new Date().getFullYear()} عايض البقمي للخدمات
                        اللوجستية — نظام إدارة العمليات
                    </footer>
                </div>
            </main>
        </div>
    );
}
