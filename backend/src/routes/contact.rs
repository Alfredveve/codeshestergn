//! Réception des demandes de contact.

use axum::{Json, extract::State, http::StatusCode};
use chrono::Utc;
use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppResult,
    models::{ContactMessage, ContactRequest, ContactResponse},
    state::AppState,
};

pub async fn submit(
    State(state): State<AppState>,
    Json(req): Json<ContactRequest>,
) -> AppResult<(StatusCode, Json<ContactResponse>)> {
    req.validate()?;

    let id = Uuid::new_v4();
    let ok = ContactResponse {
        id,
        message: "Merci ! Votre message a bien été reçu, nous vous répondrons rapidement.".into(),
    };

    // Honeypot rempli : on répond comme si tout allait bien, sans rien enregistrer.
    if req.website.as_deref().is_some_and(|w| !w.trim().is_empty()) {
        tracing::warn!("message de contact ignoré (honeypot)");
        return Ok((StatusCode::CREATED, Json(ok)));
    }

    let msg = ContactMessage {
        id,
        name: req.name.trim().to_owned(),
        email: req.email.trim().to_owned(),
        phone: req
            .phone
            .map(|p| p.trim().to_owned())
            .filter(|p| !p.is_empty()),
        subject: req.subject.trim().to_owned(),
        message: req.message.trim().to_owned(),
        received_at: Utc::now(),
    };
    state.messages.append(&msg).await?;
    tracing::info!(%id, "nouveau message de contact");

    Ok((StatusCode::CREATED, Json(ok)))
}
