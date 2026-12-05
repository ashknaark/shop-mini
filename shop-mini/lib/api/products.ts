import {
    productListResponseSchema,
    type ProductListResponse,
} from "@/lib/schema/product";

export async function fetchProducts(
    query: string,
    signal?: AbortSignal
): Promise<ProductListResponse> {
    const url = `/api/products${query ? `?q=${encodeURIComponent(query)}` : ""}`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = await res.json();
    return productListResponseSchema.parse(raw);
}