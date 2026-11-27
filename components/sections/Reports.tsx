
"use client";

import { useEffect, useMemo, useState } from "react";

type Company = "تاميكس" | "ديليكس" | "شيبا";

type Report = {
  id: string;
  date: string;
  name: string;
  company: Company;
  loaded: number;
  delivered: number;
  rate: number;
};

const companies: Company[] = ["تاميكس", "ديليكس", "شيبا"];

const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

const formatDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  return new Intl.DateTimeFormat("ar-EG-u-ca-gregory-nu-latn", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(`${value}T00:00:00`));
};

export default function Reports() {
  const [date, setDate] = useState(today());
  const [name, setName] = useState("");
  const [company, setCompany] = useState<Company>("تاميكس");
  const [loaded, setLoaded] = useState("");
  const [delivered, setDelivered] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingReports, setLoadingReports] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadReports = async () => {
    setLoadingReports(true);

    try {
      const response = await fetch("/api/reports", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "تعذر تحميل التقارير");
      }

      setReports(Array.isArray(result) ? result : []);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "حدث خطأ أثناء تحميل التقارير",
      );
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    void loadReports();
  }, []);

  const rate = useMemo(() => {
    const total = Number(loaded);
    const completed = Number(delivered);

    if (!total || total <= 0 || completed < 0) return 0;

    return Math.min((completed / total) * 100, 100);
  }, [loaded, delivered]);

  // حفظ التقرير
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    const totalLoaded = Number(loaded);
    const totalDelivered = Number(delivered);

    if (!name.trim()) {
      return setMessage("من فضلك أدخل اسم المندوب");
    }

    if (!companies.includes(company)) {
      return setMessage("من فضلك اختر شركة صحيحة");
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return setMessage("من فضلك اختر تاريخًا صحيحًا");
    }

    if (
      !Number.isInteger(totalLoaded) ||
      !Number.isInteger(totalDelivered) ||
      totalLoaded < 0 ||
      totalDelivered < 0
    ) {
      return setMessage("من فضلك أدخل أعداد شحنات صحيحة");
    }

    if (totalLoaded === 0) {
      return setMessage("عدد الشحنات المحملة يجب أن يكون أكبر من صفر");
    }

    if (totalDelivered > totalLoaded) {
      return setMessage(
        "عدد الشحنات المسلمة لا يمكن أن يتجاوز المحملة",
      );
    }

    try {
      setSaving(true);

      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date,
          name: name.trim(),
          company,
          loaded: totalLoaded,
          delivered: totalDelivered,
          rate: (totalDelivered / totalLoaded) * 100,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "تعذر حفظ التقرير");
      }

      setMessage("تم حفظ التقرير بنجاح ✓");

      setName("");
      setCompany("تاميكس");
      setLoaded("");
      setDelivered("");
      setDate(today());

      await loadReports();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "حدث خطأ أثناء حفظ التقرير",
      );
    } finally {
      setSaving(false);
    }
  };

  // حذف التقرير
  const handleDelete = async (id: string) => {
    if (!window.confirm("هل تريد حذف هذا التقرير نهائيًا؟")) {
      return;
    }

    setMessage("");

    try {
      setDeletingId(id);

      const response = await fetch(
        `/api/reports/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "تعذر حذف التقرير");
      }

      setReports((prev) => prev.filter((r) => r.id !== id));
      setMessage("تم حذف التقرير بنجاح");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "حدث خطأ أثناء حذف التقرير",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // البحث والفلاتر
  const filteredReports = useMemo(
    () =>
      reports.filter((report) => {
        const matchesName = report.name
          .toLowerCase()
          .includes(search.trim().toLowerCase());

        const matchesCompany =
          !companyFilter || report.company === companyFilter;

        const matchesFrom = !fromDate || report.date >= fromDate;
        const matchesTo = !toDate || report.date <= toDate;

        return (
          matchesName &&
          matchesCompany &&
          matchesFrom &&
          matchesTo
        );
      }),
    [reports, search, companyFilter, fromDate, toDate],
  );

  // إجمالي الإحصائيات
  const totals = useMemo(() => {
    const loadedTotal = filteredReports.reduce(
      (sum, r) => sum + r.loaded,
      0,
    );

    const deliveredTotal = filteredReports.reduce(
      (sum, r) => sum + r.delivered,
      0,
    );

    return {
      loaded: loadedTotal,
      delivered: deliveredTotal,
      rate: loadedTotal
        ? (deliveredTotal / loadedTotal) * 100
        : 0,
    };
  }, [filteredReports]);

  // تصدير Excel / CSV
  const exportCsv = () => {
    const rows = [
      [
        "التاريخ",
        "اسم المندوب",
        "اسم الشركة",
        "الشحنات المحملة",
        "الشحنات المسلمة",
        "نسبة التسليم",
      ],
      ...filteredReports.map((r) => [
        r.date,
        r.name,
        r.company || "تاميكس",
        String(r.loaded),
        String(r.delivered),
        `${Number(r.rate).toFixed(1)}%`,
      ]),
    ];

    const csv =
      "\uFEFF" +
      rows
        .map((row) =>
          row
            .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
            .join(","),
        )
        .join("\r\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `reports-${today()}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="section-pad container-shell mt-11 space-y-6 pb-12"
      dir="rtl"
    >
      {/* نموذج إضافة التقرير */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-lg md:p-8">
        <div className="mb-8 flex items-center gap-3 border-b border-gray-100 pb-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-xl">
            📋
          </div>

          <div>
            <h3 className="text-xl font-black">بيانات التقرير</h3>
            <p className="text-sm text-gray-400">
              سجّل أداء الشحنات للمندوب
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {/* التاريخ */}
            <div>
              <label className="mb-2 block text-sm font-bold">
                التاريخ
              </label>

              <input
                type="date"
                lang="en-GB"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="h-14 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 outline-none focus:border-[#e9ae16] focus:ring-2 focus:ring-amber-100"
              />
            </div>

            {/* اسم المندوب */}
            <div>
              <label className="mb-2 block text-sm font-bold">
                اسم المندوب
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اسم المندوب"
                className="h-14 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 outline-none focus:border-[#e9ae16] focus:ring-2 focus:ring-amber-100"
                required
              />
            </div>

            {/* اسم الشركة */}
            <div>
              <label className="mb-2 block text-sm font-bold">
                اسم الشركة
              </label>

              <select
                value={company}
                onChange={(e) => setCompany(e.target.value as Company)}
                required
                className="h-14 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 outline-none focus:border-[#e9ae16] focus:ring-2 focus:ring-amber-100"
              >
                {companies.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* الشحنات المحملة */}
            <div>
              <label className="mb-2 block text-sm font-bold">
                الشحنات المحملة
              </label>

              <input
                type="number"
                min="1"
                step="1"
                value={loaded}
                onChange={(e) => setLoaded(e.target.value)}
                placeholder="أدخل العدد"
                className="h-14 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 outline-none focus:border-[#e9ae16] focus:ring-2 focus:ring-amber-100"
                required
              />
            </div>

            {/* الشحنات المسلمة */}
            <div>
              <label className="mb-2 block text-sm font-bold">
                الشحنات المسلمة
              </label>

              <input
                type="number"
                min="0"
                step="1"
                value={delivered}
                onChange={(e) => setDelivered(e.target.value)}
                placeholder="أدخل العدد"
                className="h-14 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 outline-none focus:border-[#e9ae16] focus:ring-2 focus:ring-amber-100"
                required
              />
            </div>

            {/* نسبة التسليم */}
            <div>
              <label className="mb-2 block text-sm font-bold">
                نسبة التسليم
              </label>

              <div className="flex h-14 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-2xl font-black text-blue-700">
                {rate.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* شريط نسبة الإنجاز */}
          <div className="mt-6">
            <div className="mb-2 flex justify-between text-xs font-bold text-gray-500">
              <span>نسبة الإنجاز</span>
              <span>{rate.toFixed(1)}%</span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#e5a500] to-[#f7ca50] transition-all"
                style={{ width: `${rate}%` }}
              />
            </div>
          </div>

          {/* الرسائل */}
          {message && (
            <div
              className="mt-5 rounded-xl bg-blue-50 p-3 text-center text-sm font-bold text-blue-800"
              role="status"
            >
              {message}
            </div>
          )}

          {/* زر الحفظ */}
          <div className="mt-7 flex justify-center">
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#f5b91c] px-12 py-4 font-black text-[#082653] shadow-md transition hover:-translate-y-1 hover:bg-[#e9aa08] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {saving ? "⏳ جاري الحفظ..." : "💾 حفظ التقرير"}
            </button>
          </div>
        </form>
      </section>

      {/* جدول التقارير */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-lg md:p-8">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-xl">
              🕒
            </div>

            <div>
              <h3 className="text-xl font-black">التقارير</h3>
              <p className="text-sm text-gray-400">
                بيانات التقارير من قاعدة البيانات عبر API
              </p>
            </div>
          </div>

          {/* الأزرار */}
          <div className="flex flex-wrap gap-2 print:hidden">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث باسم المندوب..."
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm outline-none focus:border-[#e9ae16]"
            />

            <button
              type="button"
              onClick={() => {
                setFromDate("");
                setToDate("");
                setSearch("");
                setCompanyFilter("");
              }}
              className="rounded-xl border px-4 py-2 text-sm font-bold"
            >
              مسح الفلاتر
            </button>

            <button
              type="button"
              onClick={() => void loadReports()}
              className="rounded-xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-800"
            >
              ↻ تحديث
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="rounded-xl bg-green-700 px-4 py-2 text-sm font-bold text-white"
            >
              ⬇ Excel / CSV
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl bg-[#082653] px-5 py-2 text-sm font-bold text-white"
            >
              🖨 طباعة
            </button>
          </div>
        </div>

        {/* الفلاتر */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* فلتر الشركة */}
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-500">
              فلترة حسب الشركة
            </label>

            <select
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3"
            >
              <option value="">كل الشركات</option>

              {companies.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* من تاريخ */}
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-500">
              من تاريخ
            </label>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3"
            />
          </div>

          {/* إلى تاريخ */}
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-500">
              إلى تاريخ
            </label>

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3"
            />
          </div>
        </div>

        {/* الإحصائيات */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-blue-50 p-4">
            <p className="text-sm text-blue-700">
              إجمالي الشحنات المحملة
            </p>

            <p className="mt-1 text-2xl font-black text-blue-900">
              {totals.loaded.toLocaleString("ar-SA")}
            </p>
          </div>

          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-sm text-green-700">
              إجمالي الشحنات المسلمة
            </p>

            <p className="mt-1 text-2xl font-black text-green-900">
              {totals.delivered.toLocaleString("ar-SA")}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 p-4">
            <p className="text-sm text-amber-700">
              نسبة التسليم الإجمالية
            </p>

            <p className="mt-1 text-2xl font-black text-amber-900">
              {totals.rate.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* الجدول */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-center">
            <thead>
              <tr className="bg-[#082653] text-white">
                <th className="rounded-tr-xl p-4 text-sm">#</th>
                <th className="p-4 text-sm">التاريخ</th>
                <th className="p-4 text-sm">اسم المندوب</th>
                <th className="p-4 text-sm">الشركة</th>
                <th className="p-4 text-sm">المحملة</th>
                <th className="p-4 text-sm">المسلمة</th>
                <th className="p-4 text-sm">النسبة</th>
                <th className="rounded-tl-xl p-4 text-sm print:hidden">
                  الإجراءات
                </th>
              </tr>
            </thead>

            <tbody>
              {loadingReports ? (
                <tr>
                  <td colSpan={8} className="p-10 text-gray-500">
                    ⏳ جاري تحميل التقارير...
                  </td>
                </tr>
              ) : filteredReports.length ? (
                filteredReports.map((report, index) => (
                  <tr
                    key={report.id}
                    className="border-b border-gray-100 transition hover:bg-blue-50/50"
                  >
                    <td className="p-4 font-bold">{index + 1}</td>

                    <td className="p-4 text-sm font-semibold">
                      {formatDate(report.date)}
                    </td>

                    <td className="p-4 font-bold">{report.name}</td>

                    {/* الشركة */}
                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-black ${
                          report.company === "تاميكس"
                            ? "bg-amber-50 text-amber-700"
                            : report.company === "ديليكس"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-green-50 text-green-700"
                        }`}
                      >
                        {report.company || "تاميكس"}
                      </span>
                    </td>

                    <td className="p-4 font-bold text-blue-700">
                      {report.loaded}
                    </td>

                    <td className="p-4 font-bold text-green-700">
                      {report.delivered}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-green-50 px-3 py-1 text-sm font-black text-green-700">
                        {Number(report.rate).toFixed(1)}%
                      </span>
                    </td>

                    <td className="p-4 print:hidden">
                      <button
                        type="button"
                        disabled={deletingId === report.id}
                        onClick={() => void handleDelete(report.id)}
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
                      >
                        {deletingId === report.id
                          ? "جارٍ الحذف..."
                          : "حذف"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="p-12 text-center text-gray-400"
                  >
                    <div className="mb-3 text-4xl">📭</div>
                    لا توجد تقارير مطابقة
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* عدد التقارير */}
        <div className="mt-5 flex justify-between border-t border-gray-100 pt-5 text-sm">
          <span className="font-bold text-gray-500">
            عدد التقارير المعروضة
          </span>

          <span className="font-black text-[#082653]">
            {filteredReports.length} تقرير
          </span>
        </div>
      </section>

      {/* تنسيق الطباعة */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }

          .container-shell,
          .container-shell * {
            visibility: visible;
          }

          .container-shell {
            position: absolute;
            inset: 0;
            width: 100%;
            margin: 0 !important;
            padding: 0 !important;
          }

          button,
          input,
          select {
            display: none !important;
          }

          section {
            box-shadow: none !important;
            break-inside: avoid;
          }

          table {
            min-width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
}
