CREATE TABLE todo_app.users
(
    id            UUID                     NOT NULL,
    name          VARCHAR(100)             NOT NULL,
    email         VARCHAR(320)             NOT NULL,
    password_hash VARCHAR(255)             NOT NULL,
    created_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at    TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_users PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ux_users_email_upper ON todo_app.users (UPPER(email));
