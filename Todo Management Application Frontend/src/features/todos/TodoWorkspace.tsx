import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  createTodo,
  deleteTodo,
  listTodos,
  replaceTodo,
  UnauthorizedError,
  type Todo,
  type TodoInput,
  type TodoPriority,
  type TodoStatus,
} from './todoApi'

interface TodoWorkspaceProps {
  token: string
  onUnauthorized: () => void
}

interface TodoEditorProps {
  initialTodo?: Todo
  isSaving: boolean
  onCancel: () => void
  onSave: (input: TodoInput) => void
}

const statuses: TodoStatus[] = ['TODO', 'IN_PROGRESS', 'COMPLETED']
const priorities: TodoPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT']

function readable(value: string) {
  return value
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function statusLabel(status: TodoStatus) {
  if (status === 'TODO') return 'To do'
  if (status === 'COMPLETED') return 'Done'
  return 'In progress'
}

function dateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

function monthLabel(date: Date) {
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

function TodoEditor({
  initialTodo,
  isSaving,
  onCancel,
  onSave,
}: TodoEditorProps) {
  const [title, setTitle] = useState(initialTodo?.title ?? '')
  const [description, setDescription] = useState(
    initialTodo?.description ?? '',
  )
  const [status, setStatus] = useState<TodoStatus>(
    initialTodo?.status ?? 'TODO',
  )
  const [priority, setPriority] = useState<TodoPriority>(
    initialTodo?.priority ?? 'MEDIUM',
  )
  const [dueDate, setDueDate] = useState(initialTodo?.dueDate ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      dueDate: dueDate || null,
    })
  }

  return (
    <form className="todo-editor" onSubmit={handleSubmit}>
      <h3>{initialTodo ? 'Edit task' : 'Add a task'}</h3>
      <label>
        Title
        <input
          autoFocus
          maxLength={200}
          onChange={(event) => setTitle(event.target.value)}
          required
          value={title}
        />
      </label>
      <label>
        Description
        <textarea
          maxLength={2000}
          onChange={(event) => setDescription(event.target.value)}
          rows={3}
          value={description}
        />
      </label>
      <div className="editor-fields">
        <label>
          Status
          <select
            onChange={(event) => {
              const nextStatus = statuses.find(
                (item) => item === event.target.value,
              )
              if (nextStatus) setStatus(nextStatus)
            }}
            value={status}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {readable(item)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Priority
          <select
            onChange={(event) => {
              const nextPriority = priorities.find(
                (item) => item === event.target.value,
              )
              if (nextPriority) setPriority(nextPriority)
            }}
            value={priority}
          >
            {priorities.map((item) => (
              <option key={item} value={item}>
                {readable(item)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Due date
          <input
            onChange={(event) => setDueDate(event.target.value)}
            type="date"
            value={dueDate}
          />
        </label>
      </div>
      <div className="editor-actions">
        <button
          className="secondary-button"
          disabled={isSaving}
          onClick={onCancel}
          type="button"
        >
          Cancel
        </button>
        <button className="submit-button" disabled={isSaving} type="submit">
          {isSaving ? 'Saving…' : initialTodo ? 'Save changes' : 'Add task'}
        </button>
      </div>
    </form>
  )
}

function TodoWorkspace({ token, onUnauthorized }: TodoWorkspaceProps) {
  const [todos, setTodos] = useState<Todo[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editorTodo, setEditorTodo] = useState<Todo | null | undefined>(
    undefined,
  )
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<TodoPriority | 'ALL'>(
    'ALL',
  )
  const [todayKey] = useState(() => dateKey(new Date()))
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()))
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  const loadPage = useCallback(
    async (requestedPage: number) => {
      try {
        const result = await listTodos(token, requestedPage)
        setTodos(result.content)
        setTotalPages(result.totalPages)
        setTotalElements(result.totalElements)
      } catch (requestError) {
        if (requestError instanceof UnauthorizedError) {
          onUnauthorized()
          return
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'Could not load tasks. Please try again.',
        )
      } finally {
        setIsLoading(false)
      }
    },
    [onUnauthorized, token],
  )

  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (active) {
        void loadPage(page)
      }
    })
    return () => {
      active = false
    }
  }, [loadPage, page])

  function handleRequestError(requestError: unknown) {
    if (requestError instanceof UnauthorizedError) {
      onUnauthorized()
      return
    }
    setError(
      requestError instanceof Error
        ? requestError.message
        : 'Something went wrong. Please try again.',
    )
  }

  async function handleSave(input: TodoInput) {
    setIsSaving(true)
    setError('')
    setNotice('')
    try {
      if (editorTodo) {
        const updated = await replaceTodo(token, editorTodo.id, input)
        setTodos((current) =>
          current.map((todo) => (todo.id === updated.id ? updated : todo)),
        )
        setNotice('Task updated.')
      } else {
        await createTodo(token, input)
        setNotice('Task added.')
        setIsLoading(true)
        if (page === 0) {
          await loadPage(0)
        } else {
          setPage(0)
        }
      }
      setEditorTodo(undefined)
    } catch (requestError) {
      handleRequestError(requestError)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleStatusChange(todo: Todo, status: TodoStatus) {
    setError('')
    setNotice('')
    try {
      const updated = await replaceTodo(token, todo.id, {
        title: todo.title,
        description: todo.description,
        status,
        priority: todo.priority,
        dueDate: todo.dueDate,
      })
      setTodos((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      setNotice('Task status updated.')
    } catch (requestError) {
      handleRequestError(requestError)
    }
  }

  async function handleDelete(todo: Todo) {
    if (!window.confirm(`Delete "${todo.title}"? This cannot be undone.`)) {
      return
    }
    setError('')
    setNotice('')
    try {
      await deleteTodo(token, todo.id)
      setNotice('Task deleted.')
      if (todos.length === 1 && page > 0) {
        setIsLoading(true)
        setPage((current) => current - 1)
      } else {
        setIsLoading(true)
        await loadPage(page)
      }
    } catch (requestError) {
      handleRequestError(requestError)
    }
  }

  const filteredTodos = todos.filter((todo) => {
    const query = search.trim().toLocaleLowerCase()
    const matchesSearch =
      !query ||
      todo.title.toLocaleLowerCase().includes(query) ||
      todo.description?.toLocaleLowerCase().includes(query)
    const matchesPriority =
      priorityFilter === 'ALL' || todo.priority === priorityFilter
    return matchesSearch && matchesPriority
  })
  const groupedTodos: Record<TodoStatus, Todo[]> = {
    TODO: filteredTodos.filter((todo) => todo.status === 'TODO'),
    IN_PROGRESS: filteredTodos.filter((todo) => todo.status === 'IN_PROGRESS'),
    COMPLETED: filteredTodos.filter((todo) => todo.status === 'COMPLETED'),
  }
  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0,
  ).getDate()
  const firstWeekday = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1,
  ).getDay()
  const dueByDate = new Map<string, number>()
  todos.forEach((todo) => {
    if (todo.dueDate) {
      dueByDate.set(todo.dueDate, (dueByDate.get(todo.dueDate) ?? 0) + 1)
    }
  })
  const selectedDateTodos = todos.filter(
    (todo) => todo.dueDate === selectedDate,
  )
  const upcomingTodos = todos
    .filter(
      (todo) =>
        todo.dueDate &&
        todo.dueDate >= todayKey &&
        todo.status !== 'COMPLETED',
    )
    .sort((left, right) =>
      (left.dueDate ?? '').localeCompare(right.dueDate ?? ''),
    )
    .slice(0, 4)

  return (
    <section className="dashboard-content" aria-labelledby="tasks-title" id="tasks">
      <div className="dashboard-heading">
        <div>
          <p className="panel-kicker">YOUR WORKSPACE</p>
          <h1 id="tasks-title">Your tasks</h1>
        </div>
        <button
          className="nav-register"
          onClick={() => {
            setError('')
            setNotice('')
            setEditorTodo(null)
          }}
          type="button"
        >
          + Add task
        </button>
      </div>

      <div className="dashboard-toolbar">
        <label className="search-field">
          <span className="visually-hidden">Search loaded tasks</span>
          <span aria-hidden="true">⌕</span>
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks"
            type="search"
            value={search}
          />
        </label>
        <label className="priority-filter">
          <span>Priority</span>
          <select
            onChange={(event) => {
              const nextPriority = priorities.find(
                (item) => item === event.target.value,
              )
              setPriorityFilter(nextPriority ?? 'ALL')
            }}
            value={priorityFilter}
          >
            <option value="ALL">All priorities</option>
            {priorities.map((item) => (
              <option key={item} value={item}>
                {readable(item)}
              </option>
            ))}
          </select>
        </label>
        <span className="task-count">
          {totalElements} {totalElements === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      {notice && (
        <p className="form-message form-success" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="form-message form-error" role="alert">
          {error}
        </p>
      )}

      {editorTodo !== undefined && (
        <TodoEditor
          key={editorTodo?.id ?? 'new-task'}
          initialTodo={editorTodo ?? undefined}
          isSaving={isSaving}
          onCancel={() => setEditorTodo(undefined)}
          onSave={handleSave}
        />
      )}

      {isLoading ? (
        <p className="workspace-state" role="status">Loading your tasks…</p>
      ) : error && todos.length === 0 ? (
        <div className="workspace-state">
          <p>Tasks couldn’t be loaded.</p>
          <button
            className="secondary-button"
            onClick={() => {
              setError('')
              setIsLoading(true)
              void loadPage(page)
            }}
            type="button"
          >
            Try again
          </button>
        </div>
      ) : todos.length === 0 ? (
        <div className="workspace-state empty-tasks">
          <h3>No tasks yet</h3>
          <p>Add your first task and start making progress.</p>
        </div>
      ) : (
        <div className="dashboard-layout">
          <div className="board-area">
            {filteredTodos.length === 0 ? (
              <p className="workspace-state">No tasks match your search.</p>
            ) : (
              <div className="task-board">
                {statuses.map((status) => (
                  <section
                    className={`board-column column-${status}`}
                    key={status}
                    aria-labelledby={`column-${status}`}
                  >
                    <header className="board-column-heading">
                      <h2 id={`column-${status}`}>{statusLabel(status)}</h2>
                      <span>{groupedTodos[status].length}</span>
                    </header>
                    {groupedTodos[status].length === 0 ? (
                      <p className="column-empty">No tasks here</p>
                    ) : (
                      <ul className="todo-grid">
                        {groupedTodos[status].map((todo) => (
                          <li className="todo-card" key={todo.id}>
                            <div className="todo-main">
                              <div className="todo-title-row">
                                <h3>{todo.title}</h3>
                                <span className={`priority-badge priority-${todo.priority}`}>
                                  {readable(todo.priority)}
                                </span>
                              </div>
                              {todo.description && (
                                <p className="todo-description">{todo.description}</p>
                              )}
                              <div className="todo-meta">
                                <label>
                                  <span className="visually-hidden">Status for {todo.title}</span>
                                  <select
                                    onChange={(event) => {
                                      const nextStatus = statuses.find(
                                        (item) => item === event.target.value,
                                      )
                                      if (nextStatus) {
                                        void handleStatusChange(todo, nextStatus)
                                      }
                                    }}
                                    value={todo.status}
                                  >
                                    {statuses.map((item) => (
                                      <option key={item} value={item}>{readable(item)}</option>
                                    ))}
                                  </select>
                                </label>
                                {todo.dueDate && <span>Due {formatDate(todo.dueDate)}</span>}
                              </div>
                            </div>
                            <div className="todo-actions">
                              <button
                                className="secondary-button"
                                onClick={() => {
                                  setError('')
                                  setNotice('')
                                  setEditorTodo(todo)
                                }}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="delete-button"
                                onClick={() => void handleDelete(todo)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
            )}
          </div>

          <aside className="dashboard-rail">
            <section className="rail-card" id="calendar" aria-labelledby="calendar-title">
              <div className="rail-heading">
                <h2 id="calendar-title">Calendar</h2>
                <div className="calendar-controls">
                  <button
                    aria-label="Previous month"
                    className="calendar-nav"
                    onClick={() => setCalendarMonth(new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth() - 1,
                      1,
                    ))}
                    type="button"
                  >
                    ‹
                  </button>
                  <span>{monthLabel(calendarMonth)}</span>
                  <button
                    aria-label="Next month"
                    className="calendar-nav"
                    onClick={() => setCalendarMonth(new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth() + 1,
                      1,
                    ))}
                    type="button"
                  >
                    ›
                  </button>
                </div>
              </div>
              <div className="calendar-grid" role="group" aria-label={monthLabel(calendarMonth)}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                  <span className="calendar-weekday" key={`${day}-${index}`}>{day}</span>
                ))}
                {Array.from({ length: firstWeekday }, (_, index) => (
                  <span aria-hidden="true" className="calendar-blank" key={`blank-${index}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, index) => {
                  const day = index + 1
                  const date = new Date(
                    calendarMonth.getFullYear(),
                    calendarMonth.getMonth(),
                    day,
                  )
                  const key = dateKey(date)
                  const dueCount = dueByDate.get(key) ?? 0
                  return (
                    <button
                      aria-label={`${date.toLocaleDateString(undefined, {
                        month: 'long',
                        day: 'numeric',
                      })}${dueCount ? `, ${dueCount} tasks due` : ''}`}
                      aria-pressed={selectedDate === key}
                      className={`calendar-day${selectedDate === key ? ' selected' : ''}${dueCount ? ' has-tasks' : ''}`}
                      key={key}
                      onClick={() => setSelectedDate(key)}
                      type="button"
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
              <div className="selected-date-tasks">
                <h3>{selectedDate === todayKey ? 'Today' : formatDate(selectedDate)}</h3>
                {selectedDateTodos.length === 0 ? (
                  <p>No tasks due on this day.</p>
                ) : (
                  <ul>
                    {selectedDateTodos.slice(0, 3).map((todo) => (
                      <li key={todo.id}>{todo.title}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
            <section className="rail-card" aria-labelledby="upcoming-title">
              <div className="rail-heading">
                <h2 id="upcoming-title">Upcoming</h2>
              </div>
              {upcomingTodos.length === 0 ? (
                <p className="rail-empty">No upcoming due dates.</p>
              ) : (
                <ul className="upcoming-list">
                  {upcomingTodos.map((todo) => (
                    <li key={todo.id}>
                      <span className="upcoming-date">{formatDate(todo.dueDate ?? '')}</span>
                      <span className="upcoming-title">{todo.title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="secondary-button"
            disabled={page === 0 || isLoading}
            onClick={() => {
              setError('')
              setIsLoading(true)
              setPage((current) => current - 1)
            }}
            type="button"
          >
            Previous
          </button>
          <button
            className="secondary-button"
            disabled={page + 1 >= totalPages || isLoading}
            onClick={() => {
              setError('')
              setIsLoading(true)
              setPage((current) => current + 1)
            }}
            type="button"
          >
            Next
          </button>
        </div>
      )}
    </section>
  )
}

export default TodoWorkspace
