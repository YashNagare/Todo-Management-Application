CREATE TABLE todo_app.todos
(
    id          UUID                     NOT NULL,
    user_id     UUID                     NOT NULL,
    title       VARCHAR(200)             NOT NULL,
    description VARCHAR(2000),
    status      VARCHAR(20)              NOT NULL,
    priority    VARCHAR(20)              NOT NULL,
    due_date    DATE,
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_todos PRIMARY KEY (id),
    CONSTRAINT fk_todos_user FOREIGN KEY (user_id)
        REFERENCES todo_app.users (id) ON DELETE CASCADE,
    CONSTRAINT ck_todos_status CHECK (status IN ('TODO', 'IN_PROGRESS', 'COMPLETED')),
    CONSTRAINT ck_todos_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT'))
);

CREATE INDEX ix_todos_user_created_at ON todo_app.todos (user_id, created_at DESC);
