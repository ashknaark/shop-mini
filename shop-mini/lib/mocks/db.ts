import type { Product } from "@/lib/schema/product";

const categories = ["mobile", "laptop", "audio", "accessory"] as const;

export const mockProducts: Product[] = Array.from({ length: 50 }, (_, i) => ({
    id: String(i + 1),
    name: `محصول ${i + 1}`,
    price: 1_000_000 + i * 500_000,
    category: categories[i % categories.length],
    stock: 10 + (i % 20),
    // از placehold.co استفاده می‌کنیم (در ایران در دسترس است)
    image: `https://placehold.co/200x200?text=${i + 1}`,
}));