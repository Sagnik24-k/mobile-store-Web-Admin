import { call, type Employee, type EmployeeCreate } from "../api-client/index.ts";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { api } from "../lib/session";
import { CheckRow, PermissionChecks } from "./PermissionChecks";
import { Button, Loaded, Notice, Panel, Status, TextField, fieldErrors } from "./kit";
import { FieldError, FieldLegend, FieldSet } from "./ui/field";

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
      <Panel title="Details" description="Who they are and how to reach them.">
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <TextField label="Full name" {...text("name")} required />
          <TextField
            label="Employee ID"
            {...text("employee_code")}
            required
            disabled={!!employee}
            hint={employee ? "The ID cannot be changed." : "For example, letters and a number. It cannot be changed later."}
          />
          <TextField label="Mobile number" type="tel" {...text("mobile")} required />
          <TextField label="Email (optional)" type="email" {...text("email")} />
          <TextField label="Designation (optional)" {...text("designation")} />
          <TextField label="Address (optional)" {...text("address")} />
        </div>
      </Panel>
      <Loaded query={roles}>
        {(roleList) => {
          const chosen = roleList.filter((role) => values.role_ids.includes(role.id));
          const isOwner = chosen.some((role) => role.is_owner);
          const fromRoles = new Set(chosen.flatMap((role) => role.permissions));
          return (
            <Panel title="Access" description="What they can see and do.">
              <FieldSet className="gap-0">
                <FieldLegend variant="label" className="text-muted-foreground">
                  Roles
                </FieldLegend>
                <div className="flex flex-wrap gap-x-8">
                  {roleList.map((role) => (
                    <CheckRow
                      key={role.id}
                      checked={values.role_ids.includes(role.id)}
                      onChange={(on) =>
                        setValues({
                          ...values,
                          role_ids: on ? [...values.role_ids, role.id] : values.role_ids.filter((id) => id !== role.id),
                        })
                      }
                    >
                      {role.name}
                    </CheckRow>
                  ))}
                </div>
                {errors["role_ids"] && <FieldError>Choose at least one role.</FieldError>}
              </FieldSet>
              {isOwner ? (
                <p className="mt-4 text-sm text-muted-foreground">An owner can do everything, including managing staff.</p>
              ) : (
                <div className="mt-5 border-t pt-5">
                  <p className="mb-4 text-sm text-muted-foreground">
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
                            <Status tone="warning">exception</Status>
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
