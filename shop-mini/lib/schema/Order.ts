import {z} from "zod";

export const OrderInputSchema = z.object({
    costumerName : z.string().min(2,),
    address : z.string().min(10),
    phone: z.string().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
    paymentMethod: z.enum(["gateway", "card"]),
    items : z.array(
        z.object({
            productId: z.string(),
            productQuantity : z.number().int().positive()
        })
    ).min(1, "سبد خالی است"),
    idempotencyKey : z.string().uuid("کلید نامعتبر")

})
export type OrderInput = z.infer<typeof OrderInputSchema>;

export const orderStatusSchema = z.enum(["pending", "paid", "shipped", "cancelled"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export type Order = {
    id: string;
    customerName: string;
    phone: string;
    address: string;
    total: number;
    status: OrderStatus;
    createdAt: string;
    itemCount: number;
};