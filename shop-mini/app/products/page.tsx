import { ProductList } from "./ProductList";

export default function ProductsPage() {
    return (
        <main className="mx-auto max-w-4xl p-6">
            <h1 className="mb-6 text-2xl font-bold">محصولات</h1>
            <ProductList />
        </main>
    );
}