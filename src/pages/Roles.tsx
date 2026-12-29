import { call, type Permission, type Role } from "../api-client/index.ts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { PermissionChecks } from "../components/PermissionChecks";
import { Button, Field, Loaded, Notice, PageTitle, Panel, fieldErrors } from "../components/ui";
import { api } from "../lib/session";

function RoleEditor({ role, permissions, onDone }: { role?: Role; permissions: Permission[]; onDone: () => void }) {
  const cache = useQueryClient();
  const [name, setName] = useState(role?.name ?? "");
  const [chosen, setChosen] = useState<string[]>(role?.permissions ?? []);
  const finish = async () => {
    await cache.invalidateQueries();
    onDone();
  };
  const save = useMutation({
    mutationFn: () => {
      const body = { name, permissions: chosen };
      return role
        ? call(api.PUT("/api/v1/roles/{role_id}", { params: { path: { role_id: role.id } }, body }))
        : call(api.POST("/api/v1/roles", { body }));
    },
    onSuccess: finish,
  });
  const remove = useMutation({
    mutationFn: () => call(api.DELETE("/api/v1/roles/{role_id}", { params: { path: { role_id: role!.id } } })),
    onSuccess: finish,
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };
  return (
    <form className="space-y-5" onSubmit={submit}>
      <div className="max-w-sm">
        <Field
          label="Role name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors(save.error)["name"]}
          required
        />
      </div>
      <PermissionChecks
        permissions={permissions}
        checked={(code) => chosen.includes(code)}
        onToggle={(code, on) => setChosen(on ? [...chosen, code] : chosen.filter((item) => item !== code))}
      />
      <Notice error={save.error ?? remove.error} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" busy={save.isPending}>
          Save role
        </Button>
        <Button look="plain" onClick={onDone}>
          Cancel
        </Button>
        {role && (
          <Button
            look="danger"
            busy={remove.isPending}
            onClick={() => window.confirm(`Delete the role ${role.name}?`) && remove.mutate()}
          >
            Delete role
          </Button>
        )}
      </div>
    </form>
  );
}

export function Roles() {
  const [editing, setEditing] = useState<string | null>(null);
  const roles = useQuery({ queryKey: ["roles"], queryFn: () => call(api.GET("/api/v1/roles")) });
  const permissions = useQuery({ queryKey: ["permissions"], queryFn: () => call(api.GET("/api/v1/permissions")) });
  const done = () => setEditing(null);
  return (
    <>
      <PageTitle action={editing !== "new" && <Button onClick={() => setEditing("new")}>Add role</Button>}>
        Roles
      </PageTitle>
      <Loaded query={permissions}>
        {(all) => (
          <div className="space-y-4">
            {editing === "new" && (
              <Panel title="New role">
                <RoleEditor permissions={all} onDone={done} />
              </Panel>
            )}
            <Loaded query={roles}>
              {(list) =>
                list.map((role) => (
                  <Panel
                    key={role.id}
                    title={role.name}
                    action={
                      !role.is_owner &&
                      editing !== role.id && (
                        <Button look="plain" onClick={() => setEditing(role.id)}>
                          Edit
                        </Button>
                      )
                    }
                  >
                    {editing === role.id ? (
                      <RoleEditor role={role} permissions={all} onDone={done} />
                    ) : (
                      <p className="text-sm text-slate-600">
                        {role.is_owner
                          ? "Everything. This role cannot be changed."
                          : all
                              .filter((permission) => role.permissions.includes(permission.code))
                              .map((permission) => permission.label)
                              .join(" · ") || "No permissions yet."}
                      </p>
                    )}
                  </Panel>
                ))
              }
            </Loaded>
          </div>
        )}
      </Loaded>
    </>
  );
}
