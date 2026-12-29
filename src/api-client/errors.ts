/** An error with a message that can be shown to staff. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: Record<string, string>;

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const offlineError = () =>
  new ApiError(0, "offline", "Cannot reach the server. Check the internet connection and try again.");

function toApiError(status: number, body: unknown): ApiError {
  const error = body as { code?: string; message?: string; fields?: Record<string, string> } | undefined;
  if (error?.code && error.message) return new ApiError(status, error.code, error.message, error.fields ?? {});
  // A proxy answers 502 or similar when the backend itself is down.
  if (status >= 502) return offlineError();
  return new ApiError(status, "server_error", "Something went wrong on the server. Try again.");
}

type Reply<T> = { data?: T; error?: unknown; response: Response };

/** Return the data of an API call, or throw an ApiError. */
export async function call<T>(request: Promise<Reply<T>>): Promise<T> {
  let reply: Reply<T>;
  try {
    reply = await request;
  } catch (error) {
    throw error instanceof ApiError ? error : offlineError();
  }
  if (!reply.response.ok) throw toApiError(reply.response.status, reply.error);
  return reply.data as T;
}
