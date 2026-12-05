"use client";
import {useMemo, useState} from "react";
import type {Product} from "@/lib/schema/product";
import {Preview} from "./Preview";

export function EditProductForm({initial}:{initial: Product}){
    const [name, setName] = useState(initial.name);
    const [price, setPrice] = useState(initial.price);
    const [stock, setStock] = useState(initial.stock);
    const [saving, setSaving] = useState(false);
    const [savedAt, setSavedAt] = useState <Date | null>(null);


    const isDirty = useMemo(() =>
        name !==initial.name ||
            price !==initial.price ||
            stock !==initial.stock ,
            [name , price , stock , initial]
        )

    const save  = async () => {
        if (!isDirty || saving) return;
        setSaving(true);
        await new Promise(resolve => setTimeout(resolve, 600));
        setSaving(false);
        setSavedAt(new Date())
    }
    return (
        <div className="space-y-4">
            <div>
                <label className="mb-1 block text-sm">نام</label>
                <input
                    className="w-full rounded border p-2"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
            </div>
            <div>
                <label className="mb-1 block text-sm">قیمت (تومان)</label>
                <input
                    type="number"
                    className="w-full rounded border p-2"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                />
            </div>
            <div>
                <label className="mb-1 block text-sm">موجودی</label>
                <input
                    type="number"
                    className="w-full rounded border p-2"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                />
            </div>

            <Preview name={name} price={price} />

            <div className="flex items-center gap-3">
                <button
                    onClick={save}
                    disabled={!isDirty || saving}
                    className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                >
                    {saving ? "در حال ذخیره…" : "ذخیره"}
                </button>

                {!isDirty && !savedAt && (
                    <span className="text-sm text-gray-500">تغییری نکردی</span>
                )}
                {savedAt && (
                    <span className="text-sm text-green-600">
            ✅ ذخیره شد ({savedAt.toLocaleTimeString("fa-IR")})
          </span>
                )}
            </div>
        </div>
    );


}

