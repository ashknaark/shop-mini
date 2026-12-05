"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchProducts } from "@/lib/api/products";
import {AddToCartButton} from "./[id]/AddToCartButton";

export function ProductList() {
    const [text, setText] = useState("");
    const [query, setQuery] = useState("");

    // debounce با cleanup درست
    useEffect(() => {
        const id = setTimeout(() => setQuery(text), 300);
        return () => clearTimeout(id);
    }, [text]);

    const { data, isFetching, isError, error } = useQuery({
        queryKey: ["products", query],
        queryFn: ({ signal }) => fetchProducts(query, signal),
    });

    return (
        <div className="space-y-4">
            <input
                className="w-full rounded border p-2"
                placeholder="جستجو…"
                value={text}
                onChange={(e) => setText(e.target.value)}
            />

            {isFetching && (
                <p className="text-sm text-gray-500">در حال بارگذاری…</p>
            )}

            {isError && (
                <p className="text-sm text-red-600">خطا: {(error as Error).message}</p>
            )}

            {data && data.items.length === 0 && (
                <p className="text-sm text-gray-500">چیزی پیدا نشد.</p>
            )}

            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {data?.items.map((p) => (
                    <li key={p.id}>
                        <Link
                            href={`/products/${p.id}`}
                            className="block rounded border p-3 transition hover:shadow-md"
                        >
                            <img
                                src={p.image}
                                alt={p.name}
                                className="mb-2 h-24 w-full rounded object-cover"
                            />
                            <div className="font-medium">{p.name}</div>
                            <div className="text-sm text-gray-600">
                                {p.price.toLocaleString("fa-IR")} تومان
                            </div>
                            <div className="text-xs text-gray-400">موجودی: {p.stock}</div>
                            <AddToCartButton product={p} />
                        </Link>


                    </li>
                ))}
            </ul>
        </div>
    );
}