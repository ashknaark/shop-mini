import { NextRequest, NextResponse } from "next/server";
import { OrderInputSchema } from "@/lib/schema/Order";
import { orderStore, nextOrderId ,mockOrders } from "@/lib/mocks/orders-db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
    const body = await req.json().catch(() => null);
    const parsed = OrderInputSchema.safeParse(body);

    if (!parsed.success) {
        return NextResponse.json(
            { error: "داده نامعتبر", details: parsed.error.issues },
            { status: 400 }
        );
    }

    const { idempotencyKey } = parsed.data;

    const existingOrder = orderStore.get(idempotencyKey);
    if (existingOrder) {
        return NextResponse.json(
            { orderId: existingOrder.orderId, duplicate: true },
            { status: 200 }
        );
    }

    // شبیه‌سازی پردازش
    await new Promise((r) => setTimeout(r, 800));

    const orderId = nextOrderId();
    orderStore.set(idempotencyKey, { orderId, createdAt: Date.now() });

    return NextResponse.json(
        { orderId, duplicate: false },
        { status: 201 }
    );
}

export async function GET(req: NextRequest) {
    const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() ?? "";

    // شبیه‌سازی تأخیر
    await new Promise((r) => setTimeout(r, 100 + Math.random() * 300));

    const filtered = q
        ? mockOrders.filter(
            (o) =>
                o.customerName.toLowerCase().includes(q) ||
                o.id.toLowerCase().includes(q)
        )
        : mockOrders;

    return NextResponse.json({ items: filtered, total: filtered.length });
}