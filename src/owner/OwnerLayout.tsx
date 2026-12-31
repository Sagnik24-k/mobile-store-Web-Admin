import {
  Activity,
  Award,
  BarChart3,
  Bell,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Moon,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Store,
  Sun,
  Truck,
  UserCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useSettings } from "@/lib/brand";
import { session, useMe } from "@/lib/session";
import { ownerStore, useOwnerStore } from "./store";

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  submenus?: { label: string; to: string; count?: number }[];
}

export function OwnerLayout() {
  const me = useMe();
  const shop = useSettings();
  const store = useOwnerStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("owner-dark-mode") === "true");

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("owner-dark-mode", String(next));
      return next;
    });
  };

  const unreadCount = store.notifications.filter((n) => !n.read).length;
  const pendingApprovals = store.approvals.filter((a) => a.status === "Pending").length;

  const navItems: NavItem[] = [
    { label: "Dashboard", to: "/", icon: LayoutDashboard },
    {
      label: "Repair Operations",
      to: "/repairs",
      icon: Wrench,
      submenus: [
        { label: "All Repairs", to: "/repairs", count: store.repairs.length },
        {
          label: "Diagnosing",
          to: "/repairs?status=Diagnosing",
          count: store.repairs.filter((r) => r.status === "Diagnosing").length,
        },
        {
          label: "Waiting for Parts",
          to: "/repairs?status=Waiting%20for%20Parts",
          count: store.repairs.filter((r) => r.status === "Waiting for Parts").length,
        },
        {
          label: "In Progress",
          to: "/repairs?status=In%20Progress",
          count: store.repairs.filter((r) => r.status === "In Progress").length,
        },
        {
          label: "Completed",
          to: "/repairs?status=Completed",
          count: store.repairs.filter((r) => r.status === "Completed").length,
        },
        {
          label: "Delivered",
          to: "/repairs?status=Delivered",
          count: store.repairs.filter((r) => r.status === "Delivered").length,
        },
      ],
    },
    {
      label: "Customers",
      to: "/owner/customers",
      icon: Users,
      submenus: [
        { label: "All Customers", to: "/owner/customers" },
        { label: "VIP Customers", to: "/owner/customers?tier=VIP" },
        { label: "Regular Customers", to: "/owner/customers?tier=Regular" },
        { label: "New Customers", to: "/owner/customers?tier=New" },
      ],
    },
    {
      label: "Inventory",
      to: "/inventory",
      icon: Package,
      submenus: [
        { label: "All Products", to: "/inventory" },
        { label: "Spare Parts", to: "/inventory?cat=Spare%20Parts" },
        { label: "Accessories", to: "/inventory?cat=Accessories" },
        { label: "Low Stock", to: "/inventory?filter=low" },
        { label: "Stock History", to: "/inventory?tab=history" },
      ],
    },
    {
      label: "Purchase & Suppliers",
      to: "/purchases",
      icon: Truck,
    },
    {
      label: "Sales & POS",
      to: "/pos",
      icon: ShoppingCart,
      submenus: [
        { label: "POS Terminal", to: "/pos" },
        { label: "All Sales", to: "/pos?tab=all" },
        { label: "Invoices", to: "/pos?tab=invoices" },
        { label: "Sales Returns", to: "/pos?tab=returns" },
        { label: "Due Collections", to: "/pos?tab=due" },
        { label: "Warranty Claims", to: "/warranties" },
      ],
    },
    {
      label: "Finance & Accounts",
      to: "/finance",
      icon: CreditCard,
      submenus: [
        { label: "Overview", to: "/finance" },
        { label: "Transactions", to: "/finance?tab=transactions" },
        { label: "Income & Expenses", to: "/finance?tab=income-expenses" },
        { label: "Receivables (Customer Due)", to: "/finance?tab=receivables" },
        { label: "Payables (Supplier Due)", to: "/finance?tab=payables" },
        { label: "Cash & Bank", to: "/finance?tab=cash-bank" },
        { label: "Accounts Ledger", to: "/finance?tab=ledger" },
        { label: "Profit & Loss", to: "/finance?tab=pnl" },
      ],
    },
    {
      label: "Employees",
      to: "/owner/employees",
      icon: UserCheck,
      submenus: [
        { label: "Employee List", to: "/owner/employees" },
        { label: "Add Employee", to: "/owner/employees?tab=add" },
        { label: "Attendance", to: "/owner/employees?tab=attendance" },
        { label: "Leave Management", to: "/owner/employees?tab=leaves" },
        { label: "Salary & Payroll", to: "/owner/employees?tab=payroll" },
        { label: "Roles & Permissions", to: "/owner/employees?tab=roles" },
      ],
    },
    {
      label: "Reports & Analytics",
      to: "/reports",
      icon: BarChart3,
      submenus: [
        { label: "Overview", to: "/reports" },
        { label: "Sales Reports", to: "/reports?tab=sales" },
        { label: "Repair Reports", to: "/reports?tab=repairs" },
        { label: "Purchase Reports", to: "/reports?tab=purchases" },
        { label: "Inventory Reports", to: "/reports?tab=inventory" },
        { label: "Customer Reports", to: "/reports?tab=customers" },
        { label: "Supplier Reports", to: "/reports?tab=suppliers" },
        { label: "Employee Reports", to: "/reports?tab=employees" },
        { label: "Profit & Loss Report", to: "/reports?tab=pnl" },
      ],
    },
    { label: "Warranty Management", to: "/warranties", icon: ShieldCheck },
    { label: "Marketing & Loyalty", to: "/marketing", icon: Megaphone },
    { label: "Notifications", to: "/notifications", icon: Bell, badge: unreadCount },
    { label: "Approval Center", to: "/approvals", icon: CheckSquare, badge: pendingApprovals },
    { label: "Activity Logs", to: "/owner/audit", icon: Activity },
    { label: "Settings", to: "/owner/settings", icon: Settings },
  ];

  useEffect(() => {
    const activeItem = navItems.find((item) =>
      item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to),
    );
    if (activeItem?.submenus) {
      setExpanded({ [activeItem.label]: true });
    } else {
      setExpanded({});
    }
  }, [location.pathname]);

  const toggleSubmenu = (label: string) => {
    setExpanded((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const q = search.trim().toLowerCase();
  const searchResults =
    q.length > 1
      ? [
        ...store.repairs
          .filter((r) => r.id.toLowerCase().includes(q) || r.customerName.toLowerCase().includes(q) || r.model.toLowerCase().includes(q))
          .slice(0, 3)
          .map((r) => ({ label: `${r.id} • ${r.customerName} (${r.model})`, to: `/repairs/${r.id}`, tag: "Repair" })),
        ...store.customers
          .filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q))
          .slice(0, 3)
          .map((c) => ({ label: `${c.name} • ${c.phone}`, to: "/owner/customers", tag: "Customer" })),
        ...store.products
          .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
          .slice(0, 3)
          .map((p) => ({ label: `${p.name} (${p.sku})`, to: "/inventory", tag: "Product" })),
      ]
      : [];

  const todayStr = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#111827] border-r border-[#334155] text-[#CBD5E1]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-[#334155]">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          {(shop.data as { logo_url?: string } | undefined)?.logo_url ? (
            <img
              src={(shop.data as { logo_url?: string }).logo_url}
              alt="SUMIT MOBILE"
              className="h-8 w-8 rounded object-cover border border-[#3B82F6]/40"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#1E293B] border border-[#3B82F6]/50 text-[#3B82F6] font-bold text-sm">
              SM
            </div>
          )}
          {!collapsed && (
            <div className="truncate">
              <div className="text-sm font-semibold tracking-wider text-white">SUMIT MOBILE</div>
              <div className="text-[10px] uppercase tracking-widest text-[#3B82F6]">Owner Admin</div>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex h-7 w-7 items-center justify-center rounded border border-[#334155] bg-[#1E293B] text-[#94A3B8] hover:text-white"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden text-[#94A3B8] hover:text-white">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Owner Profile Mini Card */}
      {!collapsed && (
        <div className="mx-3 mt-3 rounded-lg border border-[#334155] bg-[#1E293B] p-2.5 flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#3B82F6]/15 border border-[#3B82F6]/40 text-[#3B82F6] text-xs font-semibold">
            {me.name?.slice(0, 2).toUpperCase() || "SK"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium text-white">{me.name || "Sumit Kumar"}</div>
            <div className="flex items-center gap-1 text-[10px] text-[#3B82F6]">
              <Award className="h-3 w-3" />
              <span>OWNER</span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
          const isExpanded = Boolean(expanded[item.label]);

          return (
            <div key={item.label}>
              <div className="flex items-center">
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileOpen(false)}
                  className={`flex flex-1 items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${isActive
                    ? "bg-[#1E293B] text-[#3B82F6] border-l-2 border-[#3B82F6]"
                    : "text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white"
                    }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && item.badge !== undefined && item.badge > 0 && (
                    <span className="rounded-full bg-[#3B82F6] px-1.5 py-0.5 text-[10px] font-semibold text-[#F8FAFC]">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
                {!collapsed && item.submenus && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleSubmenu(item.label);
                    }}
                    className="p-1.5 text-[#94A3B8] hover:text-white"
                    aria-label={`Toggle ${item.label} submenu`}
                  >
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                  </button>
                )}
              </div>
              {!collapsed && item.submenus && isExpanded && (
                <div className="ml-6 mt-1 space-y-0.5 border-l border-[#334155] pl-2.5">
                  {item.submenus.map((sub) => (
                    <Link
                      key={sub.label}
                      to={sub.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded px-2 py-1 text-[11px] text-[#94A3B8] hover:bg-[#1E293B] hover:text-white"
                    >
                      <span>{sub.label}</span>
                      {sub.count !== undefined && (
                        <span className="rounded bg-[#0F172A] px-1.5 py-0.5 text-[10px] text-[#3B82F6] font-medium">
                          {sub.count}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="owner-theme min-h-screen bg-[#0F172A] text-white flex">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block shrink-0 transition-all duration-200 ${collapsed ? "w-16" : "w-64"}`}>
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-64 h-full">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-w-0 transition-colors duration-200 ${darkMode ? "" : "owner-light bg-[#EEF2F7] text-[#17243A]"}`}>
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#111827]/95 backdrop-blur border-b border-[#334155] px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md border border-[#334155] bg-[#1E293B] text-[#CBD5E1]"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Global Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search jobs, customers, SKU, IMEI..."
                className="w-full rounded-md border border-[#334155] bg-[#1E293B] pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-[#94A3B8] focus:border-[#3B82F6] focus:outline-none"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 rounded-md border border-[#334155] bg-[#1E293B] shadow-xl z-50 divide-y divide-[#334155]">
                  {searchResults.map((res, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSearch("");
                        navigate(res.to);
                      }}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-[#1E293B] flex items-center justify-between"
                    >
                      <span className="text-white truncate">{res.label}</span>
                      <span className="ml-2 rounded bg-[#1E293B] border border-[#334155] px-1.5 py-0.5 text-[10px] text-[#3B82F6]">
                        {res.tag}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-block text-xs text-[#94A3B8]">{todayStr}</span>

            {/* Shop Status */}
            <button
              onClick={() => ownerStore.toggleShopStatus()}
              className={`hidden sm:flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium ${store.shopStatus === "Open"
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                : "border-rose-500/40 bg-rose-500/10 text-rose-400"
                }`}
              title="Click to toggle shop status"
            >
              <Store className="h-3.5 w-3.5" />
              <span>{store.shopStatus}</span>
            </button>

            {/* Quick Add */}
            <div className="relative">
              <button
                onClick={() => setQuickAddOpen(!quickAddOpen)}
                className="flex items-center gap-1.5 rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#2563EB]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Quick Add</span>
              </button>
              {quickAddOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-md border border-[#334155] bg-[#1E293B] py-1 shadow-xl z-50">
                  <button
                    onClick={() => {
                      setQuickAddOpen(false);
                      navigate("/receive");
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white"
                  >
                    + New Repair Job
                  </button>
                  <button
                    onClick={() => {
                      setQuickAddOpen(false);
                      navigate("/pos");
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white"
                  >
                    + New POS Sale
                  </button>
                  <button
                    onClick={() => {
                      setQuickAddOpen(false);
                      navigate("/owner/customers");
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white"
                  >
                    + Add Customer
                  </button>
                  <button
                    onClick={() => {
                      setQuickAddOpen(false);
                      navigate("/inventory");
                    }}
                    className="w-full px-3 py-2 text-left text-xs text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white"
                  >
                    + Add Product
                  </button>
                </div>
              )}
            </div>

            {/* Dark/Light Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-md border border-[#334155] bg-[#1E293B] text-[#CBD5E1] hover:text-white"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <Link
              to="/notifications"
              className="relative p-2 rounded-md border border-[#334155] bg-[#1E293B] text-[#CBD5E1] hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#3B82F6] text-[10px] font-bold text-[#F8FAFC]">
                  {unreadCount}
                </span>
              )}
            </Link>

            {/* Owner Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 rounded-md border border-[#334155] bg-[#1E293B] px-2.5 py-1.5 text-xs text-white hover:bg-[#1E293B]"
              >
                <span className="hidden md:inline font-medium">{me.name || "Sumit Kumar"}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-1.5 w-44 rounded-md border border-[#334155] bg-[#1E293B] py-1 shadow-xl z-50">
                  <Link
                    to="/owner/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white"
                  >
                    <Settings className="h-3.5 w-3.5" /> Profile & Settings
                  </Link>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      void session.signOut();
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-rose-400 hover:bg-[#1E293B]"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
