# Image de l'API seule (déploiement Render). Contexte de build : le dossier backend/.
FROM rust:1-bookworm AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY src ./src
COPY data ./data
COPY migrations ./migrations
RUN cargo build --release --locked

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --create-home app
COPY --from=build /app/target/release/codeshestergn-api /usr/local/bin/codeshestergn-api
USER app
WORKDIR /home/app
# Render fournit lui-même la variable PORT.
ENV HOST=0.0.0.0 PORT=8088 RUST_LOG=info
EXPOSE 8088
CMD ["codeshestergn-api"]
