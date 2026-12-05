import { CheckoutForm } from "./CheckoutForm";

export default function CheckoutPage() {
    return (
        <main className="mx-auto max-w-2xl p-6">
            <h1 className="mb-6 text-2xl font-bold">تکمیل خرید</h1>
            <CheckoutForm />
        </main>
    );
}