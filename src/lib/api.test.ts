import { AxiosError, AxiosHeaders } from "axios";
import { describe, expect, it } from "vitest";

import { getApiErrorMessage } from "@/lib/api";

const axiosErrorWith = (data: unknown) =>
  new AxiosError("Request failed with status code 422", "ERR_BAD_REQUEST", undefined, undefined, {
    data,
    status: 422,
    statusText: "Unprocessable Entity",
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe("getApiErrorMessage", () => {
  it("reads { error }", () => {
    expect(getApiErrorMessage(axiosErrorWith({ error: "Unauthorized" }))).toBe("Unauthorized");
  });

  it("joins { errors: [] }", () => {
    expect(
      getApiErrorMessage(axiosErrorWith({ errors: ["Title can't be blank", "Content too short"] }))
    ).toBe("Title can't be blank, Content too short");
  });

  it("falls back to the axios message, then the fallback", () => {
    expect(getApiErrorMessage(axiosErrorWith(undefined))).toBe(
      "Request failed with status code 422"
    );
    expect(getApiErrorMessage("weird", "Lỗi")).toBe("Lỗi");
    expect(getApiErrorMessage(new Error("boom"))).toBe("boom");
  });
});
