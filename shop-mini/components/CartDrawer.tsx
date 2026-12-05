"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCartStore, useCartTotal } from "@/lib/store/cart";

export function CartDrawer({open, onClose,}: { open: boolean; onClose: () => void; }) {
    const items = useCartStore((s) => s.items);
    const inc = useCartStore((s) => s.inc);
    const dec = useCartStore((s) => s.dec);
    const remove = useCartStore((s) => s.remove);
    const total = useCartTotal();


    useEffect(() => {
        if (!open) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKey);
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex"
            role="dialog"
            aria-modal="true"
            aria-label="سبد خرید"
        >
            {/* overlay */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={onClose}
                aria-hidden="true"
            />

            {/* panel */}
            <aside className="relative ms-auto flex h-full w-full max-w-md flex-col bg-white shadow-xl">
                <header className="flex items-center justify-between border-b p-4">
                    <h2 className="text-lg font-bold">سبد خرید</h2>
                    <button
                        onClick={onClose}
                        className="rounded px-2 py-1 hover:bg-gray-100"
                        aria-label="بستن"
                    >
                        ✕
                    </button>
                </header>

                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                    {items.length === 0 && (
                        <p className="text-sm text-gray-500">سبد خالی است.</p>
                    )}

                    {items.map((item) => (
                        <div
                            key={item.product.id}
                            className="flex items-center gap-3 rounded border p-3"
                        >
                            <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="h-14 w-14 rounded object-cover"
                            />
                            <div className="flex-1">
                                <div className="font-medium">{item.product.name}</div>
                                <div className="text-sm text-gray-600">
                                    {item.product.price.toLocaleString("fa-IR")} تومان
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => dec(item.product.id)}
                                    className="rounded border px-2"
                                    aria-label="کاهش"
                                >
                                    −
                                </button>
                                <span className="w-6 text-center">{item.quantity}</span>
                                <button
                                    onClick={() => inc(item.product.id)}
                                    className="rounded border px-2"
                                    aria-label="افزایش"
                                >
                                    +
                                </button>
                            </div>
                            <button
                                onClick={() => remove(item.product.id)}
                                className="text-xs text-red-600 hover:underline"
                            >
                                حذف
                            </button>
                        </div>
                    ))}
                </div>

                <footer className="border-t p-4">
                    <div className="mb-3 flex justify-between text-sm">
                        <span>جمع کل:</span>
                        <span className="font-bold">
              {total.toLocaleString("fa-IR")} تومان
            </span>
                    </div>
                    <Link
                        href="/checkout"
                        onClick={onClose}
                        className={`block rounded bg-blue-600 py-2 text-center text-white ${
                            items.length === 0 ? "pointer-events-none opacity-50" : ""
                        }`}
                    >
                        ادامه خرید
                    </Link>
                </footer>
            </aside>
        </div>
    );
}