import { call, textColorOn } from "../api-client/index.ts";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { api, session } from "./session";

const SHOP_KEY = "shop-code";

/** This computer remembers its shop, so staff type the shop code only once. */
export const savedShopCode = () => localStorage.getItem(SHOP_KEY) ?? "";
export const saveShopCode = (code: string) => localStorage.setItem(SHOP_KEY, code.trim().toUpperCase());

export function applyColors(brand: string, accent: string) {
  const style = document.documentElement.style;
  style.setProperty("--brand", brand);
  style.setProperty("--on-brand", textColorOn(brand));
  style.setProperty("--brand-accent", accent);
}

export function useShopProfile(code: string) {
  const query = useQuery({
    queryKey: ["shop-profile", code],
    queryFn: async () => {
      // Public address, so no login is attached.
      const response = await fetch(`/api/v1/public/shops/${encodeURIComponent(code)}`);
      return response.ok ? ((await response.json()) as import("../api-client/index.ts").ShopProfile) : null;
    },
    enabled: code !== "",
    staleTime: Infinity,
  });
  const profile = query.data;
  useEffect(() => {
    if (profile) applyColors(profile.brand_color, profile.accent_color);
  }, [profile]);
  return profile;
}

/** Settings of the signed-in shop. Also applies its colors. */
export function useSettings() {
  const query = useQuery({
    queryKey: ["settings"],
    queryFn: () => call(api.GET("/api/v1/settings")),
    enabled: session.getState().status === "signed-in",
  });
  const settings = query.data;
  useEffect(() => {
    if (settings) applyColors(settings.brand_color, settings.accent_color);
  }, [settings]);
  return query;
}

/** Dates in the shop's time zone, whatever this computer is set to. */
export function useDateTime() {
  const { data } = useSettings();
  const format = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: data?.timezone,
  });
  return (value: string) => (data ? format.format(new Date(value)) : "");
}
