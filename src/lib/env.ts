/** Base URL of the TS API (Rails, port 3000 in dev). */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

/** Mock data is on unless explicitly disabled, so the UI works without the API running. */
export const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
