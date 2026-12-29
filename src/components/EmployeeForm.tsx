import { call, type Employee, type EmployeeCreate } from "../api-client/index.ts";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { api } from "../lib/session";
import { PermissionChecks } from "./PermissionChecks";
import { Button, Field, Loaded, Notice, Panel, fieldErrors } from "./ui";

type Props = {
  employee?: Employee;
  onSubmit: (values: EmployeeCreate) => void;
  error: unknown;
  busy: boolean;
};

export function EmployeeForm({ employee, onSubmit, error, busy }: Props) {
  const [values, setValues] = useState<EmployeeCreate>({
    employee_code: employee?.employee_code ?? "",
    name: employee?.name ?? "",
    mobile: employee?.mobile ?? "",
    email: employee?.email ?? "",
    address: employee?.address ?? "",
    designation: employee?.designation ?? "",
    role_ids: employee?.roles.map((role) => role.id) ?? [],
    overrides: employee?.overrides ?? {},
  });
  const errors = fieldErrors(error);
  const roles = useQuery({ queryKey: ["roles"], queryFn: () => call(api.GET("/api/v1/roles")) });
  const permissions = useQuery({ queryKey: ["permissions"], queryFn: () => call(api.GET("/api/v1/permissions")) });

  const text = (name: "employee_code" | "name" | "mobile" | "email" | "address" | "designation") => ({
    value: values[name] ?? "",
    error: errors[name],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [name]: event.target.value }),
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(values);
  };

  return (
    <form className="space-y-5" onSubmit={submit}>
      <Panel title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" {...text("name")} required />
          <Field
            label="Employee ID"
            {...text("employee_code")}
            required
            disabled={!!employee}
            hint={employee ? "The ID cannot be changed." : "For example, letters and a number. It cannot be changed later."}
          />
          <Field label="Mobile number" type="tel" {...text("mobile")} required />
          <Field label="Email (optional)" type="email" {...text("email")} />
          <Field label="Designation (optional)" {...text("designation")} />
          <Field label="Address (optional)" {...text("address")} />
        </div>
      </Panel>
      <Loaded query={roles}>
        {(roleList) => {
          const chosen = roleList.filter((role) => values.role_ids.includes(role.id));
          const isOwner = chosen.some((role) => role.is_owner);
          const fromRoles = new Set(chosen.flatMap((role) => role.permissions));
          return (
            <Panel title="Access">
              <fieldset>
                <legend className="mb-1 text-sm font-semibold text-slate-600">Roles</legend>
                <div className="flex flex-wrap gap-x-6">
                  {roleList.map((role) => (
                    <label key={role.id} className="flex min-h-10 items-center gap-2">
                      <input
                        type="checkbox"
                        className="size-4 accent-brand"
                        checked={values.role_ids.includes(role.id)}
                        onChange={(event) =>
                          setValues({
                            ...values,
                            role_ids: event.target.checked
                              ? [...values.role_ids, role.id]
                              : values.role_ids.filter((id) => id !== role.id),
                          })
                        }
                      />
                      {role.name}
                    </label>
                  ))}
                </div>
                {errors["role_ids"] && <p className="text-sm text-red-700">Choose at least one role.</p>}
              </fieldset>
              {isOwner ? (
                <p className="mt-4 text-sm text-slate-600">An owner can do everything, including managing staff.</p>
              ) : (
                <div className="mt-5 border-t border-slate-200 pt-5">
                  <p className="mb-4 text-sm text-slate-600">
                    Ticks come from the roles. Change one to make an exception for this person only.
                  </p>
                  <Loaded query={permissions}>
                    {(list) => (
                      <PermissionChecks
                        permissions={list}
                        checked={(code) => values.overrides?.[code] ?? fromRoles.has(code)}
                        onToggle={(code, checked) => {
                          const { [code]: _, ...overrides } = values.overrides ?? {};
                          if (checked !== fromRoles.has(code)) overrides[code] = checked;
                          setValues({ ...values, overrides });
                        }}
                        note={(code) =>
                          (values.overrides?.[code] ?? fromRoles.has(code)) !== fromRoles.has(code) && (
                            <span className="rounded bg-amber-100 px-1.5 text-xs font-medium text-amber-900">
                              exception
                            </span>
                          )
                        }
                      />
                    )}
                  </Loaded>
                </div>
              )}
            </Panel>
          );
        }}
      </Loaded>
      <Notice error={error} />
      <Button type="submit" busy={busy}>
        {employee ? "Save changes" : "Add employee"}
      </Button>
    </form>
  );
}
