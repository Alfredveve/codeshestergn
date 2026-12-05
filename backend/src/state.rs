//! État partagé entre les handlers.

use std::sync::Arc;

use crate::{config::Config, models::Content, store::MessageStore};

const EMBEDDED_CONTENT: &str = include_str!("../data/content.json");

#[derive(Clone)]
pub struct AppState {
    pub content: Arc<Content>,
    pub messages: Arc<MessageStore>,
}

impl AppState {
    /// Charge le contenu depuis `CONTENT_PATH` ou, à défaut, le JSON embarqué.
    pub async fn load(config: &Config) -> Result<Self, Box<dyn std::error::Error>> {
        let raw = match &config.content_path {
            Some(path) => tokio::fs::read_to_string(path).await?,
            None => EMBEDDED_CONTENT.to_owned(),
        };
        let content: Content = serde_json::from_str(&raw)?;
        Ok(Self::new(content, config))
    }

    pub fn new(content: Content, config: &Config) -> Self {
        Self {
            content: Arc::new(content),
            messages: Arc::new(MessageStore::new(config.messages_path.clone())),
        }
    }

    /// Contenu embarqué, utile pour les tests.
    pub fn embedded_content() -> Content {
        serde_json::from_str(EMBEDDED_CONTENT).expect("content.json embarqué invalide")
    }
}
