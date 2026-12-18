/** Simulated network latency for mock mode (skipped under Vitest). */
export const mockDelay = (ms = 300): Promise<void> =>
  process.env.VITEST || ms <= 0
    ? Promise.resolve()
    : new Promise((resolve) => setTimeout(resolve, ms));

/** An error shaped like an axios error, so `getApiErrorMessage` / `getApiStatus` read it. */
export const mockApiError = (status: number, body: unknown): Error =>
  Object.assign(new Error(`Request failed with status code ${status}`), {
    isAxiosError: true,
    response: { status, data: body },
  });
