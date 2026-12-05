//! Modèles de données exposés par l'API.

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Content {
    pub profile: Profile,
    pub services: Vec<Service>,
    pub formations: Vec<Formation>,
    pub projects: Vec<Project>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Profile {
    pub brand: String,
    /// Catégorie affichée sur la fiche Google.
    pub category: String,
    pub tagline: String,
    pub summary: String,
    pub mission: String,
    pub founder: String,
    pub contact: ContactInfo,
    pub google: GoogleListing,
    pub location: Location,
    pub links: Vec<Link>,
    pub skills: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContactInfo {
    /// Numéro au format international, utilisé pour les liens `tel:`.
    pub phone: String,
    pub phone_display: String,
    /// Numéro WhatsApp, chiffres seuls avec l'indicatif (format attendu par wa.me).
    pub whatsapp: String,
    pub whatsapp_display: String,
    pub hours: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GoogleListing {
    pub listing_url: String,
    pub maps_url: String,
    pub reviews_count: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Location {
    pub city: String,
    pub district: String,
    pub country: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Link {
    pub label: String,
    pub url: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Service {
    pub slug: String,
    pub title: String,
    pub icon: String,
    pub summary: String,
    pub description: String,
    pub features: Vec<String>,
    /// Marques prises en charge (facultatif).
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub brands: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Formation {
    pub slug: String,
    pub title: String,
    pub level: String,
    pub format: String,
    pub summary: String,
    pub modules: Vec<String>,
    /// Chemin public de l'illustration (servie par le front-end).
    pub image: String,
    /// Texte alternatif de l'illustration, pour l'accessibilité.
    pub image_alt: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Project {
    pub slug: String,
    pub title: String,
    pub summary: String,
    pub stack: Vec<String>,
    pub repo_url: String,
}

/// Corps de la requête `POST /api/contact`.
#[derive(Debug, Deserialize, Validate)]
pub struct ContactRequest {
    #[validate(length(
        min = 2,
        max = 100,
        message = "Le nom doit contenir entre 2 et 100 caractères."
    ))]
    pub name: String,
    #[validate(email(message = "Adresse e-mail invalide."))]
    pub email: String,
    #[validate(length(max = 30, message = "Numéro trop long."))]
    #[serde(default)]
    pub phone: Option<String>,
    #[validate(length(
        min = 2,
        max = 120,
        message = "Le sujet doit contenir entre 2 et 120 caractères."
    ))]
    pub subject: String,
    #[validate(length(
        min = 10,
        max = 5000,
        message = "Le message doit contenir entre 10 et 5000 caractères."
    ))]
    pub message: String,
    /// Champ piège anti-spam : doit rester vide.
    #[serde(default)]
    pub website: Option<String>,
}

/// Message de contact tel qu'il est enregistré.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ContactMessage {
    pub id: Uuid,
    pub name: String,
    pub email: String,
    pub phone: Option<String>,
    pub subject: String,
    pub message: String,
    pub received_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ContactResponse {
    pub id: Uuid,
    pub message: String,
}
