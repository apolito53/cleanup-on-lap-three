#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

fn main() {
    let mut context = tauri::generate_context!();
    let mut app = tauri::Builder::default();

    // Exercise the installed WebView without a debug port or a second build.
    if std::env::args_os().nth(1).as_deref() == Some(std::ffi::OsStr::new("--smoke-test")) {
        if std::env::var("RUNNER_ENVIRONMENT").as_deref() == Ok("github-hosted") {
            context.config_mut().app.windows[0].additional_browser_args =
                Some("--enable-unsafe-swiftshader --use-angle=swiftshader".into());
        }
        app = app.setup(|app| {
            let window = app.get_webview_window("main").expect("missing game window");
            std::thread::spawn(move || {
                for _ in 0..180 {
                    std::thread::sleep(std::time::Duration::from_millis(500));
                    let handle = window.app_handle().clone();
                    let poll = window.eval_with_callback(include_str!("smoke.js"), move |result| {
                        // A normal close (0) cannot count as a successful test.
                        if result == "true" {
                            handle.exit(42);
                        }
                    });
                    if poll.is_err() {
                        break;
                    }
                }
                window.app_handle().exit(1);
            });
            Ok(())
        });
    }
    app.run(context).expect("Could not open Cleanup on Lap Three!");
}
