#[tauri::command]
fn harici_baglanti(url: String) -> Result<(), String> {
    let adres = url.trim();
    if !(adres.starts_with("https://") || adres.starts_with("http://") || adres.starts_with("mailto:")) {
        return Err("Desteklenmeyen adres".to_string());
    }
    open::that_detached(adres).map_err(|hata| hata.to_string())
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![harici_baglanti])
        .run(tauri::generate_context!())
        .expect("TentiFor uygulaması başlatılamadı");
}
