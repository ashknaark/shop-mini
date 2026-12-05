import type { Order } from "@/lib/schema/Order";

type OrderRecord = {orderId: string , createdAt:number};

const g = globalThis as unknown as {
    __order?: Map<string , OrderRecord>;
    __orderCounter : number;
}
if (!g.__order) {
    g.__order = new Map();
    g.__orderCounter = 1000;
}
export const orderStore = g.__order;

export function nextOrderId():string{
    g.__orderCounter! += 1;
    return `ORD-${g.__orderCounter}`;
}

const statuses = ["pending", "paid", "shipped", "cancelled"] as const;

// ۲۰۰۰ سفارش ساختگی — عمداً زیاد تا virtualization را حس کنی
export const mockOrders: Order[] = Array.from({ length: 2000 }, (_, i) => ({
    id: `ORD-${1000 + i}`,
    customerName: `مشتری ${i + 1}`,
    phone: `0912${String(i).padStart(7, "0").slice(-7)}`,
    address: `تهران، خیابان ${i % 100}، پلاک ${i + 1}`,
    total: 500_000 + i * 100_000,
    status: statuses[i % statuses.length],
    createdAt: new Date(Date.now() - i * 3600_000).toISOString(),
    itemCount: 1 + (i % 5),
}));