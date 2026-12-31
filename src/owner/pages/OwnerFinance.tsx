import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUp,
  Calendar,
  ChevronDown,
  Coins,
  CreditCard,
  Database,
  FileText,
  Landmark,
  Plus,
  Receipt,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import { session } from "@/lib/session";

interface FinanceAccount {
  id: string;
  name: string;
  account_type: "CASH" | "BANK";
  balance_paise: number;
  is_default: boolean;
}

interface FinanceTransaction {
  id: string;
  tx_number: string;
  tx_date: string;
  particulars: string;
  tx_type: "INCOME" | "EXPENSE" | "TRANSFER";
  category: string;
  amount_paise: number;
  account_id: string;
  account_name: string;
  to_account_id?: string | null;
  to_account_name?: string | null;
  source_module?: string | null;
  source_ref?: string | null;
  notes?: string | null;
}

interface FinanceReceivable {
  id: string;
  customer_name: string;
  invoice_number: string;
  total_paise: number;
  paid_paise: number;
  due_paise: number;
  status: string;
}

interface FinancePayable {
  id: string;
  supplier_name: string;
  purchase_number: string;
  total_paise: number;
  paid_paise: number;
  due_paise: number;
  status: string;
}

interface FinanceOverview {
  total_income_paise: number;
  total_expense_paise: number;
  net_profit_paise: number;
  total_receivable_paise: number;
  total_payable_paise: number;
  total_cash_bank_paise: number;
  accounts: FinanceAccount[];
  recent_transactions: FinanceTransaction[];
  receivables: FinanceReceivable[];
  payables: FinancePayable[];
}

interface ProfitLossData {
  total_income_paise: number;
  total_expense_paise: number;
  net_profit_paise: number;
  income_by_category: { category: string; amount_paise: number }[];
  expense_by_category: { category: string; amount_paise: number }[];
}

const FALLBACK_ACCOUNTS: FinanceAccount[] = [
  { id: "acc-cash", name: "Cash in Hand", account_type: "CASH", balance_paise: 14500000, is_default: true },
  { id: "acc-islami", name: "Bank (Islami Bank)", account_type: "BANK", balance_paise: 85000000, is_default: false },
  { id: "acc-brac", name: "Bank (BRAC Bank)", account_type: "BANK", balance_paise: 42000000, is_default: false },
];

