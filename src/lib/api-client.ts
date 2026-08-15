export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? "/api"

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.body = body
  }

  get isUnauthorized(): boolean {
    return this.status === 401
  }

  /** 4xx means the request is wrong; retrying burns audit entries and delays
   *  the error the pharmacist needs to see. */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500
  }
}

type RequestOptions = {
  signal?: AbortSignal
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  body?: unknown
}

async function request(
  path: string,
  { signal, method = "GET", body }: RequestOptions
): Promise<Response> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    signal,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    throw new ApiError(
      `${method} ${path} failed with ${response.status}`,
      response.status,
      await response.json().catch(() => null)
    )
  }

  return response
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const response = await request(path, options)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/** Binary variant for document pages. Going through fetch rather than putting
 *  the URL in <img src> means scans carry the same credentials, tenant
 *  scoping and 401 handling as everything else. */
export async function apiRequestBlob(
  path: string,
  options: Omit<RequestOptions, "method" | "body"> = {}
): Promise<Blob> {
  const response = await request(path, { ...options, method: "GET" })
  return await response.blob()
}
