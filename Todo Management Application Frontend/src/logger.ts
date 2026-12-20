type LogDetails = Record<string, string | number>

export function logError(
  event: string,
  details?: LogDetails,
  error?: unknown,
) {
  if (error === undefined) {
    console.error(`[todo-app] ${event}`, details ?? {})
    return
  }

  console.error(`[todo-app] ${event}`, details ?? {}, error)
}
