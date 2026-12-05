-- Messages reçus par le formulaire de contact.
CREATE TABLE IF NOT EXISTS contact_messages (
    id          UUID PRIMARY KEY,
    name        TEXT        NOT NULL,
    email       TEXT        NOT NULL,
    phone       TEXT,
    subject     TEXT        NOT NULL,
    message     TEXT        NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS contact_messages_received_at_idx
    ON contact_messages (received_at DESC);
