//! Lecture du contenu de présentation.

use axum::{
    Json,
    extract::{Path, State},
};

use crate::{
    error::{AppError, AppResult},
    models::{Formation, Profile, Project, Service},
    state::AppState,
};

pub async fn profile(State(state): State<AppState>) -> Json<Profile> {
    Json(state.content.profile.clone())
}

pub async fn list_services(State(state): State<AppState>) -> Json<Vec<Service>> {
    Json(state.content.services.clone())
}

pub async fn get_service(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> AppResult<Json<Service>> {
    state
        .content
        .services
        .iter()
        .find(|s| s.slug == slug)
        .cloned()
        .map(Json)
        .ok_or_else(|| AppError::NotFound(format!("service « {slug} »")))
}

pub async fn list_formations(State(state): State<AppState>) -> Json<Vec<Formation>> {
    Json(state.content.formations.clone())
}

pub async fn get_formation(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> AppResult<Json<Formation>> {
    state
        .content
        .formations
        .iter()
        .find(|f| f.slug == slug)
        .cloned()
        .map(Json)
        .ok_or_else(|| AppError::NotFound(format!("formation « {slug} »")))
}

pub async fn list_projects(State(state): State<AppState>) -> Json<Vec<Project>> {
    Json(state.content.projects.clone())
}
