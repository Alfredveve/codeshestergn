//! Stockage des messages de contact.
//!
//! - En production (hébergement gratuit, disque effacé à chaque redémarrage) :
//!   PostgreSQL, activé par la variable `DATABASE_URL`.
//! - En local : un fichier JSON Lines, sans aucune installation.

use std::{path::PathBuf, time::Duration};

use sqlx::{PgPool, postgres::PgPoolOptions};
use tokio::{fs::OpenOptions, io::AsyncWriteExt, sync::Mutex};

use crate::{error::AppError, models::ContactMessage};

/// Migrations SQL embarquées dans le binaire.
pub static MIGRATOR: sqlx::migrate::Migrator = sqlx::migrate!("./migrations");

#[derive(Debug)]
pub enum MessageStore {
    File { path: PathBuf, lock: Mutex<()> },
    Postgres(PgPool),
}

impl MessageStore {
    pub fn file(path: PathBuf) -> Self {
        Self::File {
            path,
            lock: Mutex::new(()),
        }
    }

    /// Se connecte à PostgreSQL et applique les migrations.
    pub async fn postgres(url: &str) -> Result<Self, sqlx::Error> {
        let pool = PgPoolOptions::new()
            .max_connections(5)
            // Neon met la base en veille : laisser le temps du réveil.
            .acquire_timeout(Duration::from_secs(15))
            .connect(url)
            .await?;
        MIGRATOR.run(&pool).await?;
        Ok(Self::Postgres(pool))
    }

    pub fn backend_name(&self) -> &'static str {
        match self {
            Self::File { .. } => "fichier",
            Self::Postgres(_) => "postgresql",
        }
    }

    pub async fn append(&self, msg: &ContactMessage) -> Result<(), AppError> {
        match self {
            Self::File { path, lock } => append_to_file(path, lock, msg).await,
            Self::Postgres(pool) => {
                sqlx::query(
                    "INSERT INTO contact_messages (id, name, email, phone, subject, message, received_at)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)",
                )
                .bind(msg.id)
                .bind(&msg.name)
                .bind(&msg.email)
                .bind(&msg.phone)
                .bind(&msg.subject)
                .bind(&msg.message)
                .bind(msg.received_at)
                .execute(pool)
                .await
                .map_err(|e| AppError::Internal(e.to_string()))?;
                Ok(())
            }
        }
    }
}

async fn append_to_file(
    path: &PathBuf,
    lock: &Mutex<()>,
    msg: &ContactMessage,
) -> Result<(), AppError> {
    let _guard = lock.lock().await;
    if let Some(dir) = path.parent().filter(|d| !d.as_os_str().is_empty()) {
        tokio::fs::create_dir_all(dir)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;
    }
    let mut line = serde_json::to_vec(msg).map_err(|e| AppError::Internal(e.to_string()))?;
    line.push(b'\n');
    let mut file = OpenOptions::new()
        .create(true)
        .append(true)
        .open(path)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;
    file.write_all(&line)
        .await
        .map_err(|e| AppError::Internal(e.to_string()))?;
    Ok(())
}
