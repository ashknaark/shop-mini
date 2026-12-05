"use client";

import { useState } from "react";
import { useCartCount } from "@/lib/store/cart";
import { CartDrawer } from "./CartDrawer";

export function CartButton() {
    const [open, setOpen] = useState(false);
    const count = useCartCount();

    return (
        <>
            <button
                onClick={() => setOpen(true)}
                className="relative rounded border px-3 py-1 hover:bg-gray-50"
            >
                سبد خرید
                {count > 0 && (
                    <span className="absolute -top-2 -end-2 rounded-full bg-red-600 px-1.5 text-xs text-white">
            {count.toLocaleString("fa-IR")}
          </span>
                )}
            </button>

            <CartDrawer open={open} onClose={() => setOpen(false)} />
        </>
    );
}