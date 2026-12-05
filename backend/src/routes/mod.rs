//! Déclaration des routes de l'API.

mod contact;
mod content;
mod health;

use axum::{
    Router,
    routing::{get, post},
};

use crate::{error::AppError, state::AppState};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/health", get(health::health))
        .route("/profile", get(content::profile))
        .route("/services", get(content::list_services))
        .route("/services/{slug}", get(content::get_service))
        .route("/formations", get(content::list_formations))
        .route("/formations/{slug}", get(content::get_formation))
        .route("/projects", get(content::list_projects))
        .route("/contact", post(contact::submit))
        .fallback(not_found)
}

pub async fn not_found() -> AppError {
    AppError::NotFound("route".into())
}
