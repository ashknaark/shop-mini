import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Providers } from "@/components/providers";
import { CartButton } from "@/components/CartButton";

export const metadata: Metadata = {
    title: "Shop Mini",
    description: "تمرین عمیق فرانت‌اند",
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fa" dir="rtl">
        <body>
        <Providers>
            <header className="border-b">
                <div className="mx-auto flex max-w-4xl items-center justify-between p-4">
                    <Link href="/products" className="font-bold">
                        Shop Mini
                    </Link>
                    <CartButton />
                </div>
            </header>
            {children}
        </Providers>
        </body>
        </html>
    );
}