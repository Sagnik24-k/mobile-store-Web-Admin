import { useState } from "react";
import { NavLink, Outlet } from "react-router";
import { useSettings } from "../lib/brand";
import { session, useCan, useMe } from "../lib/session";

const links = [
  { to: "/", label: "Overview" },
  { to: "/employees", label: "Employees", permission: "employee.manage" },
  { to: "/roles", label: "Roles", permission: "employee.manage" },
  { to: "/settings", label: "Settings", permission: "settings.manage" },
  { to: "/audit", label: "Audit log", permission: "audit.view" },
  { to: "/account", label: "My account" },
];

export function Layout() {
  const me = useMe();
  const can = useCan();
  const [open, setOpen] = useState(false);
  useSettings();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <header className="bg-brand text-on-brand md:sticky md:top-0 md:flex md:h-dvh md:flex-col">
        <div className="flex items-center justify-between gap-2 px-5 py-4">
          <p className="border-l-4 border-accent pl-3 text-lg leading-tight font-semibold">{me.shop_name}</p>
          <button
            type="button"
            className="min-h-10 px-2 font-medium md:hidden"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
        <div className={`${open ? "block" : "hidden"} pb-4 md:flex md:flex-1 md:flex-col`}>
          <nav className="flex-1 space-y-1 px-3">
            {links
              .filter((link) => !link.permission || can(link.permission))
              .map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-md px-3 py-2.5 text-sm font-medium outline-current ${
                      isActive ? "bg-white text-slate-900" : "hover:bg-white/15"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
          </nav>
          <div className="mx-3 mt-3 border-t border-current/20 px-3 pt-3 text-sm">
            <p className="font-medium">{me.name}</p>
            <p>{me.roles.join(", ")}</p>
            <button type="button" className="mt-2 min-h-8 underline outline-current" onClick={() => session.signOut()}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl min-w-0 px-4 py-6 md:px-8">
        <Outlet />
      </main>
    </div>
  );
}
