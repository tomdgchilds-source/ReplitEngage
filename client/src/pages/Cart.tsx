import { Layout } from "@/components/Layout";
import { Cart } from "@/components/Cart";

export default function CartPage() {
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-black mb-2">Shopping Cart</h1>
            <p className="text-gray-600">Review your selected safety barrier solutions</p>
          </div>

          <Cart />
        </div>
      </div>
    </Layout>
  );
}