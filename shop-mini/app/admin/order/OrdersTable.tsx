"use client";

import { useQuery } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useEffect, useRef, useState ,memo } from "react";
import type { Order } from "@/lib/schema/Order";


const Row = memo(function Row({ order }: { order: Order }) {
    const statusLabel: Record<Order["status"], string> = {
        pending: "در انتظار",
        paid: "پرداخت‌شده",
        shipped: "ارسال‌شده",
        cancelled: "لغو‌شده",
    };
    const statusColor: Record<Order["status"], string> = {
        pending: "bg-yellow-100 text-yellow-800",
        paid: "bg-green-100 text-green-800",
        shipped: "bg-blue-100 text-blue-800",
        cancelled: "bg-red-100 text-red-800",
    };

    return (
        <div className="grid grid-cols-6 items-center gap-2 border-b px-3 text-sm">
            <span dir="ltr" className="font-mono text-xs">{order.id}</span>
            <span>{order.customerName}</span>
            <span className="text-xs">{order.itemCount} آیتم</span>
            <span>{order.total.toLocaleString("fa-IR")}</span>
            <span>
        <span className={`rounded px-2 py-0.5 text-xs ${statusColor[order.status]}`}>
          {statusLabel[order.status]}
        </span>
      </span>
            <span className="text-xs text-gray-500" dir="ltr">
        {new Date(order.createdAt).toLocaleDateString("fa-IR")}
      </span>
        </div>
    );
});


async function fetchOrders(query: string, signal?: AbortSignal) {
    const url = `/api/orders${query ? `?q=${encodeURIComponent(query)}` : ""}`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json() as Promise<{ items: Order[]; total: number }>;
}

export function OrdersTable() {
    const [text, setText] = useState("");
    const [query, setQuery] = useState("");

    // debounce
    useEffect(() => {
        const id = setTimeout(() => setQuery(text), 300);
        return () => clearTimeout(id);
    }, [text]);

    const { data, isFetching, isError, error } = useQuery({
        queryKey: ["orders", query],
        queryFn: ({ signal }) => fetchOrders(query, signal),
    });

    const rows = data?.items ?? [];

    // ─── Virtualization ───
    const parentRef = useRef<HTMLDivElement>(null);
    const virtualizer = useVirtualizer({
        count: rows.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 44,    // ارتفاع تقریبی هر ردیف
        overscan: 10,              // ۱۰ ردیف اضافه بالا/پایین
    });

    return (
        <div className="space-y-3">
            <input
                className="w-full rounded border p-2"
                placeholder="جستجو بر اساس نام یا کد سفارش…"
                value={text}
                onChange={(e) => setText(e.target.value)}
            />

            <div className="text-sm text-gray-600">
                {data && (
                    <>
                        نمایش {rows.length.toLocaleString("fa-IR")} سفارش —{" "}
                        {virtualizer.getVirtualItems().length} ردیف در DOM
                    </>
                )}
                {isFetching && " (در حال بارگذاری…)"}
            </div>

            {isError && (
                <p className="text-sm text-red-600">خطا: {(error as Error).message}</p>
            )}

            {/* هدر */}
            <div className="grid grid-cols-6 gap-2 rounded-t border-b-2 bg-gray-50 px-3 py-2 text-xs font-bold">
                <span>کد</span>
                <span>مشتری</span>
                <span>تعداد</span>
                <span>مبلغ (تومان)</span>
                <span>وضعیت</span>
                <span>تاریخ</span>
            </div>

            {/* بدنه virtualized */}
            <div
                ref={parentRef}
                className="overflow-auto rounded-b border"
                style={{ height: 600 }}   // ارتفاع ثابت — الزامی برای virtualizer
            >
                <div
                    style={{
                        height: virtualizer.getTotalSize(),
                        position: "relative",
                    }}
                >
                    {virtualizer.getVirtualItems().map((vi) => {
                        const order = rows[vi.index];
                        return (
                            <div
                                key={order.id}
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    height: vi.size,
                                    transform: `translateY(${vi.start}px)`,
                                }}
                            >
                                <Row order={order} />
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}