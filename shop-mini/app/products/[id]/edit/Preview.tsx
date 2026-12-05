"use client";

import { memo } from "react";

// ✅ memo: props که عوض نشده‌اند → رندر نمی‌شود
export const Preview = memo(function Preview({
                                                 name,
                                                 price,
                                             }: {
    name: string;
    price: number;
}) {
    // این خط در Console چاپ می‌شود — برای دیدن تعداد رندر
    console.log("Preview rendered");

    return (
        <div className="rounded border bg-gray-50 p-4">
            <div className="text-sm text-gray-600">پیش‌نمایش:</div>
            <div className="font-bold">{name}</div>
            <div>{price.toLocaleString("fa-IR")} تومان</div>
        </div>
    );
});