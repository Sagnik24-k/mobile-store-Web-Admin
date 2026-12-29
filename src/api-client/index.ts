import type { components } from "./schema";

export { ApiError, call } from "./errors.ts";
export { Session, type Me, type SessionOptions, type SessionState } from "./session.ts";
export { textColorOn } from "./color.ts";
export type { components, paths } from "./schema";

type Schemas = components["schemas"];
export type Employee = Schemas["EmployeeOut"];
export type EmployeeCreate = Schemas["EmployeeCreate"];
export type EmployeeStatus = Schemas["EmployeeStatus"];
export type Role = Schemas["RoleOut"];
export type Permission = Schemas["PermissionOut"];
export type SetupLink = Schemas["SetupLink"];
export type ShopProfile = Schemas["ShopProfile"];
export type ShopSettings = Schemas["ShopSettings"];
export type AuditEntry = Schemas["AuditOut"];
