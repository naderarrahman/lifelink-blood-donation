export const STATUS_CODES: Record<number, string> = {
  400: "BAD_REQUEST", 401: "UNAUTHORIZED", 402: "PAYMENT_REQUIRED", 403: "FORBIDDEN",
  404: "NOT_FOUND", 409: "CONFLICT", 422: "UNPROCESSABLE_ENTITY", 429: "TOO_MANY_REQUESTS",
  500: "INTERNAL_ERROR", 502: "BAD_GATEWAY", 503: "SERVICE_UNAVAILABLE",
};

export class ApiError extends Error {
  readonly code: string;
  constructor(public status: number, message: string, public details?: unknown, code?: string) {
    super(message);
    this.code = code ?? STATUS_CODES[status] ?? "ERROR";
  }
}
