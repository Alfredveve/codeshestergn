//! Tests d'intégration de l'API (sans réseau, via `tower::ServiceExt::oneshot`).

use axum::{
    Router,
    body::Body,
    http::{Request, StatusCode, header},
};
use codeshestergn_api::{app, config::Config, state::AppState};
use http_body_util::BodyExt;
use serde_json::{Value, json};
use tower::ServiceExt;

fn test_app() -> (Router, std::path::PathBuf) {
    let path = std::env::temp_dir().join(format!("cgn-test-{}.jsonl", uuid::Uuid::new_v4()));
    let config = Config {
        messages_path: path.clone(),
        ..Config::default()
    };
    let state = AppState::new(AppState::embedded_content(), &config);
    (app(state, &config), path)
}

async fn send(app: Router, req: Request<Body>) -> (StatusCode, Value) {
    let res = app.oneshot(req).await.unwrap();
    let status = res.status();
    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    let body = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
    (status, body)
}

fn get(uri: &str) -> Request<Body> {
    Request::get(uri).body(Body::empty()).unwrap()
}

fn post_json(uri: &str, body: Value) -> Request<Body> {
    Request::post(uri)
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from(body.to_string()))
        .unwrap()
}

#[tokio::test]
async fn health_is_ok() {
    let (app, _) = test_app();
    let (status, body) = send(app, get("/api/health")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["status"], "ok");
}

#[tokio::test]
async fn lists_content() {
    for uri in ["/api/services", "/api/formations", "/api/projects"] {
        let (app, _) = test_app();
        let (status, body) = send(app, get(uri)).await;
        assert_eq!(status, StatusCode::OK, "{uri}");
        assert!(!body.as_array().unwrap().is_empty(), "{uri}");
    }
    let (app, _) = test_app();
    let (status, body) = send(app, get("/api/profile")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["brand"], "Codeshestergn");
    assert_eq!(body["contact"]["phone"], "+224620833502");
    let wa = body["contact"]["whatsapp"].as_str().unwrap();
    assert_eq!(wa, "224662858516");
    assert!(
        wa.chars().all(|c| c.is_ascii_digit()),
        "wa.me exige des chiffres seuls"
    );
}

#[tokio::test]
async fn service_by_slug_and_404() {
    let (app, _) = test_app();
    let (status, body) = send(app, get("/api/services/creation-sites-web")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["slug"], "creation-sites-web");

    let (app, _) = test_app();
    let (status, body) = send(app, get("/api/services/inexistant")).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    assert_eq!(body["error"], "not_found");
}

#[tokio::test]
async fn formation_by_slug_has_image() {
    let (app, _) = test_app();
    let (status, body) = send(app, get("/api/formations/rust-backend")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["image"], "/images/formations/rust-backend.svg");
    assert!(!body["image_alt"].as_str().unwrap().is_empty());
}

#[tokio::test]
async fn every_formation_image_exists() {
    let content = AppState::embedded_content();
    let public = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../frontend/public");
    for f in content.formations {
        let path = public.join(f.image.trim_start_matches('/'));
        assert!(path.exists(), "image manquante : {}", path.display());
    }
}

#[tokio::test]
async fn printer_services_and_formation_exist() {
    let (app, _) = test_app();
    let (status, body) = send(app, get("/api/services/reparation-imprimantes")).await;
    assert_eq!(status, StatusCode::OK);
    let brands: Vec<&str> = body["brands"]
        .as_array()
        .unwrap()
        .iter()
        .filter_map(|b| b.as_str())
        .collect();
    for b in ["Epson", "HP", "Canon"] {
        assert!(brands.contains(&b), "marque manquante : {b}");
    }

    let (app, _) = test_app();
    let (status, _) = send(app, get("/api/services/vente-ordinateurs-imprimantes")).await;
    assert_eq!(status, StatusCode::OK);

    let (app, _) = test_app();
    let (status, _) = send(app, get("/api/formations/maintenance-imprimantes")).await;
    assert_eq!(status, StatusCode::OK);
}

#[tokio::test]
async fn unknown_route_returns_json_404() {
    let (app, _) = test_app();
    let (status, body) = send(app, get("/nope")).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    assert_eq!(body["error"], "not_found");
}

#[tokio::test]
async fn contact_valid_is_stored() {
    let (app, path) = test_app();
    let (status, body) = send(
        app,
        post_json(
            "/api/contact",
            json!({
                "name": "Mamadou",
                "email": "mamadou@example.com",
                "subject": "Réparation",
                "message": "Mon ordinateur ne démarre plus."
            }),
        ),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    assert!(body["id"].is_string());
    let saved = std::fs::read_to_string(&path).unwrap();
    assert!(saved.contains("mamadou@example.com"));
    let _ = std::fs::remove_file(path);
}

#[tokio::test]
async fn contact_invalid_returns_422() {
    let (app, path) = test_app();
    let (status, body) = send(
        app,
        post_json(
            "/api/contact",
            json!({ "name": "A", "email": "pas-un-email", "subject": "x", "message": "court" }),
        ),
    )
    .await;
    assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(body["error"], "validation_error");
    assert!(body["fields"]["email"].is_array());
    assert!(!path.exists());
}

#[tokio::test]
async fn contact_honeypot_is_not_stored() {
    let (app, path) = test_app();
    let (status, _) = send(
        app,
        post_json(
            "/api/contact",
            json!({
                "name": "Robot",
                "email": "bot@example.com",
                "subject": "Spam",
                "message": "Achetez maintenant !!!",
                "website": "http://spam.example"
            }),
        ),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    assert!(!path.exists());
}

#[tokio::test]
async fn serves_spa_when_static_dir_is_set() {
    let dir = std::env::temp_dir().join(format!("cgn-static-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join("index.html"), "<!doctype html><title>spa</title>").unwrap();
    let config = Config {
        static_dir: Some(dir.clone()),
        ..Config::default()
    };
    let router = app(
        AppState::new(AppState::embedded_content(), &config),
        &config,
    );

    let res = router.clone().oneshot(get("/formations")).await.unwrap();
    assert_eq!(res.status(), StatusCode::OK);
    let html = res.into_body().collect().await.unwrap().to_bytes();
    assert!(String::from_utf8_lossy(&html).contains("spa"));

    // Les routes /api inconnues restent des 404 JSON.
    let (status, body) = send(router, get("/api/inconnu")).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    assert_eq!(body["error"], "not_found");
    let _ = std::fs::remove_dir_all(dir);
}
