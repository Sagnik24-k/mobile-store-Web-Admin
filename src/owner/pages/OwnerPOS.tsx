import { Printer, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatINR, ownerStore, useOwnerStore } from "../store";
import type { PaymentMethod } from "../types";

export function OwnerPOS() {
  const store = useOwnerStore();
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") || "pos");
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("Walk-in Customer");
  const [phone, setPhone] = useState("");
  const [discount, setDiscount] = useState("0");
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [cart, setCart] = useState<{ productId: string; name: string; qty: number; price: number }[]>([]);

  const products = store.products.filter(
    (p) => p.stock > 0 && (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())),
  );

  const addToCart = (p: (typeof store.products)[number]) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === p.id);
      if (existing) {
        return prev.map((i) => (i.productId === p.id ? { ...i, qty: Math.min(p.stock, i.qty + 1) } : i));
      }
      return [...prev, { productId: p.id, name: p.name, qty: 1, price: p.sellingPrice }];
    });
  };

  const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const discNum = Math.max(0, Number(discount) || 0);
  const tax = Math.round(Math.max(0, subtotal - discNum) * 0.18);
  const total = Math.max(0, subtotal - discNum + tax);

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    if (discNum > 1000) {
      toast.info("High-value discount logged for Owner Audit");
    }
    ownerStore.createSale({
      customerName: customerName || "Walk-in Customer",
      phone: phone || "—",
      items: cart,
      subtotal,
      discount: discNum,
      tax,
      total,
      paidAmount: total,
      paymentMethod: method,
      status: "Completed",
    });
    toast.success(`Invoice created for ${formatINR(total)}`);
    setCart([]);
    setDiscount("0");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Sales & POS</h1>
          <p className="text-xs text-[#94A3B8]">Point of Sale, GST billing, thermal receipts, and sales history</p>
        </div>
        <div className="flex gap-2">
          {[
            { key: "pos", label: "New Sale (POS)" },
            { key: "history", label: "Sales History" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                tab === t.key ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "pos" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product or scan barcode/SKU..."
                className="w-full rounded-md border border-[#334155] bg-[#1E293B] pl-9 pr-3 py-2 text-xs text-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="text-left rounded-lg border border-[#334155] bg-[#1E293B] p-3 hover:border-[#3B82F6] transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="text-xs font-semibold text-white">{p.name}</div>
                    <span className="text-xs font-bold text-[#3B82F6]">{formatINR(p.sellingPrice)}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#94A3B8]">{p.sku} • Stock: {p.stock}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-3 text-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-white border-b border-[#334155] pb-2">
              <ShoppingCart className="h-4 w-4 text-[#3B82F6]" /> Current Bill
            </div>
            <input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name"
              className="w-full rounded border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-white"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone Number"
              className="w-full rounded border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-white"
            />

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="text-[#94A3B8] py-4 text-center">Click products to add to bill</div>
              ) : (
                cart.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between rounded bg-[#1E293B] p-2">
                    <div>
                      <div className="text-white font-medium">{item.name}</div>
                      <div className="text-[11px] text-[#94A3B8]">{item.qty} × {formatINR(item.price)}</div>
                    </div>
                    <button
                      onClick={() => setCart((prev) => prev.filter((i) => i.productId !== item.productId))}
                      className="text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-1.5 border-t border-[#334155] pt-2">
              <div className="flex justify-between"><span className="text-[#94A3B8]">Subtotal:</span><span className="text-white">{formatINR(subtotal)}</span></div>
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">Discount (₹):</span>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-20 rounded border border-[#334155] bg-[#1E293B] px-2 py-0.5 text-right text-white"
                />
              </div>
              <div className="flex justify-between"><span className="text-[#94A3B8]">GST (18%):</span><span className="text-white">{formatINR(tax)}</span></div>
              <div className="flex justify-between text-sm font-bold border-t border-[#334155] pt-2">
                <span className="text-white">Total:</span>
                <span className="text-[#3B82F6]">{formatINR(total)}</span>
              </div>
            </div>

            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
              className="w-full rounded border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-white"
            >
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>

            <button
              onClick={handleCheckout}
              className="w-full rounded-md bg-[#3B82F6] py-2 font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
            >
              Complete Sale & Print Invoice
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#1E293B] text-[#94A3B8]">
                <th className="p-3">Invoice</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Date</th>
                <th className="p-3">Method</th>
                <th className="p-3 text-right">Total</th>
                <th className="p-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.sales.map((s) => (
                <tr key={s.id} className="hover:bg-[#1E293B]">
                  <td className="p-3 font-semibold text-[#3B82F6]">{s.id}</td>
                  <td className="p-3 text-white">{s.customerName}</td>
                  <td className="p-3 text-[#94A3B8]">{s.date}</td>
                  <td className="p-3 text-[#CBD5E1]">{s.paymentMethod}</td>
                  <td className="p-3 text-right text-white font-medium">{formatINR(s.total)}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => window.print()} className="inline-flex items-center gap-1 text-[#3B82F6] hover:underline">
                      <Printer className="h-3.5 w-3.5" /> Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
