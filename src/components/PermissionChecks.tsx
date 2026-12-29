import type { ReactNode } from "react";
import type { Permission } from "@/api-client/index.ts";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Label } from "@/components/ui/label";

export function CheckRow({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <Label className="-mx-2 flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-2 leading-snug font-normal hover:bg-muted">
      <Checkbox checked={checked} onCheckedChange={(value) => onChange(value === true)} />
      {children}
    </Label>
  );
}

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
    <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
      {groups.map((group) => (
        <FieldSet key={group} className="gap-0">
          <FieldLegend variant="label" className="text-muted-foreground">
            {group}
          </FieldLegend>
          {grantable
            .filter((permission) => permission.group === group)
            .map(({ code, label }) => (
              <CheckRow key={code} checked={checked(code)} onChange={(on) => onToggle(code, on)}>
                {label}
                {note?.(code)}
              </CheckRow>
            ))}
        </FieldSet>
      ))}
    </div>
  );
}
