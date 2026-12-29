import { call, type Permission, type Role } from "../api-client/index.ts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Lock, Pencil, Plus, Trash2, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PermissionChecks } from "../components/PermissionChecks";
import { Button, Confirm, Loaded, Notice, PageTitle, Panel, TextField, fieldErrors } from "../components/kit";
import { Badge } from "../components/ui/badge";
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
    <form className="space-y-6" onSubmit={submit}>
      <div className="max-w-sm">
        <TextField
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
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        {role && (
          <Confirm
            title={`Delete the role ${role.name}?`}
            text="People who have it lose what it allows. This cannot be undone."
            action="Delete"
            danger
            onConfirm={() => remove.mutate()}
          >
            <Button variant="destructive" className="ml-auto" busy={remove.isPending}>
              <Trash2 /> Delete role
            </Button>
          </Confirm>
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
      <PageTitle icon={ShieldCheck} hue="teal"
        description="A role is a set of permissions you can give to several people."
        action={
          editing !== "new" && (
            <Button onClick={() => setEditing("new")}>
              <Plus /> Add role
            </Button>
          )
        }
      >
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
                        <Button variant="outline" size="sm" onClick={() => setEditing(role.id)}>
                          <Pencil /> Edit
                        </Button>
                      )
                    }
                  >
                    {editing === role.id ? (
                      <RoleEditor role={role} permissions={all} onDone={done} />
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
                        {role.is_owner && (
                          <>
                            <Lock className="size-4" aria-hidden /> Everything. This role cannot be changed.
                          </>
                        )}
                        {!role.is_owner && !role.permissions.length && "No permissions yet."}
                        {!role.is_owner &&
                          all
                            .filter((permission) => role.permissions.includes(permission.code))
                            .map((permission) => (
                              <Badge key={permission.code} variant="secondary" className="h-6 rounded-md">
                                {permission.label}
                              </Badge>
                            ))}
                      </div>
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