const FALLBACK_TRANSACTIONS: FinanceTransaction[] = [
  { id: "tx-1", tx_number: "TXN-00015", tx_date: "2026-12-29T10:30:00Z", particulars: "Sales Invoice – INV-00856", tx_type: "INCOME", category: "Sales", amount_paise: 1929900, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-2", tx_number: "TXN-00014", tx_date: "2026-12-29T09:15:00Z", particulars: "Product Purchase – PO-0421", tx_type: "EXPENSE", category: "Purchase", amount_paise: 48000000, account_id: "acc-islami", account_name: "Bank" },
  { id: "tx-3", tx_number: "TXN-00013", tx_date: "2026-12-28T16:45:00Z", particulars: "Repair Service – SRV-0459", tx_type: "INCOME", category: "Repair", amount_paise: 350000, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-4", tx_number: "TXN-00012", tx_date: "2026-12-28T11:00:00Z", particulars: "Shop Rent (Jan 2027)", tx_type: "EXPENSE", category: "Rent", amount_paise: 5000000, account_id: "acc-brac", account_name: "Bank" },
  { id: "tx-5", tx_number: "TXN-00011", tx_date: "2026-12-27T14:20:00Z", particulars: "Supplier Payment – SUP-001", tx_type: "EXPENSE", category: "Supplier", amount_paise: 9700000, account_id: "acc-islami", account_name: "Bank" },
  { id: "tx-6", tx_number: "TXN-00010", tx_date: "2026-12-26T17:10:00Z", particulars: "Sales Invoice – INV-00852", tx_type: "INCOME", category: "Sales", amount_paise: 2450000, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-7", tx_number: "TXN-00009", tx_date: "2026-12-25T15:00:00Z", particulars: "Repair Service – SRV-0454", tx_type: "INCOME", category: "Repair", amount_paise: 620000, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-8", tx_number: "TXN-00008", tx_date: "2026-12-24T12:30:00Z", particulars: "Electricity & Internet Bill", tx_type: "EXPENSE", category: "Utilities", amount_paise: 850000, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-9", tx_number: "TXN-00007", tx_date: "2026-12-23T18:05:00Z", particulars: "Sales Invoice – INV-00849", tx_type: "INCOME", category: "Sales", amount_paise: 4100000, account_id: "acc-islami", account_name: "Bank" },
  { id: "tx-10", tx_number: "TXN-00006", tx_date: "2026-12-22T13:40:00Z", particulars: "Product Purchase – PO-0417", tx_type: "EXPENSE", category: "Purchase", amount_paise: 14500000, account_id: "acc-brac", account_name: "Bank" },
  { id: "tx-11", tx_number: "TXN-00005", tx_date: "2026-12-21T16:15:00Z", particulars: "Customer Due Collection – INV-00837", tx_type: "INCOME", category: "Collection", amount_paise: 300000, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-12", tx_number: "TXN-00004", tx_date: "2026-12-20T10:50:00Z", particulars: "Staff Salary Advance", tx_type: "EXPENSE", category: "Payroll", amount_paise: 1500000, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-13", tx_number: "TXN-00003", tx_date: "2026-12-19T14:25:00Z", particulars: "Repair Service – SRV-0448", tx_type: "INCOME", category: "Repair", amount_paise: 480000, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-14", tx_number: "TXN-00002", tx_date: "2026-12-18T11:35:00Z", particulars: "Bank Deposit from Cash", tx_type: "TRANSFER", category: "Transfer", amount_paise: 5000000, account_id: "acc-cash", account_name: "Cash" },
  { id: "tx-15", tx_number: "TXN-00001", tx_date: "2026-12-17T15:50:00Z", particulars: "Sales Invoice – INV-00841", tx_type: "INCOME", category: "Sales", amount_paise: 3280000, account_id: "acc-islami", account_name: "Bank" },
];

const FALLBACK_RECEIVABLES: FinanceReceivable[] = [
  { id: "rec-1", customer_name: "Tanvir Hasan", invoice_number: "INV-00837", total_paise: 500000, paid_paise: 300000, due_paise: 200000, status: "PARTIAL" },
  { id: "rec-2", customer_name: "Nusrat Jahan", invoice_number: "INV-00821", total_paise: 320000, paid_paise: 200000, due_paise: 120000, status: "PARTIAL" },
  { id: "rec-3", customer_name: "Arif Hossain", invoice_number: "INV-00814", total_paise: 480000, paid_paise: 0, due_paise: 480000, status: "UNPAID" },
];

const FALLBACK_PAYABLES: FinancePayable[] = [
  { id: "pay-1", supplier_name: "TechMart BD", purchase_number: "PO-0417", total_paise: 29500000, paid_paise: 14500000, due_paise: 15000000, status: "PARTIAL" },
  { id: "pay-2", supplier_name: "Smart Parts Ltd.", purchase_number: "PO-0410", total_paise: 52000000, paid_paise: 46000000, due_paise: 6000000, status: "PARTIAL" },
  { id: "pay-3", supplier_name: "Gadget Distributors", purchase_number: "PO-0403", total_paise: 18500000, paid_paise: 18500000, due_paise: 0, status: "PAID" },
];

function formatBDT(paise: number): string {
  const amount = Math.round(paise / 100);
  return amount.toLocaleString("en-IN");
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = (session as { token?: string | null }).token ?? null;
  const res = await fetch(`/api/v1${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

export function OwnerFinance() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "overview";
  const [month, setMonth] = useState("2026-12");

  const [overview, setOverview] = useState<FinanceOverview | null>(null);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [receivables, setReceivables] = useState<FinanceReceivable[]>([]);
  const [payables, setPayables] = useState<FinancePayable[]>([]);
  const [pnl, setPnl] = useState<ProfitLossData | null>(null);

  const [modal, setModal] = useState<"transaction" | "expense" | "transfer" | null>(null);
  const [collectTarget, setCollectTarget] = useState<FinanceReceivable | null>(null);
  const [payTarget, setPayTarget] = useState<FinancePayable | null>(null);

  const [txForm, setTxForm] = useState({
    particulars: "",
    tx_type: "INCOME" as "INCOME" | "EXPENSE",
    category: "Sales",
    amount: "",
    account_id: "",
    notes: "",
  });

  const [expForm, setExpForm] = useState({
    particulars: "",
    category: "Shop Rent",
    amount: "",
    account_id: "",
    notes: "",
  });

  const [transferForm, setTransferForm] = useState({
    from_account_id: "",
    to_account_id: "",
    amount: "",
    particulars: "Bank / Cash Transfer",
  });

  const [settleAmount, setSettleAmount] = useState("");
  const [settleAccountId, setSettleAccountId] = useState("");

  const loadData = useCallback(async () => {
    try {
      const ov = await apiFetch<FinanceOverview>(`/finance/overview?month=${month}`);
      setOverview(ov);
      const firstAcc = ov.accounts[0];
      const secondAcc = ov.accounts[1];
      if (firstAcc) {
        const defId = firstAcc.id;
        setTxForm((p) => ({ ...p, account_id: p.account_id || defId }));
        setExpForm((p) => ({ ...p, account_id: p.account_id || defId }));
        setSettleAccountId((p) => p || defId);
        if (secondAcc) {
          setTransferForm((p) => ({
            ...p,
            from_account_id: p.from_account_id || firstAcc.id,
            to_account_id: p.to_account_id || secondAcc.id,
          }));
        }
      }
      if (tab === "transactions" || tab === "ledger" || tab === "income-expenses") {
        const txs = await apiFetch<FinanceTransaction[]>(`/finance/transactions?month=${month}`);
        setTransactions(txs);
      }
      if (tab === "receivables") {
        setReceivables(await apiFetch<FinanceReceivable[]>("/finance/receivables"));
      }
      if (tab === "payables") {
        setPayables(await apiFetch<FinancePayable[]>("/finance/payables"));
      }
      if (tab === "pnl") {
        setPnl(await apiFetch<ProfitLossData>(`/finance/profit-loss?month=${month}`));
      }
    } catch {
      // Keep UI responsive even if backend is not yet migrated/running
    }
  }, [month, tab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const setTab = (nextTab: string) => {
    if (nextTab === "overview") {
      setParams({});
    } else {
      setParams({ tab: nextTab });
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/finance/transactions", {
        method: "POST",
        body: JSON.stringify({
          particulars: txForm.particulars,
          tx_type: txForm.tx_type,
          category: txForm.category,
          amount_paise: Math.round(Number(txForm.amount) * 100),
          account_id: txForm.account_id,
          notes: txForm.notes || null,
        }),
      });
      toast.success("Transaction recorded");
      setModal(null);
      setTxForm((p) => ({ ...p, particulars: "", amount: "", notes: "" }));
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to record transaction");
    }
  };

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/finance/expenses", {
        method: "POST",
        body: JSON.stringify({
          particulars: expForm.particulars,
          category: expForm.category,
          amount_paise: Math.round(Number(expForm.amount) * 100),
          account_id: expForm.account_id,
          notes: expForm.notes || null,
        }),
      });
      toast.success("Expense recorded");
      setModal(null);
      setExpForm((p) => ({ ...p, particulars: "", amount: "", notes: "" }));
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to record expense");
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/finance/transfers", {
        method: "POST",
        body: JSON.stringify({
          from_account_id: transferForm.from_account_id,
          to_account_id: transferForm.to_account_id,
          amount_paise: Math.round(Number(transferForm.amount) * 100),
          particulars: transferForm.particulars,
        }),
      });
      toast.success("Money transferred");
      setModal(null);
      setTransferForm((p) => ({ ...p, amount: "" }));
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Transfer failed");
    }
  };

  const handleCollectDue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectTarget) return;
    try {
      await apiFetch(`/finance/receivables/${collectTarget.id}/collect`, {
        method: "POST",
        body: JSON.stringify({
          amount_paise: Math.round(Number(settleAmount) * 100),
          account_id: settleAccountId,
        }),
      });
      toast.success("Customer due collected");
      setCollectTarget(null);
      setSettleAmount("");
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Collection failed");
    }
  };

  const handlePaySupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget) return;
    try {
      await apiFetch(`/finance/payables/${payTarget.id}/pay`, {
        method: "POST",
        body: JSON.stringify({
          amount_paise: Math.round(Number(settleAmount) * 100),
          account_id: settleAccountId,
        }),
      });
      toast.success("Supplier payment recorded");
      setPayTarget(null);
      setSettleAmount("");
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment failed");
    }
  };

  const hasLiveTx = (overview?.recent_transactions?.length ?? 0) > 0;
  const accounts = (overview?.accounts?.length ?? 0) > 0 ? overview!.accounts : FALLBACK_ACCOUNTS;
  const recentTransactions = hasLiveTx ? overview!.recent_transactions : FALLBACK_TRANSACTIONS.slice(0, 5);
  const allTransactions = transactions.length > 0 ? transactions : FALLBACK_TRANSACTIONS;
  const topReceivables = (overview?.receivables?.length ?? 0) > 0 ? overview!.receivables : FALLBACK_RECEIVABLES;
  const allReceivables = receivables.length > 0 ? receivables : FALLBACK_RECEIVABLES;
  const topPayables = (overview?.payables?.length ?? 0) > 0 ? overview!.payables : FALLBACK_PAYABLES;
  const allPayables = payables.length > 0 ? payables : FALLBACK_PAYABLES;

  const displayIncome = hasLiveTx ? overview!.total_income_paise : 325600000;
  const displayExpense = hasLiveTx ? overview!.total_expense_paise : 182450000;
  const displayProfit = hasLiveTx ? overview!.net_profit_paise : 143150000;
  const displayReceivable = (overview?.receivables?.length ?? 0) > 0 ? overview!.total_receivable_paise : 35650000;
  const displayPayable = (overview?.payables?.length ?? 0) > 0 ? overview!.total_payable_paise : 21000000;
  const displayCashBank = (overview?.accounts?.length ?? 0) > 0 ? overview!.total_cash_bank_paise : 141500000;

  const cardCls =
    "rounded-xl border border-[#334155] bg-[#1E293B] text-slate-100 shadow-xs [.owner-light_&]:border-slate-200/80 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-900";
  const btnSecondaryCls =
    "flex h-9 items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] px-3.5 text-xs font-semibold text-slate-200 shadow-xs hover:bg-[#273549] [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700 [.owner-light_&]:hover:bg-slate-50";

  return (
    <div className="space-y-5 text-slate-100 [.owner-light_&]:text-slate-900">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
            <Coins className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[22px] font-bold tracking-tight text-white [.owner-light_&]:text-slate-900">Finance & Accounts</h1>
            <p className="text-xs text-slate-400 [.owner-light_&]:text-slate-500">
              Manage income, expenses, payments, dues and overall business finances.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400 [.owner-light_&]:text-slate-500" />
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-9 appearance-none rounded-lg border border-[#334155] bg-[#1E293B] pl-9 pr-8 text-xs font-medium text-slate-200 shadow-xs focus:border-[#1D63ED] focus:outline-none [.owner-light_&]:border-slate-200 [.owner-light_&]:bg-white [.owner-light_&]:text-slate-700"
            >
              <option value="2026-12">This Month (Dec 2026)</option>
              <option value="2026-11">November 2026</option>
              <option value="2026-10">October 2026</option>
              <option value="all">All Time</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-400" />
          </div>

          <button
            onClick={() => setModal("transaction")}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-[#1D63ED] px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-[#1752C9]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Transaction
          </button>

          <button onClick={() => setModal("expense")} className={btnSecondaryCls}>
            <Receipt className="h-3.5 w-3.5 text-slate-400 [.owner-light_&]:text-slate-500" /> Record Expense
          </button>

          <button onClick={() => setModal("transfer")} className={btnSecondaryCls}>
            <ArrowLeftRight className="h-3.5 w-3.5 text-slate-400 [.owner-light_&]:text-slate-500" /> Money Transfer
          </button>
        </div>
      </div>

      {/* Overview Tab */}
      {tab === "overview" && (
        <div className="space-y-5">
          {/* Five Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-600">
                <Wallet className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Total Income</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">
                  {formatBDT(displayIncome)}
                </div>
              </div>
            </div>

            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 [.owner-light_&]:bg-rose-50 [.owner-light_&]:text-rose-600">
                <ShoppingCart className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Total Expense</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">
                  {formatBDT(displayExpense)}
                </div>
              </div>
            </div>

            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
                <Database className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Net Profit</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">
                  {formatBDT(displayProfit)}
                </div>
              </div>
            </div>

            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 [.owner-light_&]:bg-amber-50 [.owner-light_&]:text-amber-600">
                <Users className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Receivable (Customer Due)</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">
                  {formatBDT(displayReceivable)}
                </div>
              </div>
            </div>

            <div className={`flex items-center gap-3.5 p-4 ${cardCls}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400 [.owner-light_&]:bg-purple-50 [.owner-light_&]:text-purple-600">
                <Truck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-slate-400 [.owner-light_&]:text-slate-500">Payable (Supplier Due)</div>
                <div className="mt-0.5 text-lg font-bold text-white [.owner-light_&]:text-slate-900">
                  {formatBDT(displayPayable)}
                </div>
              </div>
            </div>
          </div>

          {/* Middle Row: Recent Transactions (7 cols) + Cash & Bank Balance (5 cols) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Recent Transactions */}
            <div className={`p-5 lg:col-span-7 ${cardCls}`}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Recent Transactions</h2>
                </div>
                <button
                  onClick={() => setTab("transactions")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                      <th className="pb-2.5 font-semibold">#</th>
                      <th className="pb-2.5 font-semibold">Date</th>
                      <th className="pb-2.5 font-semibold">Particulars</th>
                      <th className="pb-2.5 font-semibold">Type</th>
                      <th className="pb-2.5 font-semibold">Amount</th>
                      <th className="pb-2.5 font-semibold">Account</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                    {recentTransactions.map((tx, idx) => (
                      <tr key={tx.id} className="hover:bg-slate-800/40 [.owner-light_&]:hover:bg-slate-50/70">
                        <td className="py-2.5 font-medium text-slate-400 [.owner-light_&]:text-slate-600">{idx + 1}</td>
                        <td className="py-2.5 text-slate-300 [.owner-light_&]:text-slate-600">{formatDateShort(tx.tx_date)}</td>
                        <td className="py-2.5 font-medium text-slate-100 [.owner-light_&]:text-slate-800">{tx.particulars}</td>
                        <td className="py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              tx.tx_type === "INCOME"
                                ? "bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-700"
                                : tx.tx_type === "EXPENSE"
                                ? "bg-rose-500/15 text-rose-400 [.owner-light_&]:bg-rose-50 [.owner-light_&]:text-rose-700"
                                : "bg-blue-500/15 text-blue-400 [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-blue-700"
                            }`}
                          >
                            {tx.tx_type === "INCOME" ? "Income" : tx.tx_type === "EXPENSE" ? "Expense" : "Transfer"}
                          </span>
                        </td>
                        <td className="py-2.5 font-semibold text-white [.owner-light_&]:text-slate-900">{formatBDT(tx.amount_paise)}</td>
                        <td className="py-2.5 text-slate-300 [.owner-light_&]:text-slate-600">
                          {tx.account_name.startsWith("Bank") ? "Bank" : tx.account_name}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cash & Bank Balance */}
            <div className={`flex flex-col justify-between p-5 lg:col-span-5 ${cardCls}`}>
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Cash & Bank Balance</h2>
                  </div>
                  <button
                    onClick={() => setTab("cash-bank")}
                    className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                  >
                    View All
                  </button>
                </div>

                <div className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                  {accounts.map((acc) => (
                    <div key={acc.id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-2.5">
                        {acc.account_type === "CASH" ? (
                          <Coins className="h-4 w-4 text-emerald-400 [.owner-light_&]:text-emerald-600" />
                        ) : (
                          <Landmark className="h-4 w-4 text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]" />
                        )}
                        <span className="text-xs font-semibold text-slate-200 [.owner-light_&]:text-slate-700">{acc.name}</span>
                      </div>
                      <span className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">{formatBDT(acc.balance_paise)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-lg bg-[#0F172A]/70 px-3.5 py-2.5 [.owner-light_&]:bg-slate-50">
                <span className="text-xs font-bold text-white [.owner-light_&]:text-slate-900">Total Balance</span>
                <span className="text-base font-bold text-[#3B82F6] [.owner-light_&]:text-[#1D63ED]">
                  {formatBDT(displayCashBank)}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Row: 3 Equal Columns */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* Income & Expenses */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
                    <Coins className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Income & Expenses</h2>
                </div>
                <button
                  onClick={() => setTab("income-expenses")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>

              <div className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-600">
                      <ArrowUp className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-medium text-slate-300 [.owner-light_&]:text-slate-700">Total Income</span>
                  </div>
                  <span className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">
                    {formatBDT(displayIncome)}
                  </span>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400 [.owner-light_&]:bg-rose-50 [.owner-light_&]:text-rose-600">
                      <ArrowDown className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-medium text-slate-300 [.owner-light_&]:text-slate-700">Total Expense</span>
                  </div>
                  <span className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">
                    {formatBDT(displayExpense)}
                  </span>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
                      <FileText className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-medium text-slate-300 [.owner-light_&]:text-slate-700">Net Profit</span>
                  </div>
                  <span className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">
                    {formatBDT(displayProfit)}
                  </span>
                </div>
              </div>
            </div>

            {/* Receivables (Customer Due) */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
                    <Users className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Receivables (Customer Due)</h2>
                </div>
                <button
                  onClick={() => setTab("receivables")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>

              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                    <th className="pb-2 font-semibold">Customer</th>
                    <th className="pb-2 font-semibold">Invoice</th>
                    <th className="pb-2 font-semibold">Total</th>
                    <th className="pb-2 text-right font-semibold">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                  {topReceivables.slice(0, 3).map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 font-medium text-slate-200 [.owner-light_&]:text-slate-800">{r.customer_name}</td>
                      <td className="py-2.5">
                        <button
                          onClick={() => {
                            setCollectTarget(r);
                            setSettleAmount(String(Math.round(r.due_paise / 100)));
                          }}
                          className="font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                        >
                          {r.invoice_number}
                        </button>
                      </td>
                      <td className="py-2.5 text-slate-300 [.owner-light_&]:text-slate-700">{formatBDT(r.total_paise)}</td>
                      <td className="py-2.5 text-right">
                        <span className="inline-flex rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-400 [.owner-light_&]:bg-rose-50 [.owner-light_&]:text-rose-700">
                          {formatBDT(r.due_paise)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Payables (Supplier Due) */}
            <div className={`p-5 ${cardCls}`}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-[#3B82F6] [.owner-light_&]:bg-blue-50 [.owner-light_&]:text-[#1D63ED]">
                    <Truck className="h-4 w-4" />
                  </div>
                  <h2 className="text-sm font-bold text-white [.owner-light_&]:text-slate-900">Payables (Supplier Due)</h2>
                </div>
                <button
                  onClick={() => setTab("payables")}
                  className="text-xs font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                >
                  View All
                </button>
              </div>

              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#334155] text-slate-400 [.owner-light_&]:border-slate-100 [.owner-light_&]:text-slate-500">
                    <th className="pb-2 font-semibold">Supplier</th>
                    <th className="pb-2 font-semibold">Purchase</th>
                    <th className="pb-2 font-semibold">Total</th>
                    <th className="pb-2 text-right font-semibold">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#334155] [.owner-light_&]:divide-slate-100">
                  {topPayables.slice(0, 3).map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 font-medium text-slate-200 [.owner-light_&]:text-slate-800">{p.supplier_name}</td>
                      <td className="py-2.5">
                        <button
                          onClick={() => {
                            setPayTarget(p);
                            setSettleAmount(String(Math.round(p.due_paise / 100)));
                          }}
                          className="font-semibold text-[#3B82F6] hover:underline [.owner-light_&]:text-[#1D63ED]"
                        >
                          {p.purchase_number}
                        </button>
                      </td>
                      <td className="py-2.5 text-slate-300 [.owner-light_&]:text-slate-700">{formatBDT(p.total_paise)}</td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            p.due_paise > 0
                              ? "bg-rose-500/15 text-rose-400 [.owner-light_&]:bg-rose-50 [.owner-light_&]:text-rose-700"
                              : "bg-emerald-500/15 text-emerald-400 [.owner-light_&]:bg-emerald-50 [.owner-light_&]:text-emerald-700"
                          }`}
                        >
                          {formatBDT(p.due_paise)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Sub-pages for Sidebar Menu Items */}
      {(tab === "transactions" || tab === "ledger" || tab === "income-expenses") && (
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              {tab === "ledger" ? "Accounts Ledger" : tab === "income-expenses" ? "Income & Expenses" : "All Transactions"}
            </h2>
            <button onClick={() => setTab("overview")} className="text-xs font-semibold text-[#1D63ED] hover:underline">
              Back to Overview
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="pb-2.5 font-semibold">Txn #</th>
                  <th className="pb-2.5 font-semibold">Date</th>
                  <th className="pb-2.5 font-semibold">Particulars</th>
                  <th className="pb-2.5 font-semibold">Category</th>
                  <th className="pb-2.5 font-semibold">Type</th>
                  <th className="pb-2.5 font-semibold">Amount</th>
                  <th className="pb-2.5 font-semibold">Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-2.5 font-mono text-slate-600">{tx.tx_number}</td>
                    <td className="py-2.5 text-slate-600">{formatDateShort(tx.tx_date)}</td>
                    <td className="py-2.5 font-medium text-slate-800">{tx.particulars}</td>
                    <td className="py-2.5 text-slate-600">{tx.category}</td>
                    <td className="py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          tx.tx_type === "INCOME"
                            ? "bg-emerald-50 text-emerald-700"
                            : tx.tx_type === "EXPENSE"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {tx.tx_type}
                      </span>
                    </td>
                    <td className="py-2.5 font-semibold text-slate-900">{formatBDT(tx.amount_paise)}</td>
                    <td className="py-2.5 text-slate-600">{tx.account_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "receivables" && (
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Receivables (Customer Due)</h2>
            <button onClick={() => setTab("overview")} className="text-xs font-semibold text-[#1D63ED] hover:underline">
              Back to Overview
            </button>
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="pb-2.5 font-semibold">Customer</th>
                <th className="pb-2.5 font-semibold">Invoice</th>
                <th className="pb-2.5 font-semibold">Total</th>
                <th className="pb-2.5 font-semibold">Paid</th>
                <th className="pb-2.5 font-semibold">Due</th>
                <th className="pb-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allReceivables.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 font-medium text-slate-800">{r.customer_name}</td>
                  <td className="py-2.5 font-semibold text-[#1D63ED]">{r.invoice_number}</td>
                  <td className="py-2.5">{formatBDT(r.total_paise)}</td>
                  <td className="py-2.5">{formatBDT(r.paid_paise)}</td>
                  <td className="py-2.5 font-semibold text-rose-600">{formatBDT(r.due_paise)}</td>
                  <td className="py-2.5 text-right">
                    {r.due_paise > 0 && (
                      <button
                        onClick={() => {
                          setCollectTarget(r);
                          setSettleAmount(String(Math.round(r.due_paise / 100)));
                        }}
                        className="rounded-md bg-[#1D63ED] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Collect Due
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "payables" && (
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Payables (Supplier Due)</h2>
            <button onClick={() => setTab("overview")} className="text-xs font-semibold text-[#1D63ED] hover:underline">
              Back to Overview
            </button>
          </div>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500">
                <th className="pb-2.5 font-semibold">Supplier</th>
                <th className="pb-2.5 font-semibold">Purchase</th>
                <th className="pb-2.5 font-semibold">Total</th>
                <th className="pb-2.5 font-semibold">Paid</th>
                <th className="pb-2.5 font-semibold">Due</th>
                <th className="pb-2.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allPayables.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 font-medium text-slate-800">{p.supplier_name}</td>
                  <td className="py-2.5 font-semibold text-[#1D63ED]">{p.purchase_number}</td>
                  <td className="py-2.5">{formatBDT(p.total_paise)}</td>
                  <td className="py-2.5">{formatBDT(p.paid_paise)}</td>
                  <td className="py-2.5 font-semibold text-rose-600">{formatBDT(p.due_paise)}</td>
                  <td className="py-2.5 text-right">
                    {p.due_paise > 0 && (
                      <button
                        onClick={() => {
                          setPayTarget(p);
                          setSettleAmount(String(Math.round(p.due_paise / 100)));
                        }}
                        className="rounded-md bg-[#1D63ED] px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Pay Supplier
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "cash-bank" && (
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Cash & Bank Accounts</h2>
            <button onClick={() => setTab("overview")} className="text-xs font-semibold text-[#1D63ED] hover:underline">
              Back to Overview
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {accounts.map((acc) => (
              <div key={acc.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  {acc.account_type === "CASH" ? (
                    <Coins className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Landmark className="h-5 w-5 text-[#1D63ED]" />
                  )}
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{acc.name}</div>
                    <div className="text-xs text-slate-500">{acc.account_type}</div>
                  </div>
                </div>
                <div className="text-base font-bold text-slate-900">{formatBDT(acc.balance_paise)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "pnl" && (
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Profit & Loss Statement</h2>
            <button onClick={() => setTab("overview")} className="text-xs font-semibold text-[#1D63ED] hover:underline">
              Back to Overview
            </button>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="font-medium text-slate-600">Total Income</span>
              <span className="font-bold text-emerald-600">{formatBDT(pnl?.total_income_paise ?? 0)}</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2">
              <span className="font-medium text-slate-600">Total Expenses</span>
              <span className="font-bold text-rose-600">{formatBDT(pnl?.total_expense_paise ?? 0)}</span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="font-bold text-slate-900">Net Profit</span>
              <span className="font-bold text-[#1D63ED]">{formatBDT(pnl?.net_profit_paise ?? 0)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Add Transaction Modal */}
      {modal === "transaction" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Add Transaction</h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddTransaction} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Type</label>
                <select
                  value={txForm.tx_type}
                  onChange={(e) => setTxForm((p) => ({ ...p, tx_type: e.target.value as "INCOME" | "EXPENSE" }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  <option value="INCOME">Income</option>
                  <option value="EXPENSE">Expense</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Particulars</label>
                <input
                  required
                  value={txForm.particulars}
                  onChange={(e) => setTxForm((p) => ({ ...p, particulars: e.target.value }))}
                  placeholder="e.g. Sales Invoice - INV-00856"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Amount</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={txForm.amount}
                    onChange={(e) => setTxForm((p) => ({ ...p, amount: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Account</label>
                  <select
                    value={txForm.account_id}
                    onChange={(e) => setTxForm((p) => ({ ...p, account_id: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#1D63ED] px-4 py-2 font-semibold text-white">
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Expense Modal */}
      {modal === "expense" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Record Expense</h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleRecordExpense} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Particulars</label>
                <input
                  required
                  value={expForm.particulars}
                  onChange={(e) => setExpForm((p) => ({ ...p, particulars: e.target.value }))}
                  placeholder="e.g. Shop Rent (Jan 2027)"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Amount</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={expForm.amount}
                    onChange={(e) => setExpForm((p) => ({ ...p, amount: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">Account</label>
                  <select
                    value={expForm.account_id}
                    onChange={(e) => setExpForm((p) => ({ ...p, account_id: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#1D63ED] px-4 py-2 font-semibold text-white">
                  Record Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Money Transfer Modal */}
      {modal === "transfer" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Money Transfer</h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleTransfer} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">From Account</label>
                  <select
                    value={transferForm.from_account_id}
                    onChange={(e) => setTransferForm((p) => ({ ...p, from_account_id: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">To Account</label>
                  <select
                    value={transferForm.to_account_id}
                    onChange={(e) => setTransferForm((p) => ({ ...p, to_account_id: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Amount</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={transferForm.amount}
                  onChange={(e) => setTransferForm((p) => ({ ...p, amount: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#1D63ED] px-4 py-2 font-semibold text-white">
                  Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Collect Customer Due Modal */}
      {collectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <h3 className="mb-3 text-base font-bold text-slate-900">
              Collect Due — {collectTarget.customer_name} ({collectTarget.invoice_number})
            </h3>
            <form onSubmit={handleCollectDue} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Amount</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Deposit To</label>
                <select
                  value={settleAccountId}
                  onChange={(e) => setSettleAccountId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCollectTarget(null)} className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#1D63ED] px-4 py-2 font-semibold text-white">
                  Collect Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pay Supplier Modal */}
      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">
            <h3 className="mb-3 text-base font-bold text-slate-900">
              Pay Supplier — {payTarget.supplier_name} ({payTarget.purchase_number})
            </h3>
            <form onSubmit={handlePaySupplier} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Amount</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Pay From</label>
                <select
                  value={settleAccountId}
                  onChange={(e) => setSettleAccountId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setPayTarget(null)} className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#1D63ED] px-4 py-2 font-semibold text-white">
                  Pay Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function OwnerTransactionDetail() {
  const { id } = useParams();
  return (
    <div className="space-y-4">
      <Link to="/finance?tab=transactions" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D63ED] hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Transactions
      </Link>
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-lg font-bold text-slate-900">Transaction {id}</h1>
      </div>
    </div>
  );
}
