//! Erreurs applicatives converties en réponses JSON homogènes.

use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde::Serialize;
use thiserror::Error;
use validator::ValidationErrors;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("ressource introuvable : {0}")]
    NotFound(String),
    #[error("données invalides")]
    Validation(#[from] ValidationErrors),
    #[error("erreur interne")]
    Internal(String),
}

#[derive(Serialize)]
struct ErrorBody {
    error: &'static str,
    message: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    fields: Option<serde_json::Value>,
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, code, fields) = match &self {
            Self::NotFound(_) => (StatusCode::NOT_FOUND, "not_found", None),
            Self::Validation(errs) => (
                StatusCode::UNPROCESSABLE_ENTITY,
                "validation_error",
                serde_json::to_value(errs.field_errors()).ok(),
            ),
            Self::Internal(detail) => {
                tracing::error!(%detail, "erreur interne");
                (StatusCode::INTERNAL_SERVER_ERROR, "internal_error", None)
            }
        };
        let body = ErrorBody {
            error: code,
            message: self.to_string(),
            fields,
        };
        (status, Json(body)).into_response()
    }
}

pub type AppResult<T> = Result<T, AppError>;
