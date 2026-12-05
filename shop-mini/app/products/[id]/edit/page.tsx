import {mockProducts} from "@/lib/mocks/db";
import {notFound} from "next/navigation";
import {EditProductForm} from "./EditProductForm";
export default  async function EditProductPage ({params}:{params :Promise<{id : string}>}){
const {id} = await params;

const product = mockProducts.find((p)=> p.id === id);
    if (!product)  notFound();

    return (
        <main className="mx-auto mx-w-2xl p-6">
            <h1 className="mb-6 text-2xl font-bold">
                ویرایش محصول
            </h1>
            <EditProductForm initial={product}/>

        </main>
    );
}