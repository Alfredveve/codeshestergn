# --- 1. Build du front-end React ---
FROM node:24-bookworm-slim AS web
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# --- 2. Build de l'API Rust ---
FROM rust:1-bookworm AS api
WORKDIR /app/backend
COPY backend/ ./
RUN cargo build --release --locked

# --- 3. Image finale minimale ---
FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --create-home app
WORKDIR /app
COPY --from=api /app/backend/target/release/codeshestergn-api /usr/local/bin/codeshestergn-api
COPY --from=web /app/frontend/dist ./public
RUN mkdir -p data && chown app:app data
USER app
ENV HOST=0.0.0.0 PORT=8088 STATIC_DIR=/app/public MESSAGES_PATH=/app/data/messages.jsonl
EXPOSE 8088
VOLUME ["/app/data"]
CMD ["codeshestergn-api"]
