import { setupServer } from "msw/node"
import { handlers } from "@/mocks/handlers"

/** Same handlers as the browser worker, for component tests under Vitest. */
export const server = setupServer(...handlers)
