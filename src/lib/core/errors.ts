// Shared error formatting. Safe messages are carried through Next.js'
// production error boundary as a prefixed `digest`, because thrown Server
// Component/Action errors otherwise arrive at the client without a message.

export const SAFE_ERROR_PREFIX = "erp:";

const GENERIC_SERVER_MESSAGES = [
  "An error occurred in the Server Components render.",
  "An error occurred in the Server Components render",
  "The specific message is omitted in production builds to avoid leaking sensitive details.",
];

type ErrorLike = {
  status?: unknown;
  digest?: unknown;
  message?: unknown;
  cause?: unknown;
};

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isGenericServerMessage(message: string): boolean {
  return GENERIC_SERVER_MESSAGES.some((generic) => message.includes(generic));
}

function readError(error: unknown, fallback: string, depth: number): string {
  if (typeof error === "string") {
    return clean(error) || fallback;
  }

  if (!error || typeof error !== "object" || depth > 3) {
    return fallback;
  }

  const candidate = error as ErrorLike;

  const digest = clean(candidate.digest);
  if (digest.startsWith(SAFE_ERROR_PREFIX)) {
    const message = digest.slice(SAFE_ERROR_PREFIX.length).trim();
    if (message) return message;
  }

  const message = clean(candidate.message);
  if (message && !isGenericServerMessage(message)) {
    return message;
  }

  if (candidate.cause && candidate.cause !== error) {
    return readError(candidate.cause, fallback, depth + 1);
  }

  return fallback;
}

export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong.",
): string {
  return readError(error, fallback, 0);
}

export function isHttpStatus(error: unknown, status: number): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as ErrorLike;
  if (candidate.status === status || candidate.status === String(status)) {
    return true;
  }
  if (status === 404) {
    const message = getErrorMessage(error);
    if (/\b404\b/.test(message) || /not found/i.test(message)) return true;
  }
  if (candidate.cause && candidate.cause !== error) {
    return isHttpStatus(candidate.cause, status);
  }
  return false;
}

export function createSafeError(
  message: string,
  cause?: unknown,
): Error & { digest: string; status?: number } {
  const error = new Error(
    message,
    cause === undefined ? undefined : { cause },
  ) as Error & { digest: string; status?: number };

  error.digest = `${SAFE_ERROR_PREFIX}${message}`;
  if (cause && typeof cause === "object") {
    const status = (cause as { status?: unknown }).status;
    if (typeof status === "number") error.status = status;
  }
  return error;
}
