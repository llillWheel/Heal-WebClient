import "@testing-library/jest-dom/vitest"
import { afterAll, afterEach, beforeAll } from "vitest"
import { server } from "@/mocks/server"

beforeAll(() => server.listen({ onUnhandledRequest: "error" }))
// Reset between tests so a handler overridden in one cannot leak into the next.
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
