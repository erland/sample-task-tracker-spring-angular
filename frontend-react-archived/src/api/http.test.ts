import { beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, deleteJson, getJson } from "./http"

describe("http api helpers", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("formats backend validation payloads into a readable ApiError", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details: ["title is required", "projectId must be positive"],
      }),
    }))

    await expect(getJson("/tasks")).rejects.toEqual(expect.objectContaining<ApiError>({
      name: "ApiError",
      status: 400,
      code: "VALIDATION_ERROR",
      details: ["title is required", "projectId must be positive"],
      message: "Validation failed: title is required; projectId must be positive",
    }))
  })

  it("returns undefined for 204 delete responses", async () => {
    const fetchSpy = vi.fn().mockResolvedValue({ ok: true, status: 204, json: async () => undefined })
    vi.stubGlobal("fetch", fetchSpy)

    await expect(deleteJson("/tasks/10/labels/3")).resolves.toBeUndefined()
    expect(fetchSpy).toHaveBeenCalledWith(expect.stringContaining("/tasks/10/labels/3"), expect.objectContaining({ method: "DELETE" }))
  })
})
