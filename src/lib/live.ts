import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ApiError, call, type components } from "@/api-client/index.ts";
import { errorText } from "@/components/kit";
import { api, useCan } from "@/lib/session";

/* What the pages about repairs share: types, requests used in several places, and safe saving. */

type Schemas = components["schemas"];
export type Job = Schemas["JobOut"];
export type JobRow = Schemas["JobRow"];
export type Customer = Schemas["CustomerDetail"];
export type Device = Schemas["DeviceOut"];
export type Payment = Schemas["PaymentOut"];
export type HowPaid = Schemas["HowPaid"];
export type RepairSettings = Schemas["RepairSettings"];
export type DeviceClass = Schemas["DeviceClassOut"];
export type JobShow = Schemas["JobFilter"];

/** Several people work at once, so open pages are read again every minute. */
export const REFRESH = 60_000;

export const paths = {
  jobs: "/jobs",
  receive: "/receive",
  customers: "/customers",
  devices: "/devices",
  payments: "/payments",
  technicians: "/technicians",
};

export const deviceName = (device: { brand: string; model: string }) => `${device.brand} ${device.model}`;

/** Typed amount to whole paise, or null when it is not an amount. */
export function toPaise(text: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(text.trim())) return null;
  return Math.round(Number(text) * 100);
}
export const fromPaise = (paise: number) => String(paise / 100);

/** One key per form, sent again on every retry, so that the server saves it only once. */
export function newKey(): string {
  // randomUUID exists only on HTTPS and localhost, but the portal also opens over the shop's network.
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

/** The connection broke, so nobody knows whether the server saved it. */
export const isUnsure = (error: unknown) => error instanceof ApiError && error.code === "offline";

export type Task = { run: () => Promise<unknown>; message: string };

/** Saves something, then reads every open page again. After a conflict the page shows the newest state. */
export function useSave(onSaved?: () => void) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (task: Task) => task.run(),
    onSuccess: (_, task) => {
      toast.success(task.message);
      onSaved?.();
    },
    onError: (error) => {
      // The step may no longer be possible, and its form then disappears together with the message.
      if (error instanceof ApiError && error.status === 409) toast.error(errorText(error));
    },
    // Photos never change, so they are not downloaded again.
    onSettled: () => cache.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] !== "photo" }),
  });
}

export const useRepairSettings = () =>
  useQuery({ queryKey: ["repair-settings"], queryFn: () => call(api.GET("/api/v1/repair-settings")) });

export const useDeviceClasses = () =>
  useQuery({ queryKey: ["device-classes"], queryFn: () => call(api.GET("/api/v1/device-classes")) });

export const useTechnicians = () =>
  useQuery({
    queryKey: ["technicians"],
    queryFn: () => call(api.GET("/api/v1/technicians")),
    enabled: useCan()("job.assign"),
  });

type JobQuery = NonNullable<import("@/api-client/index.ts").paths["/api/v1/jobs"]["get"]["parameters"]["query"]>;
export const useJobs = (query: JobQuery, enabled = true) =>
  useQuery({
    queryKey: ["jobs", query],
    queryFn: () => call(api.GET("/api/v1/jobs", { params: { query } })),
    refetchInterval: REFRESH,
    placeholderData: (previous) => previous,
    enabled,
  });

/** Follows the text once typing pauses, so that not every letter is a request. */
export function useSettled(text: string) {
  const [settled, setSettled] = useState(text);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(text), 250);
    return () => clearTimeout(timer);
  }, [text]);
  return settled.trim();
}

/** Search text and page number of a long list. */
export function useListQuery() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useSettled(search);
  return {
    query: { page, ...(q && { q }) },
    page,
    setPage,
    paging: (data: { total: number; page_size: number }) => ({
      search,
      onSearch: (text: string) => {
        setSearch(text);
        setPage(1);
      },
      page,
      onPage: setPage,
      total: data.total,
      pageSize: data.page_size,
    }),
  };
}

export type NewPhoto = { id: string; stage: Schemas["PhotoStage"]; side: string; file: Blob };
export const photoTypes = "image/jpeg,image/png,image/webp";

export function uploadPhoto(jobId: string, { id, stage, side, file }: NewPhoto) {
  const form = new FormData();
  form.set("stage", stage);
  form.set("side", side);
  form.set("photo_id", id);
  form.set("file", file, "photo");
  return call(
    api.POST("/api/v1/jobs/{job_id}/photos", {
      params: { path: { job_id: jobId } },
      // The types describe the fields; the browser has to build the form itself.
      body: {} as never,
      bodySerializer: () => form,
    }),
  );
}
