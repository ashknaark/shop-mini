"use client";

import { useCartStore } from "@/lib/store/cart";
import type { Product } from "@/lib/schema/product";

export function AddToCartButton({ product }: { product: Product }) {
    const add = useCartStore((s) => s.add);

    return (
        <button
            type="button"
            onClick={() => add(product)}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
            افزودن به سبد خرید
        </button>
    );
}