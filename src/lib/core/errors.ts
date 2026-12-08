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

export function createSafeError(
  message: string,
  cause?: unknown,
): Error & { digest: string } {
  const error = new Error(
    message,
    cause === undefined ? undefined : { cause },
  ) as Error & { digest: string };

  error.digest = `${SAFE_ERROR_PREFIX}${message}`;
  return error;
}
