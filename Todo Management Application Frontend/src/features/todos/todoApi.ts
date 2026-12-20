import { logError } from '../../logger'

export type TodoStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED'
export type TodoPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface Todo {
  id: string
  title: string
  description: string | null
  status: TodoStatus
  priority: TodoPriority
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface TodoPage {
  content: Todo[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface TodoInput {
  title: string
  description: string | null
  status: TodoStatus
  priority: TodoPriority
  dueDate: string | null
}

export class UnauthorizedError extends Error {
  constructor() {
    super('Your session expired. Please log in again.')
    this.name = 'UnauthorizedError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isTodoStatus(value: unknown): value is TodoStatus {
  return (
    value === 'TODO' || value === 'IN_PROGRESS' || value === 'COMPLETED'
  )
}

function isTodoPriority(value: unknown): value is TodoPriority {
  return (
    value === 'LOW' ||
    value === 'MEDIUM' ||
    value === 'HIGH' ||
    value === 'URGENT'
  )
}

function isTodo(value: unknown): value is Todo {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    (typeof value.description === 'string' || value.description === null) &&
    isTodoStatus(value.status) &&
    isTodoPriority(value.priority) &&
    (typeof value.dueDate === 'string' || value.dueDate === null) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  )
}

function isTodoPage(value: unknown): value is TodoPage {
  return (
    isRecord(value) &&
    Array.isArray(value.content) &&
    value.content.every(isTodo) &&
    typeof value.page === 'number' &&
    typeof value.size === 'number' &&
    typeof value.totalElements === 'number' &&
    typeof value.totalPages === 'number'
  )
}

async function request(
  token: string,
  path: string,
  init?: RequestInit,
): Promise<Response> {
  let response: Response

  try {
    response = await fetch(`/api/v1/todos${path}`, {
      ...init,
      headers: {
        Authorization: token,
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
  } catch (error) {
    if (error instanceof TypeError) {
      logError('Todo API request could not reach the server', { endpoint: path }, error)
      throw new Error('Could not reach the server. Check that the backend is running.')
    }
    throw error
  }

  if (response.status === 401) {
    logError('Todo API request was unauthorized', { endpoint: path })
    throw new UnauthorizedError()
  }
  if (!response.ok) {
    logError('Todo API request failed', {
      endpoint: path,
      status: response.status,
    })
    const message =
      response.status === 400
        ? 'The task details or request are invalid.'
        : response.status === 404
          ? 'That task could not be found.'
          : 'The task could not be saved. Please try again.'
    throw new Error(message)
  }

  return response
}

async function readTodo(response: Response): Promise<Todo> {
  const result: unknown = await response.json()
  if (!isTodo(result)) {
    logError('Todo API returned an invalid task response')
    throw new Error('The server returned an invalid task.')
  }
  return result
}

export async function listTodos(
  token: string,
  page: number,
  size = 20,
): Promise<TodoPage> {
  const query = new URLSearchParams({
    page: String(page),
    size: String(size),
    sortBy: 'createdAt',
    sortDir: 'DESC',
  })
  const response = await request(token, `?${query}`)
  const result: unknown = await response.json()

  if (!isTodoPage(result)) {
    logError('Todo API returned an invalid task list')
    throw new Error('The server returned an invalid task list.')
  }

  return result
}

export async function createTodo(token: string, input: TodoInput) {
  const response = await request(token, '', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return readTodo(response)
}

export async function replaceTodo(
  token: string,
  id: string,
  input: TodoInput,
) {
  const response = await request(token, `/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
  return readTodo(response)
}

export async function deleteTodo(token: string, id: string) {
  await request(token, `/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
