import { NextRequest, NextResponse } from "next/server";
import { mockProducts } from "@/lib/mocks/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
    const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

    // شبیه‌سازی تأخیر شبکه برای تست debounce و race
    await new Promise((r) => setTimeout(r, 100 + Math.random() * 300));

    const filtered = q
        ? mockProducts.filter((p) => p.name.includes(q))
        : mockProducts;

    return NextResponse.json({ items: filtered, total: filtered.length });
}