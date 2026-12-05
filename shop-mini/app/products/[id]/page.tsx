import Link from "next/link";
import { notFound } from "next/navigation";
import { mockProducts } from "@/lib/mocks/db";
import {AddToCartButton} from "./AddToCartButton";

export const revalidate = 60;

export function generateStaticParams() {
    return mockProducts.map((p) => ({ id: p.id }));
}

export default async function ProductPage({
                                              params,
                                          }: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const product = mockProducts.find((p) => p.id === id);
    if (!product) notFound();

    return (
        <main className="mx-auto max-w-2xl p-6">
            <Link
                href="/products"
                className="mb-4 inline-block text-sm text-blue-600 hover:underline"
            >
                ← بازگشت به محصولات
            </Link>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full rounded"
                />
                <div>
                    <h1 className="mb-2 text-2xl font-bold">{product.name}</h1>
                    <p className="mb-2 text-xl">
                        {product.price.toLocaleString("fa-IR")} تومان
                    </p>
                    <p className="mb-4 text-sm text-gray-600">
                        موجودی: {product.stock} عدد
                    </p>
                </div>
                <p className="mb-4 text-sm text-gray-600">
                موجودی: {product.stock} عدد
            </p>

                <AddToCartButton product={product} />
            </div>
        </main>
    );
}