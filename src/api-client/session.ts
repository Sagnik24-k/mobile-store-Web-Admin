import createClient, { type Client } from "openapi-fetch";
import { ApiError, call } from "./errors.ts";
import type { components, paths } from "./schema";

export type Me = components["schemas"]["MeOut"];
type Tokens = components["schemas"]["TokenOut"];

export type SessionState =
  | { status: "loading" }
  | { status: "signed-out" }
  | { status: "offline" }
  | { status: "signed-in"; me: Me };

export interface SessionOptions {
  /** Address of the API server. Empty when the page is served from the same address. */
  baseUrl: string;
  client: "portal" | "android";
  /** Where Android keeps its refresh token. The portal has none: its cookie is not readable. */
  tokenStore?: { load(): Promise<string | null>; save(token: string | null): Promise<void> };
  /** Lets browser tabs, which share one cookie, renew one at a time. */
  exclusively?: <T>(task: () => Promise<T>) => Promise<T>;
  fetch?: typeof fetch;
}

/** Renew slightly early, so a token does not expire on the way to the server. */
const EARLY_MS = 30_000;

/** Signs in, keeps the login fresh and tells the screens about changes. Used by both apps. */
export class Session {
  readonly api: Client<paths>;
  private readonly auth: Client<paths>;
  private readonly options: SessionOptions;
  private state: SessionState = { status: "loading" };
  private listeners = new Set<() => void>();
  private access: { token: string; renewAt: number } | null = null;
  private renewal: Promise<string> | null = null;

  constructor(options: SessionOptions) {
    this.options = options;
    const send = (request: Request) => (options.fetch ?? fetch)(request);
    // Two clients: calls that create a login must not themselves need one.
    this.auth = createClient<paths>({ baseUrl: options.baseUrl, fetch: send });
    this.api = createClient<paths>({ baseUrl: options.baseUrl, fetch: send });
    this.api.use({
      onRequest: async ({ request }) => {
        request.headers.set("Authorization", `Bearer ${await this.accessToken()}`);
        return request;
      },
      onResponse: async ({ response }) => {
        // The token was still valid, so the login itself ended: suspended or signed out by the owner.
        if (response.status === 401) await this.end();
      },
    });
  }

  getState = (): SessionState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private setState(state: SessionState): void {
    this.state = state;
    for (const listener of this.listeners) listener();
  }

  /** Continue the previous login, if there is one. Call at start-up and to retry when offline. */
  async resume(): Promise<void> {
    this.setState({ status: "loading" });
    try {
      await this.loadMe();
    } catch (error) {
      if (this.state.status === "signed-out") return;
      if (error instanceof ApiError && error.status === 401) await this.end();
      else this.setState({ status: "offline" });
    }
  }

  async signIn(shopCode: string, identifier: string, password: string, deviceName: string): Promise<void> {
    const body = {
      shop_code: shopCode,
      identifier,
      password,
      client: this.options.client,
      device_name: deviceName.slice(0, 100),
    };
    await this.accept(await call(this.auth.POST("/api/v1/auth/login", { body })));
    await this.loadMe();
  }

  async signOut(): Promise<void> {
    // Offline, this device still forgets the login. The owner can end it from the employee page.
    await call(this.api.POST("/api/v1/auth/logout")).catch(() => {});
    await this.end();
  }

  /** Read name, roles and permissions again. */
  async loadMe(): Promise<void> {
    this.setState({ status: "signed-in", me: await call(this.api.GET("/api/v1/auth/me")) });
  }

  private async end(): Promise<void> {
    this.access = null;
    await this.options.tokenStore?.save(null);
    this.setState({ status: "signed-out" });
  }

  private async accept(tokens: Tokens): Promise<string> {
    const token = tokens.access_token;
    // Save first: if the app closes now, the stored token must be the newest one.
    if (tokens.refresh_token) await this.options.tokenStore?.save(tokens.refresh_token);
    this.access = { token, renewAt: Date.now() + tokens.expires_in * 1000 - EARLY_MS };
    return token;
  }

  private accessToken(): Promise<string> {
    if (this.access && Date.now() < this.access.renewAt) return Promise.resolve(this.access.token);
    // Requests made at the same moment share one renewal.
    this.renewal ??= this.renew().finally(() => {
      this.renewal = null;
    });
    return this.renewal;
  }

  private async renew(): Promise<string> {
    const { tokenStore, exclusively = (task) => task() } = this.options;
    return exclusively(async () => {
      const stored = tokenStore ? await tokenStore.load() : null;
      if (tokenStore && !stored) {
        await this.end();
        throw new ApiError(401, "signed_out", "Please sign in again.");
      }
      const body = { refresh_token: stored };
      try {
        return await this.accept(await call(this.auth.POST("/api/v1/auth/refresh", { body })));
      } catch (error) {
        // Only a clear refusal ends the login. A bad connection must not sign anyone out.
        if (error instanceof ApiError && error.status === 401) await this.end();
        throw error;
      }
    });
  }
}
