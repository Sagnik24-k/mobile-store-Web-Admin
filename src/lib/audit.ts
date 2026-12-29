const actions: Record<string, string> = {
  "shop.created": "created the shop",
  "settings.updated": "changed settings",
  "role.created": "created role",
  "role.updated": "changed role",
  "role.deleted": "deleted role",
  "employee.created": "added employee",
  "employee.updated": "changed employee",
  "employee.suspended": "suspended",
  "employee.reactivated": "reactivated",
  "employee.setup_link_created": "created a password link for",
  "employee.password_set": "set a password",
  "employee.password_changed": "changed their password",
  "employee.device_signed_out": "signed out a device of",
  "repair_settings.updated": "changed repair settings",
  "device_class.created": "added device class",
  "device_class.updated": "changed device class",
  "estimate.discounted": "gave a discount on",
  "job.delivered_on_credit": "delivered on credit",
  "payment.voided": "voided payment",
  "payment.refunded": "gave a refund for",
  "passcode.saved": "saved the passcode of",
  "passcode.viewed": "opened the passcode of",
  "passcode.removed": "removed the passcode of",
};
const ownActions = new Set(["shop.created", "settings.updated", "repair_settings.updated", "employee.password_set", "employee.password_changed"]);

/** "Sumit added employee Rina". Unknown actions show their code instead of disappearing. */
export function describe(entry: { actor_name: string; action: string; entity_label: string }): string {
  const action = actions[entry.action] ?? entry.action;
  return [entry.actor_name, action, ownActions.has(entry.action) ? "" : entry.entity_label].join(" ").trim();
}

export const showValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "empty";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "none";
  if (typeof value === "object") {
    const entries = Object.entries(value).map(([key, on]) => `${key} ${on ? "allowed" : "blocked"}`);
    return entries.join(", ") || "none";
  }
  return String(value);
};
