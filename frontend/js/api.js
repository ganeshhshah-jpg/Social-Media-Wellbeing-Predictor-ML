import {
  API_BASE_URL,
  REQUEST_TIMEOUT_MS
} from "./config.js";

export class ApiError extends Error {
  constructor(message, { status = 0, detail = [], kind = "api" } = {}) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
    this.kind = kind;
  }
}

/**
 * Shared request wrapper.
 * Handles timeouts, unreachable servers and malformed responses.
 */
async function request(path, options = {}, timeout = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();

  const timer = window.setTimeout(() => {
    controller.abort();
  }, timeout);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      cache: "no-store"
    });

    const raw = await response.text();

    let body = null;

    if (raw) {
      try {
        body = JSON.parse(raw);
      } catch {
        if (response.ok && path === "/predict") {
          throw new ApiError(
            "The prediction service returned an unreadable response.",
            { status: response.status, kind: "invalid-response" }
          );
        }
      }
    }

    if (!response.ok) {
      if (response.status === 422) {
        throw new ApiError(
          "Please check the highlighted answers and try again.",
          {
            status: 422,
            detail: Array.isArray(body?.detail) ? body.detail : [],
            kind: "validation"
          }
        );
      }

      throw new ApiError(
        response.status >= 500
          ? "The prediction service encountered an error. Please try again."
          : `The request could not be completed (${response.status}).`,
        { status: response.status }
      );
    }

    return body;

  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (controller.signal.aborted) {
      throw new ApiError(
        `The service did not respond within ${timeout / 1000} seconds. ` +
        "Your answers are saved. Please try again.",
        { kind: "timeout" }
      );
    }

    throw new ApiError(
      "Could not reach the prediction service. Check that the API is running.",
      { kind: "network" }
    );

  } finally {
    window.clearTimeout(timer);
  }
}

export async function checkHealth() {
  const isLocal = ["localhost", "127.0.0.1", "::1", "[::1]"]
    .includes(window.location.hostname);

  const healthTimeout = isLocal ? 5000 : 90_000;

  await request("/", { method: "GET" }, healthTimeout);

  return true;
}

export async function predict(payload) {
  const response = await request("/predict", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const score = response?.predicted_mental_health_score;

  if (typeof score !== "number" || !Number.isFinite(score)) {
    throw new ApiError(
      "The server returned an invalid prediction. Please try again.",
      { status: 200, kind: "invalid-response" }
    );
  }

  return score;
}