import { Minus, Package, Pause, Plus, Printer, RotateCcw, Save, Search, ShoppingCart, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { formatINR, ownerStore, useOwnerStore } from "../store";
import type { PaymentMethod } from "../types";

export function OwnerPOS() {
  const store = useOwnerStore();
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get("tab") || "pos");
  const [billingMode, setBillingMode] = useState<"product" | "repair">("product");
  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("Walk-in Customer");
  const [phone, setPhone] = useState("");
  const [discount, setDiscount] = useState("0");
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [partialPayment, setPartialPayment] = useState(false);
  const [paidInput, setPaidInput] = useState("");
  const [cart, setCart] = useState<{ productId: string; name: string; qty: number; price: number }[]>([]);
  const [heldCart, setHeldCart] = useState<typeof cart | null>(null);

  useEffect(() => {
    setTab(params.get("tab") || "pos");
  }, [params]);

  const brands = Array.from(new Set(store.products.map((p) => p.brand)));

  const products = store.products.filter((p) => {
    const matchCat = category === "All" || p.category === category;
    const matchBrand = brand === "All" || p.brand === brand;
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.barcode.includes(q);
    return p.stock > 0 && matchCat && matchBrand && matchSearch;
  });

  const addToCart = (p: (typeof store.products)[number]) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === p.id);
      if (existing) {
        return prev.map((i) => (i.productId === p.id ? { ...i, qty: Math.min(p.stock, i.qty + 1) } : i));
      }
      return [...prev, { productId: p.id, name: p.name, qty: 1, price: p.sellingPrice }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const discNum = Math.max(0, Number(discount) || 0);
  const tax = Math.round(Math.max(0, subtotal - discNum) * 0.18);
  const total = Math.max(0, subtotal - discNum + tax);
  const paidAmount = partialPayment ? Math.min(total, Math.max(0, Number(paidInput) || 0)) : total;

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    ownerStore.createSale({
      customerName: customerName || "Walk-in Customer",
      phone: phone || "—",
      items: cart,
      subtotal,
      discount: discNum,
      tax,
      total,
      paidAmount,
      paymentMethod: method,
      status: paidAmount >= total ? "Completed" : "Due",
    });
    toast.success(`Invoice created for ${formatINR(total)}`);
    setCart([]);
    setDiscount("0");
    setPartialPayment(false);
    setPaidInput("");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-white">Sales & POS – POS Terminal</h1>
          <p className="text-xs text-[#94A3B8]">Point of Sale, repair billing, GST invoices, and due collections</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => {
              if (cart.length === 0) return;
              setHeldCart(cart);
              setCart([]);
              toast.info("Sale placed on hold");
            }}
            className="flex items-center gap-1 rounded border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-[#CBD5E1] hover:text-white"
          >
            <Pause className="h-3.5 w-3.5" /> Hold
          </button>
          <button
            onClick={() => {
              if (!heldCart) {
                toast.info("No held sale");
                return;
              }
              setCart(heldCart);
              setHeldCart(null);
              toast.success("Held sale recalled");
            }}
            className="flex items-center gap-1 rounded border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-[#CBD5E1] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Recall
          </button>
          <button
            onClick={() => {
              setCart([]);
              setDiscount("0");
              setTab("pos");
            }}
            className="flex items-center gap-1 rounded bg-[#3B82F6] px-3 py-1.5 font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
          >
            <Plus className="h-3.5 w-3.5" /> New Sale
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#334155] pb-2">
        <div className="flex gap-1.5">
          <button
            onClick={() => {
              setTab("pos");
              setBillingMode("product");
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              tab === "pos" && billingMode === "product" ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
            }`}
          >
            Product Sale
          </button>
          <button
            onClick={() => {
              setTab("pos");
              setBillingMode("repair");
            }}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              tab === "pos" && billingMode === "repair" ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
            }`}
          >
            Repair Service Billing
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { key: "all", label: "All Sales" },
            { key: "invoices", label: "Invoices" },
            { key: "returns", label: "Sales Returns" },
            { key: "due", label: "Due Collections" },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-md px-2.5 py-1 font-medium ${
                tab === t.key ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#1E293B] text-[#CBD5E1] border border-[#334155]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "pos" ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* LEFT: Categories, Search, Products, Recent Sales */}
          <div className="xl:col-span-7 space-y-4">
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-3">
              {/* Categories */}
              <div className="flex flex-wrap gap-1.5">
                {["All", "Spare Parts", "Accessories", "Mobile Phones"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                      category === cat ? "bg-[#3B82F6] text-[#F8FAFC]" : "bg-[#0F172A] text-[#CBD5E1] border border-[#334155]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Search & Brand */}
              <div className="flex flex-wrap gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search product, SKU, or scan barcode..."
                    className="w-full rounded-md border border-[#334155] bg-[#0F172A] pl-9 pr-3 py-1.5 text-xs text-white"
                  />
                </div>
                <select value={brand} onChange={(e) => setBrand(e.target.value)} className="rounded-md border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-xs text-white">
                  <option value="All">All Brands</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Product Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {products.map((p) => (
                  <div key={p.id} className="rounded-lg border border-[#334155] bg-[#0F172A] p-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#334155] bg-[#1E293B] text-[#3B82F6]">
                        <Package className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">{p.name}</div>
                        <div className="text-[11px] text-[#94A3B8]">{p.sku} • Stock: {p.stock}</div>
                        <div className="text-xs font-bold text-[#3B82F6]">{formatINR(p.sellingPrice)}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => addToCart(p)}
                      className="shrink-0 rounded bg-[#3B82F6] px-2.5 py-1 text-[11px] font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Sales */}
            <div className="rounded-lg border border-[#334155] bg-[#1E293B] p-4">
              <h2 className="text-sm font-semibold text-white mb-2">Recent Sales</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#334155] bg-[#0F172A] text-[#94A3B8]">
                      <th className="p-2">Invoice</th>
                      <th className="p-2">Customer</th>
                      <th className="p-2">Method</th>
                      <th className="p-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155]">
                    {store.sales.slice(0, 4).map((s) => (
                      <tr key={s.id}>
                        <td className="p-2 font-medium text-[#3B82F6]">{s.id}</td>
                        <td className="p-2 text-white">{s.customerName}</td>
                        <td className="p-2 text-[#94A3B8]">{s.paymentMethod}</td>
                        <td className="p-2 text-right text-white font-medium">{formatINR(s.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* RIGHT: Customer Info, Cart, Totals, Payment */}
          <div className="xl:col-span-5 rounded-lg border border-[#334155] bg-[#1E293B] p-4 space-y-3 text-xs h-fit">
            <div className="flex items-center gap-2 text-sm font-semibold text-white border-b border-[#334155] pb-2">
              <ShoppingCart className="h-4 w-4 text-[#3B82F6]" /> Customer & Cart
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer Name" className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number" className="rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {cart.length === 0 ? (
                <div className="text-[#94A3B8] py-6 text-center border border-dashed border-[#334155] rounded">Click + Add on products to build cart</div>
              ) : (
                cart.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between rounded border border-[#334155] bg-[#0F172A] p-2">
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="truncate text-white font-medium">{item.name}</div>
                      <div className="text-[11px] text-[#94A3B8]">{formatINR(item.price)} each</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => updateQty(item.productId, -1)} className="rounded border border-[#334155] p-1 text-white"><Minus className="h-3 w-3" /></button>
                      <span className="w-5 text-center text-white font-semibold">{item.qty}</span>
                      <button onClick={() => updateQty(item.productId, 1)} className="rounded border border-[#334155] p-1 text-white"><Plus className="h-3 w-3" /></button>
                      <button onClick={() => setCart((prev) => prev.filter((i) => i.productId !== item.productId))} className="text-rose-400 ml-1"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-1.5 border-t border-[#334155] pt-2">
              <div className="flex justify-between"><span className="text-[#94A3B8]">Subtotal:</span><span className="text-white">{formatINR(subtotal)}</span></div>
              <div className="flex items-center justify-between">
                <span className="text-[#94A3B8]">Discount (₹):</span>
                <input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} className="w-20 rounded border border-[#334155] bg-[#0F172A] px-2 py-0.5 text-right text-white" />
              </div>
              <div className="flex justify-between"><span className="text-[#94A3B8]">VAT / GST (18%):</span><span className="text-white">{formatINR(tax)}</span></div>
              <div className="flex justify-between text-sm font-bold border-t border-[#334155] pt-2">
                <span className="text-white">Grand Total:</span>
                <span className="text-[#3B82F6]">{formatINR(total)}</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#334155] pt-2">
              <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)} className="w-full rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white">
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
              <label className="flex items-center gap-2 text-[#CBD5E1]">
                <input type="checkbox" checked={partialPayment} onChange={(e) => setPartialPayment(e.target.checked)} />
                Partial Payment
              </label>
              {partialPayment && (
                <input type="number" value={paidInput} onChange={(e) => setPaidInput(e.target.value)} placeholder="Paid Amount ₹" className="w-full rounded border border-[#334155] bg-[#0F172A] px-2.5 py-1.5 text-white" />
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button onClick={() => window.print()} className="flex items-center justify-center gap-1 rounded border border-[#334155] bg-[#0F172A] py-2 text-[#CBD5E1] hover:text-white">
                <Printer className="h-3.5 w-3.5" /> Preview
              </button>
              <button onClick={() => toast.info("Saved as draft")} className="flex items-center justify-center gap-1 rounded border border-[#334155] bg-[#0F172A] py-2 text-[#CBD5E1] hover:text-white">
                <Save className="h-3.5 w-3.5" /> Draft
              </button>
              <button onClick={handleCheckout} className="rounded bg-[#3B82F6] py-2 font-semibold text-[#F8FAFC] hover:bg-[#2563EB]">
                Complete Sale
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-[#334155] bg-[#1E293B] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#334155] bg-[#0F172A] text-[#94A3B8]">
                <th className="p-3">Invoice</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Date</th>
                <th className="p-3">Method</th>
                <th className="p-3 text-right">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#334155]">
              {store.sales
                .filter((s) => (tab === "due" ? s.status === "Due" : tab === "returns" ? s.status === "Returned" : true))
                .map((s) => (
                  <tr key={s.id} className="hover:bg-[#0F172A]">
                    <td className="p-3 font-semibold text-[#3B82F6]">{s.id}</td>
                    <td className="p-3 text-white">{s.customerName}</td>
                    <td className="p-3 text-[#94A3B8]">{s.date}</td>
                    <td className="p-3 text-[#CBD5E1]">{s.paymentMethod}</td>
                    <td className="p-3 text-right text-white font-medium">{formatINR(s.total)}</td>
                    <td className="p-3 text-white">{s.status}</td>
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
