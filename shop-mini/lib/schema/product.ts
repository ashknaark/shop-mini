import { z } from "zod";

export const productSchema = z.object({
    id: z.string(),
    name: z.string(),
    price: z.number().nonnegative(),
    category: z.enum(["mobile", "laptop", "audio", "accessory"]),
    stock: z.number().int().nonnegative(),
    image: z.string().url(),
});

export type Product = z.infer<typeof productSchema>;

export const productListResponseSchema = z.object({
    items: z.array(productSchema),
    total: z.number().int().nonnegative(),
});

export type ProductListResponse = z.infer<typeof productListResponseSchema>;