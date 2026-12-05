//! Stockage des messages de contact dans un fichier JSON Lines.

use std::path::PathBuf;

use tokio::{fs::OpenOptions, io::AsyncWriteExt, sync::Mutex};

use crate::{error::AppError, models::ContactMessage};

#[derive(Debug)]
pub struct MessageStore {
    path: PathBuf,
    lock: Mutex<()>,
}

impl MessageStore {
    pub fn new(path: PathBuf) -> Self {
        Self {
            path,
            lock: Mutex::new(()),
        }
    }

    /// Ajoute un message à la fin du fichier (écritures sérialisées).
    pub async fn append(&self, msg: &ContactMessage) -> Result<(), AppError> {
        let _guard = self.lock.lock().await;
        if let Some(dir) = self.path.parent().filter(|d| !d.as_os_str().is_empty()) {
            tokio::fs::create_dir_all(dir)
                .await
                .map_err(|e| AppError::Internal(e.to_string()))?;
        }
        let mut line = serde_json::to_vec(msg).map_err(|e| AppError::Internal(e.to_string()))?;
        line.push(b'\n');
        let mut file = OpenOptions::new()
            .create(true)
            .append(true)
            .open(&self.path)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;
        file.write_all(&line)
            .await
            .map_err(|e| AppError::Internal(e.to_string()))?;
        Ok(())
    }
}
