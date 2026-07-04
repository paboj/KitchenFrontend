import type {
  CreateProductDefinitionRequest,
  CreateStockItemRequest,
  ProductDefinition,
  StockItem,
  UpdateProductDefinitionRequest,
  UpdateStockItemRequest,
} from './types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5099/api'

export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json()
    if (typeof body.message === 'string') return body.message
    if (body.errors && typeof body.errors === 'object') {
      return Object.values(body.errors).flat().join(' ')
    }
    if (typeof body.title === 'string') return body.title
  } catch {
    // response had no JSON body
  }
  return `Żądanie nie powiodło się (HTTP ${response.status})`
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  if (!response.ok) {
    let code: string | undefined
    let message: string
    try {
      const body = await response.clone().json()
      code = typeof body.code === 'string' ? body.code : undefined
      message = await extractErrorMessage(response)
    } catch {
      message = `Żądanie nie powiodło się (HTTP ${response.status})`
    }
    throw new ApiError(message, response.status, code)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export const stockItemsApi = {
  getAll: () => request<StockItem[]>('/stockitems'),
  create: (data: CreateStockItemRequest) =>
    request<void>('/stockitems', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: UpdateStockItemRequest) =>
    request<void>(`/stockitems/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/stockitems/${id}`, { method: 'DELETE' }),
}

export const productDefinitionsApi = {
  getAll: () => request<ProductDefinition[]>('/productdefinitions'),
  create: (data: CreateProductDefinitionRequest) =>
    request<void>('/productdefinitions', { method: 'POST', body: JSON.stringify(data) }),
  update: (name: string, data: UpdateProductDefinitionRequest) =>
    request<void>(`/productdefinitions/${encodeURIComponent(name)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (name: string) =>
    request<void>(`/productdefinitions/${encodeURIComponent(name)}`, { method: 'DELETE' }),
}
