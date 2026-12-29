import { call } from "../api-client/index.ts";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { Field, Loaded, PageTitle, StatusBadge, buttonClass } from "../components/ui";
import { api } from "../lib/session";

export function Employees() {
  const [search, setSearch] = useState("");
  const employees = useQuery({ queryKey: ["employees"], queryFn: () => call(api.GET("/api/v1/employees")) });
  const words = search.trim().toLowerCase();
  return (
    <>
      <PageTitle
        action={
          <Link className={buttonClass("primary")} to="/employees/new">
            Add employee
          </Link>
        }
      >
        Employees
      </PageTitle>
      <div className="mb-4 max-w-sm">
        <Field
          label="Search by name, ID or mobile"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <Loaded query={employees}>
        {(list) => {
          const shown = list.filter((employee) =>
            [employee.name, employee.employee_code, employee.mobile].some((text) => text.toLowerCase().includes(words)),
          );
          if (!shown.length) return <p className="py-6 text-slate-600">No employee matches “{search}”.</p>;
          return (
            <ul className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
              {shown.map((employee) => (
                <li key={employee.id}>
                  <Link
                    to={`/employees/${employee.id}`}
                    className="grid gap-x-4 gap-y-1 px-5 py-3 -outline-offset-2 hover:bg-slate-50 sm:grid-cols-[2fr_1fr_1.5fr_6rem] sm:items-center"
                  >
                    <span>
                      <span className="font-medium">{employee.name}</span>
                      <span className="block text-sm text-slate-500">{employee.employee_code}</span>
                    </span>
                    <span className="text-sm tabular-nums">{employee.mobile}</span>
                    <span className="text-sm">{employee.roles.map((role) => role.name).join(", ")}</span>
                    <span>
                      <StatusBadge status={employee.status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          );
        }}
      </Loaded>
    </>
  );
}
