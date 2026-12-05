import {OrdersTable} from "@/app/admin/order/OrdersTable";

export default function AdminOrdersPage() {
    return (
        <main className="mx-auto max-w-5xl p-6">
            <h1 className="mb-6 text-2xl font-bold">سفارش‌ها</h1>
            <OrdersTable/>
        </main>
    );
}