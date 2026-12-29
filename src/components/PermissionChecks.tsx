import type { Permission } from "../api-client/index.ts";
import type { ReactNode } from "react";

type Props = {
  permissions: Permission[];
  checked: (code: string) => boolean;
  onToggle: (code: string, checked: boolean) => void;
  note?: (code: string) => ReactNode;
};

/** All permissions an owner can hand out, by group. */
export function PermissionChecks({ permissions, checked, onToggle, note }: Props) {
  const grantable = permissions.filter((permission) => !permission.owner_only);
  const groups = [...new Set(grantable.map((permission) => permission.group))];
  return (
    <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {groups.map((group) => (
        <fieldset key={group}>
          <legend className="mb-1 text-sm font-semibold text-slate-600">{group}</legend>
          {grantable
            .filter((permission) => permission.group === group)
            .map(({ code, label }) => (
              <label key={code} className="flex min-h-9 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-brand"
                  checked={checked(code)}
                  onChange={(event) => onToggle(code, event.target.checked)}
                />
                {label}
                {note?.(code)}
              </label>
            ))}
        </fieldset>
      ))}
    </div>
  );
}
