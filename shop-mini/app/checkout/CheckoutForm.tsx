"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore, useCartTotal } from "@/lib/store/cart";
import { OrderInputSchema } from "@/lib/schema/Order";

type Step = 1 | 2 | 3;

type Draft = {
    customerName: string;
    address: string;
    phone: string;
    paymentMethod: "gateway" | "card";
};

const EMPTY_DRAFT: Draft = {
    customerName: "",
    address: "",
    phone: "",
    paymentMethod: "gateway",
};

const DRAFT_KEY = "checkout-draft";
const IDEM_KEY = "checkout-idempotency-key";

export function CheckoutForm() {
    const router = useRouter();
    const items = useCartStore((s) => s.items);
    const total = useCartTotal();
    const clear = useCartStore((s) => s.clear);

    // ✅ state persistence: draft از sessionStorage بازیابی می‌شود
    const [draft, setDraft] = useState<Draft>(() => {
        if (typeof window === "undefined") return EMPTY_DRAFT;
        const saved = sessionStorage.getItem(DRAFT_KEY);
        if (!saved) return EMPTY_DRAFT;
        try {
            return { ...EMPTY_DRAFT, ...JSON.parse(saved) };
        } catch {
            return EMPTY_DRAFT;
        }
    });

    // ✅ idempotencyKey: یک بار ساخته می‌شود، در sessionStorage می‌ماند
    const [idempotencyKey] = useState<string>(() => {
        if (typeof window === "undefined") return "";
        const saved = sessionStorage.getItem(IDEM_KEY);
        if (saved) return saved;
        const key = crypto.randomUUID();
        sessionStorage.setItem(IDEM_KEY, key);
        return key;
    });

    const [step, setStep] = useState<Step>(1);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState<{ orderId: string } | null>(null);

    // هر تغییر draft را در sessionStorage ذخیره کن
    useEffect(() => {
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    }, [draft]);

    const update = (field: keyof Draft, value: string) => {
        setDraft((d) => ({ ...d, [field]: value }));
        setErrors((e) => ({ ...e, [field]: "" }));
    };

    const validateStep1 = () => {
        const errs: Record<string, string> = {};
        if (draft.customerName.trim().length < 2) errs.customerName = "نام را وارد کن";
        if (draft.address.trim().length < 10) errs.address = "آدرس کامل‌تر";
        if (!/^09\d{9}$/.test(draft.phone)) errs.phone = "موبایل معتبر نیست";
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const next = () => {
        if (step === 1 && !validateStep1()) return;
        setStep((s) => (s === 3 ? 3 : ((s + 1) as Step)));
    };

    const prev = () => setStep((s) => (s === 1 ? 1 : ((s - 1) as Step)));

    const submit = async () => {
        // ✅ guard سمت کلاینت برای دوبار کلیک
        if (submitting) return;

        const payload = {
            customerName: draft.customerName.trim(),
            address: draft.address.trim(),
            phone: draft.phone,
            paymentMethod: draft.paymentMethod,
            items: items.map((i) => ({
                productId: i.product.id,
                quantity: i.quantity,
            })),
            idempotencyKey,
        };

        // ✅ اعتبارسنجی با همان schema سمت سرور
        const parsed = OrderInputSchema.safeParse(payload);
        if (!parsed.success) {
            const fieldErrors: Record<string, string> = {};
            parsed.error.issues.forEach((issue) => {
                fieldErrors[issue.path[0] as string] = issue.message;
            });
            setErrors(fieldErrors);
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(parsed.data),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "خطا در ثبت سفارش");

            // موفقیت
            setResult({ orderId: data.orderId });
            clear(); // سبد خرید را خالی کن
            sessionStorage.removeItem(DRAFT_KEY);
            sessionStorage.removeItem(IDEM_KEY);
        } catch (err) {
            // ✅ در صورت خطا، idempotencyKey پاک نمی‌شود → retry همان سفارش است
            setErrors({ form: (err as Error).message });
        } finally {
            setSubmitting(false);
        }
    };

    if (result) {
        return (
            <div className="rounded border p-6 text-center">
                <h2 className="mb-2 text-xl font-bold text-green-700">
                    ✅ سفارش ثبت شد
                </h2>
                <p className="mb-4">
                    کد سفارش: <strong dir="ltr">{result.orderId}</strong>
                </p>
                <button
                    onClick={() => router.push("/products")}
                    className="rounded bg-blue-600 px-4 py-2 text-white"
                >
                    بازگشت به محصولات
                </button>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="rounded border p-6 text-center text-gray-600">
                سبد خرید خالی است. اول محصول اضافه کن.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* stepper */}
            <div className="flex items-center justify-center gap-2 text-sm">
                {[1, 2, 3].map((n) => (
                    <div key={n} className="flex items-center gap-2">
            <span
                className={`flex h-7 w-7 items-center justify-center rounded-full ${
                    step >= n
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-600"
                }`}
            >
              {n}
            </span>
                        {n < 3 && <span className="text-gray-400">—</span>}
                    </div>
                ))}
            </div>

            <div className="rounded border p-4">
                {step === 1 && (
                    <div className="space-y-3">
                        <h2 className="font-bold">اطلاعات ارسال</h2>
                        <div>
                            <label className="mb-1 block text-sm">نام</label>
                            <input
                                className="w-full rounded border p-2"
                                value={draft.customerName}
                                onChange={(e) => update("customerName", e.target.value)}
                            />
                            {errors.customerName && (
                                <p className="mt-1 text-xs text-red-600">
                                    {errors.customerName}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1 block text-sm">آدرس</label>
                            <textarea
                                className="w-full rounded border p-2"
                                rows={3}
                                value={draft.address}
                                onChange={(e) => update("address", e.target.value)}
                            />
                            {errors.address && (
                                <p className="mt-1 text-xs text-red-600">{errors.address}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1 block text-sm">موبایل</label>
                            <input
                                className="w-full rounded border p-2"
                                dir="ltr"
                                placeholder="09xxxxxxxxx"
                                value={draft.phone}
                                onChange={(e) => update("phone", e.target.value)}
                            />
                            {errors.phone && (
                                <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                            )}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-3">
                        <h2 className="font-bold">روش پرداخت</h2>
                        <label className="flex items-center gap-2 rounded border p-3">
                            <input
                                type="radio"
                                checked={draft.paymentMethod === "gateway"}
                                onChange={() => update("paymentMethod", "gateway")}
                            />
                            درگاه پرداخت آنلاین
                        </label>
                        <label className="flex items-center gap-2 rounded border p-3">
                            <input
                                type="radio"
                                checked={draft.paymentMethod === "card"}
                                onChange={() => update("paymentMethod", "card")}
                            />
                            کارت به کارت
                        </label>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-3">
                        <h2 className="font-bold">بررسی نهایی</h2>
                        <div className="rounded bg-gray-50 p-3 text-sm">
                            <p>نام: {draft.customerName}</p>
                            <p>آدرس: {draft.address}</p>
                            <p dir="ltr" className="text-right">
                                موبایل: {draft.phone}
                            </p>
                            <p>
                                پرداخت:{" "}
                                {draft.paymentMethod === "gateway" ? "درگاه" : "کارت به کارت"}
                            </p>
                        </div>
                        <div className="rounded bg-gray-50 p-3 text-sm">
                            {items.map((i) => (
                                <div key={i.product.id} className="flex justify-between">
                  <span>
                    {i.product.name} × {i.quantity}
                  </span>
                                    <span>
                    {(i.product.price * i.quantity).toLocaleString("fa-IR")}{" "}
                                        تومان
                  </span>
                                </div>
                            ))}
                            <div className="mt-2 flex justify-between border-t pt-2 font-bold">
                                <span>جمع کل:</span>
                                <span>{total.toLocaleString("fa-IR")} تومان</span>
                            </div>
                        </div>
                        {errors.form && (
                            <p className="text-sm text-red-600">{errors.form}</p>
                        )}
                    </div>
                )}
            </div>

            <div className="flex justify-between">
                <button
                    onClick={prev}
                    disabled={step === 1}
                    className="rounded border px-4 py-2 disabled:opacity-50"
                >
                    قبلی
                </button>

                {step < 3 ? (
                    <button
                        onClick={next}
                        className="rounded bg-blue-600 px-4 py-2 text-white"
                    >
                        بعدی
                    </button>
                ) : (
                    <button
                        onClick={submit}
                        disabled={submitting}
                        className="rounded bg-green-600 px-4 py-2 text-white disabled:opacity-50"
                    >
                        {submitting ? "در حال ثبت…" : "ثبت سفارش"}
                    </button>
                )}
            </div>
        </div>
    );
}