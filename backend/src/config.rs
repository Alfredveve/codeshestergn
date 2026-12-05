//! Configuration lue depuis les variables d'environnement.

use std::{
    net::{IpAddr, Ipv4Addr, SocketAddr},
    path::PathBuf,
};

use thiserror::Error;

#[derive(Debug, Error)]
pub enum ConfigError {
    #[error("variable {name} invalide : {value}")]
    Invalid { name: &'static str, value: String },
}

/// Paramètres d'exécution du serveur.
#[derive(Debug, Clone)]
pub struct Config {
    pub host: IpAddr,
    pub port: u16,
    /// Origines autorisées par CORS (ex. l'URL du front-end).
    pub allowed_origins: Vec<String>,
    /// Fichier JSON optionnel remplaçant le contenu embarqué.
    pub content_path: Option<PathBuf>,
    /// Fichier JSON Lines où sont enregistrés les messages de contact.
    pub messages_path: PathBuf,
    /// Dossier du front-end buildé (`frontend/dist`) à servir en production.
    pub static_dir: Option<PathBuf>,
    /// URL PostgreSQL : si elle est définie, les messages vont en base plutôt que dans un fichier.
    pub database_url: Option<String>,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            host: IpAddr::V4(Ipv4Addr::LOCALHOST),
            port: 8088,
            allowed_origins: vec!["http://localhost:5173".into()],
            content_path: None,
            messages_path: PathBuf::from("data/messages.jsonl"),
            static_dir: None,
            database_url: None,
        }
    }
}

impl Config {
    pub fn from_env() -> Result<Self, ConfigError> {
        let mut cfg = Self::default();

        if let Ok(v) = std::env::var("HOST") {
            cfg.host = v.parse().map_err(|_| ConfigError::Invalid {
                name: "HOST",
                value: v,
            })?;
        }
        if let Ok(v) = std::env::var("PORT") {
            cfg.port = v.parse().map_err(|_| ConfigError::Invalid {
                name: "PORT",
                value: v,
            })?;
        }
        if let Ok(v) = std::env::var("ALLOWED_ORIGINS") {
            cfg.allowed_origins = v
                .split(',')
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .map(String::from)
                .collect();
        }
        if let Ok(v) = std::env::var("CONTENT_PATH") {
            cfg.content_path = Some(PathBuf::from(v));
        }
        if let Ok(v) = std::env::var("MESSAGES_PATH") {
            cfg.messages_path = PathBuf::from(v);
        }
        if let Ok(v) = std::env::var("DATABASE_URL").map(|v| v.trim().to_owned())
            && !v.is_empty()
        {
            cfg.database_url = Some(v);
        }
        if let Ok(v) = std::env::var("STATIC_DIR") {
            cfg.static_dir = Some(PathBuf::from(v));
        }
        Ok(cfg)
    }

    pub fn socket_addr(&self) -> SocketAddr {
        SocketAddr::new(self.host, self.port)
    }
}
