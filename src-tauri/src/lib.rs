//! IZUKI — draw on your screen, Izuki does it.

pub mod android;
pub mod apps;
pub mod arrange;
pub mod direct;
pub mod haze;
pub mod attachments;
pub mod briefing;
pub mod bookcapture;
pub mod bookmarks;
pub mod browser;
pub mod habits;
pub mod bugs;
pub mod agent_notes;
/// The Smart Vision Developer Observer — owner-only, compiled in only via
/// `--features devvision` so release builds never carry it (milestone §5).
#[cfg(feature = "devvision")]
pub mod observer;
pub mod organizer;
/// The private Developer Control system: three independent dev-only switches
/// (Smart Vision, Claude Live Auto-Review, Smart Real Testing) with Stop All
/// and Capture Bug. The module itself is always compiled — the panel needs
/// the command names — but every dev-only internal lives behind the
/// `devvision` feature, and outside a dev build the commands only refuse.
pub mod devmode;
pub mod automation;
pub mod call;
pub mod brain;
pub mod capture;
pub mod duck;
pub mod easy;
pub mod chat;
pub mod commands;
pub mod discord;
pub mod companion;
pub mod composio;
pub mod diagnosis;
pub mod events;
pub mod ext;
pub mod extension_setup;
pub mod files;
pub mod follow;
pub mod headsup;
pub mod ghost;
pub mod hotkey;
pub mod quicktouch;
pub mod instance;
pub mod instant;
pub mod intent;
pub mod island;
pub mod keys;
pub mod live;
pub mod looks;
pub mod media;
pub mod autonomous;
pub mod page_ask;
pub mod dupes;
pub mod sharpeye;
pub mod recyclebin;
pub mod loopback;
pub mod coding;
pub mod offers;
pub mod storage;
pub mod skills;
pub mod replay;
pub mod pccare;
pub mod services;
pub mod flstudio;
pub mod flp;
pub mod audiofile;
pub mod mate;
pub mod air;
pub mod airsafe;
pub mod daw;
pub mod tweaks;
pub mod winlook;
pub mod windhawk;
pub mod research;
pub mod accounts;
pub mod lecture;
pub mod empire;
pub mod studylog;
pub mod studytrack;
pub mod textbook;
pub mod blackboard;
pub mod money;
pub mod coach;
pub mod cite;
pub mod lessons;
pub mod hardware;
pub mod localai;
pub mod rescue;
pub mod rescue_core;
pub mod rescue_native;
pub mod budget;
pub mod selfknow;
pub mod shop;
pub mod picker;
pub mod remote;
pub mod resume;
pub mod rtools;
pub mod offline;
pub mod officeedit;
pub mod outbox;
pub mod assess;
pub mod smartcare;
pub mod soundcheck;
pub mod hearpc;
pub mod mail;
pub mod tutor;
pub mod missions;
pub mod execution;
pub mod mission_journal;
pub mod awake;
pub mod approvals;
#[cfg(test)]
mod approval_qa;
#[cfg(test)]
mod fix_qa;
// The reviewed action-graph contract and its durable host ledger: built for
// tests only, never wired into the app until the live adapter proof.
#[cfg(test)]
#[allow(dead_code)] // kept byte-for-byte as reviewed (sha256 3dd34c89…)
mod action_graph;
#[cfg(all(test, windows))]
mod effect_ledger;
#[cfg(all(test, windows))]
mod reflex_restart_tests;
pub mod touch;
pub mod vitals;
pub mod dawctl;
pub mod webpush;
pub mod routines;
pub mod sites;
pub mod study;
pub mod campus;
pub mod music_draft;
pub mod memory;
pub mod model;
pub mod models;
pub mod notes;
pub mod ocr;
pub mod overlay;
pub mod patience;
pub mod shots;
pub mod deepclean;
pub mod freebrains;
pub mod rokudev;
pub mod roomrec;
pub mod planner;
pub mod recipes;
pub mod watch;
pub mod semester;
pub mod ledger;
pub mod reminders;
pub mod owed;
pub mod replywatch;
pub mod room;
pub mod livechat;
pub mod mcp;
pub mod settings;
pub mod siteaccess;
pub mod practical;
pub mod logins;
pub mod state;
pub mod store;
pub mod suggest;
pub mod stt;
pub mod style;
pub mod tags;
pub mod telegram;
pub mod tray;
pub mod tv;
pub mod tvlink;
pub mod buddy;
pub mod link;
pub mod later;
pub mod focus;
pub mod clip;
pub mod recall;
pub mod timers;
pub mod activity;
pub mod actlog;
pub mod mydata;
pub mod boost;
pub mod playbooks;
pub mod beats;
pub mod screentime;
pub mod readaloud;
pub mod transport;
pub mod tts;
pub mod uia;
pub mod updates;
pub mod videonotes;
pub mod wheel;
pub mod vision;
pub mod voices;
pub mod watcher;
pub mod web;
pub mod youtube;
#[cfg(test)]
mod provider_tests;

use tauri::{AppHandle, Emitter, Manager, WindowEvent};

use crate::model::{DesktopBounds, OverlayOpenPayload, StatusEvent};

static REOPEN_REQUESTED: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// Open the drawing overlay.
///
/// The overlay is shown *before* anything is captured or encoded: it is a
/// transparent window, so it appears in a couple of frames and the user can
/// start drawing immediately. The freeze frame, which costs real milliseconds
/// to encode, arrives a moment later and fades in behind the marks.
/// "Quit Izuki" always quits. The tidy exit (other apps' sound back up, any
/// call hung up) gets two seconds; if something in it hangs on a busy PC —
/// Quit used to do nothing then — the process ends anyway.
pub fn quit(app: &AppHandle) {
    eprintln!("[izuki] quitting");
    std::thread::spawn(|| {
        std::thread::sleep(std::time::Duration::from_secs(2));
        eprintln!("[izuki] the tidy exit took too long — ending now");
        duck::restore_now();
        std::process::exit(0);
    });
    // Windows Izuki pinned on top or made see-through go back to normal
    // (again on RunEvent::Exit; doing it twice is harmless).
    arrange::let_go();
    app.exit(0);
}

pub fn open_draw_overlay(app: &AppHandle) {
    let settings = state::store().settings();
    automation::clear_abort();

    let b = capture::virtual_bounds();
    let payload = OverlayOpenPayload {
        desktop: DesktopBounds {
            x: b.x,
            y: b.y,
            w: b.w,
            h: b.h,
            scale: 1.0,
        },
        freeze: settings.freeze_screen,
        mode: "draw",
        shape: Some(settings.default_draw_shape.clone()),
    };

    match overlay::show_overlay(app, true) {
        Ok(_) => {
            let _ = app.emit(events::OVERLAY_OPEN, payload);
        }
        Err(e) => {
            let _ = app.emit(
                events::STATUS,
                StatusEvent::error("Could not open the overlay", e.to_string()),
            );
            return;
        }
    }

    if settings.freeze_screen {
        let handle = app.clone();
        std::thread::Builder::new()
            .name("izuki-freeze".into())
            .spawn(move || match brain::capture_frozen() {
                Ok(url) => {
                    let _ = handle.emit(events::FROZEN_FRAME, url);
                }
                Err(e) => {
                    let _ = handle.emit(
                        events::STATUS,
                        StatusEvent::error("Could not capture the screen", e.to_string()),
                    );
                }
            })
            .ok();
    } else {
        // Still grab a frame for the model, just without painting it.
        std::thread::Builder::new()
            .name("izuki-grab".into())
            .spawn(|| {
                if let Ok(f) = capture::capture_all() {
                    brain::set_frozen(Some(f));
                }
            })
            .ok();
    }
}

pub fn set_autostart(app: &AppHandle, enabled: bool) {
    use tauri_plugin_autostart::ManagerExt;
    // A test copy never starts with Windows (instance.rs).
    if instance::is_test() {
        return;
    }
    let manager = app.autolaunch();
    let _ = if enabled {
        manager.enable()
    } else {
        manager.disable()
    };
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
/// Two encryption engines end up in the build (reqwest brings aws-lc-rs,
/// the websocket library brings ring), and with two the TLS library won't
/// guess: the first websocket (the Natural voice, Discord) panicked with
/// "Could not automatically determine the process-level CryptoProvider".
/// Pick one, once, before any websocket connects.
pub fn tls_ready() {
    static ONCE: std::sync::Once = std::sync::Once::new();
    ONCE.call_once(|| {
        let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
    });
}

pub fn run() {
    // "Erase everything" happens here, before anything has read the data.
    mydata::erase_if_asked();
    tls_ready();
    // Physical pixels everywhere, so a point drawn on the overlay is the same
    // point the mouse is later moved to.
    automation::make_dpi_aware();

    // The first plugin rejects duplicates before setup can create windows,
    // microphone engines, bridges, logs or background workers. A launch that
    // arrives while the first process is starting is replayed at Ready.
    let builder = tauri::Builder::default();
    #[cfg(windows)]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
        if args.iter().any(|a| a == "--minimised") { return; }
        REOPEN_REQUESTED.store(true, std::sync::atomic::Ordering::SeqCst);
        if app.get_webview_window(overlay::CONFIG_LABEL).is_some() {
            let handle = app.clone();
            let _ = app.run_on_main_thread(move || {
                if overlay::show_config(&handle).is_ok() {
                    REOPEN_REQUESTED.store(false, std::sync::atomic::Ordering::SeqCst);
                }
            });
        }
    }));

    builder
        // Voice model files for the webviews — see models.rs for why they
        // don't just download them themselves.
        .register_asynchronous_uri_scheme_protocol(models::SCHEME, |ctx, request, responder| {
            let app = ctx.app_handle().clone();
            std::thread::spawn(move || responder.respond(models::handle(&app, &request)));
        })
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--minimised"]),
        ))
        .invoke_handler(tauri::generate_handler![
            updates::update_status,
            updates::check_updates,
            updates::download_update,
            updates::install_update,
            updates::check_rollback,
            updates::rollback_previous,
            devmode::dev_status,
            devmode::dev_set_toggle,
            devmode::dev_run_scenario,
            devmode::dev_capture_bug,
            devmode::dev_stop_all,
            commands::get_settings,
            commands::save_settings,
            commands::quick_touch_context,
            commands::quick_touch_show,
            commands::quick_touch_wake,
            commands::quick_touch_gesture,
            commands::list_flows,
            commands::run_flow,
            commands::delete_flow,
            commands::archive_flows,
            commands::restore_flows,
            commands::rename_flow,
            commands::list_watchers,
            commands::toggle_watcher,
            commands::delete_watcher,
            commands::add_watcher,
            commands::open_overlay,
            commands::close_overlay,
            commands::set_overlay_interactive,
            commands::set_overlay_hit,
            commands::task_status,
            commands::set_overlay_wheel,
            commands::frontend_log,
            commands::mic_windows_advice,
            commands::list_memories,
            commands::add_memory,
            commands::delete_memory,
            commands::learned_style,
            commands::local_ai_check,
            commands::local_ai_setup,
            commands::local_ai_cancel,
            commands::watch_start,
            commands::watch_stop,
            commands::watch_save,
            commands::skills_list,
            commands::skill_edit,
            commands::skill_undo,
            commands::skill_replay,
            commands::skill_forget,
            commands::skills_export,
            commands::semester_find,
            commands::book_save,
            commands::book_stop,
            commands::forget_learned_style,
            commands::forget_memories,
            commands::clear_memories,
            commands::speak_cloud,
            commands::voice_catalog,
            commands::voice_test,
            commands::clipboard_key,
            commands::recognise_key,
            commands::n8n_import,
            commands::prefetch_screen,
            commands::save_clip,
            commands::list_wakewords,
            commands::open_wakewords_folder,
            commands::open_path,
            commands::organizer_plan,
            commands::organizer_run,
            commands::organizer_undo,
            commands::organizer_last,
            commands::space_overview,
            commands::space_clean,
            commands::import_wakewords,
            commands::chat_stream,
            commands::read_chat_attachment,
            commands::about_izuki,
            commands::chat_cancel,
            commands::android_connect,
            commands::android_do,
            commands::android_screen,
            commands::android_tap,
            commands::android_swipe,
            commands::android_key,
            commands::android_type,
            commands::show_caption_overlay,
            commands::screen_backdrop,
            commands::show_config,
            commands::desktop_bounds,
            commands::cursor_pos,
            commands::frozen_frame,
            commands::submit_draw,
            commands::submit_voice_command,
            commands::link_status,
            commands::later_list,
            commands::system_pulse,
            commands::recall_forget,
            commands::activity_do,
            commands::copy_again,
            commands::type_here,
            commands::later_add,
            commands::later_done,
            commands::later_remove,
            commands::link_forget,
            commands::instant_command,
            commands::report_bug,
            commands::bug_reports_ready,
            commands::open_log_folder,
            commands::answer_help,
            commands::set_busy,
            commands::cloud_ears_ready,
            commands::cloud_transcribe,
            commands::duck_audio,
            commands::phone_status,
            commands::discord_status,
            commands::discord_test,
            commands::discord_unpair,
            commands::call_status,
            commands::apps_ask,
            commands::apps_test,
            commands::apps_connected,
            commands::mail_accounts,
            commands::island_vitals,
            commands::routines_list,
            commands::routine_set,
            commands::routine_delete,
            commands::island_recent_apps,
            commands::apps_connect,
            commands::headsup_test,
            commands::browser_show,
            commands::browser_bar,
            commands::browser_bookmarks,
            commands::test_browser_step,
            commands::browser_video,
            commands::chat_action,
            commands::phone_unpair,
            commands::tv_find,
            commands::tv_do,
            commands::tv_show,
            commands::tv_channel_status,
            commands::tv_now,
            commands::tv_channel_update,
            commands::chat_allow_last,
            commands::ext_status,
            commands::notes_list,
            commands::room_list,
            commands::room_say,
            commands::room_agents,
            commands::room_sign_in,
            commands::chat_mirror,
            commands::notes_delete,
            commands::notes_jot,
            commands::textbook_pick,
            commands::textbook_add,
            commands::textbook_shelf,
            commands::textbook_remove,
            commands::textbook_ask,
            commands::study_mark,
            commands::study_week,
            commands::money_view,
            commands::money_import,
            commands::money_clear,
            commands::money_watch,
            commands::money_quotes,
            commands::shop_view,
            commands::notes_capture,
            commands::notes_lesson,
            commands::notes_flashcards,
            commands::notes_focus,
            commands::notes_answer,
            commands::notes_organize,
            commands::notes_rename,
            commands::notes_links,
            commands::notes_link,
            commands::island_status,
            commands::media_control,
            commands::music_meter,
            commands::island_audio_meter,
            commands::page_ask,
            commands::page_ask_cancel,
            commands::recycle_bin_info,
            commands::pc_care_check,
            commands::pc_care_last,
            commands::services_scan,
            commands::services_quiet,
            commands::services_undo,
            commands::fl_status,
            commands::voice_fallback,
            commands::voice_race,
            commands::mate_hot,
            commands::air_pointer,
            commands::air_stop,
            commands::air_release,
            commands::air_arm,
            commands::air_resume,
            commands::air_safety,
            commands::air_alive,
            commands::air_button,
            commands::air_scroll,
            commands::air_scroll_side,
            commands::air_3d_app,
            commands::air_front,
            commands::air_double_click,
            commands::air_grip_3d,
            commands::air_keys,
            commands::air_target,
            commands::eye_target,
            commands::eye_targets,
            commands::sites_change,
            commands::practical_say,
            commands::practical_turn,
            commands::air_key,
            commands::air_draw,
            commands::window_spot,
            commands::boost_live,
            commands::tweaks_list,
            commands::polish_text,
            commands::doing_now,
            commands::remote_end,
            commands::missions_list,
            commands::mission_add,
            commands::mission_remove,
            commands::missions_clear_done,
            commands::missions_run,
            commands::mission_retry,
            commands::mission_on_screen,
            commands::mission_control,
            commands::ext_info,
            commands::extension_browsers,
            commands::prepare_browser_extension,
            commands::mission_save_note,
            commands::mission_make_daily,
            commands::inbox_digest,
            commands::inbox_digest_cached,
            commands::sent_history,
            commands::follow_up,
            commands::air_hold,
            commands::tweak_set,
            commands::tweak_pack,
            commands::looks_status,
            commands::look_apply,
            commands::look_vibe,
            commands::window_layout,
            commands::window_layout_undo,
            commands::window_layout_can_undo,
            commands::dim_state,
            commands::dim_set,
            commands::layouts_saved,
            commands::layout_save,
            commands::layout_restore,
            commands::layout_forget,
            commands::tweak_pack_last,
            commands::tweak_pack_undo,
            commands::actions_days,
            commands::actions_day,
            commands::actions_clear,
            commands::my_data_summary,
            commands::my_data_export,
            commands::my_data_show,
            commands::erase_everything,
            commands::windhawk_status,
            commands::windhawk_install,
            commands::windhawk_open,
            commands::windhawk_mod,
            commands::look_accent,
            commands::look_switch,
            commands::look_undo,
            commands::look_auto,
            commands::look_preview,
            commands::research_start,
            commands::coding_start,
            commands::look_photo_now,
            commands::look_photo_keep,
            commands::look_photo_use,
            commands::look_photo_preview,
            commands::coding_apply,
            commands::coding_undo,
            commands::coding_discard,
            commands::coding_pick_folder,
            commands::accounts_health,
            commands::approval_answer,
            commands::approvals_list,
            commands::approval_grants,
            commands::approval_grant_add,
            commands::approval_revoke,
            commands::approval_reset,
            commands::approval_history,
            commands::lecture_start,
            commands::lecture_piece,
            commands::lecture_finish,
            commands::lecture_cancel,
            commands::lecture_so_far,
            commands::campus_hub,
            commands::empire_list,
            commands::empire_save,
            commands::empire_remove,
            commands::empire_check,
            commands::empire_attention,
            commands::research_save,
            commands::restart_explorer,
            commands::mate_line,
            commands::fl_setup,
            commands::lesson_video,
            commands::recycle_bin_empty,
            commands::overlay_state,
            commands::reminders_list,
            commands::reminder_remove,
            commands::alarm_snooze,
            commands::boost_health,
            commands::smartcare_now,
            commands::smartcare_fix,
            commands::voice_for_face,
            commands::boost_now,
            commands::boost_power_plan,
            commands::boost_active_power_plan,
            commands::boost_deep,
            commands::boost_remove,
            commands::boost_undo_startup,
            commands::boost_admin,
            commands::cancel_task,
            commands::pause_task,
            commands::resume_task,
            commands::rerun_task,
            commands::quit_app,
            commands::selftest_enabled,
            commands::open_app,
            commands::open_url,
            commands::play_youtube,
            commands::preview_plan,
            commands::panic_stop,
            commands::probe_provider,
            commands::free_models_search,
            commands::ghost_predict,
            commands::read_clipboard,
            commands::write_clipboard,
            commands::clip_region,
            commands::foreground_app,
        ])
        .setup(move |app| {
            // This runs only for the owning process, after the instance guard.
            bugs::start();
            eprintln!("[izuki] starting v{}", env!("CARGO_PKG_VERSION"));
            if let Some(name) = instance::name() {
                eprintln!(
                    "[izuki] test copy \"{name}\": app id {}, data in {}, extension bridge on {}, phone link on {}; the person's Izuki is left alone",
                    app.config().identifier, instance::folder(), ext::port(), link::port()
                );
            }
            mydata::report_erase(app.handle());
            actlog::prune_old();
            let store = state::init();
            bugs::set_enabled(store.settings().send_bug_reports);
            ext::spawn();
            // The Smart Vision Developer Observer (milestone §5): compiled in
            // only with `--features devvision`, and even then it only watches
            // when the owner asked (IZUKI_VISION=1). A release build carries
            // none of this code, so public users never gain an observer.
            {
                let store = store.clone();
                std::thread::Builder::new().name("izuki-flow-tidy".into()).spawn(move || loop {
                    store.prune_flows();
                    std::thread::sleep(std::time::Duration::from_secs(3600));
                }).ok();
            }
            state::set_app(app.handle());
            let handle = app.handle().clone();
            // The screen agent's "do" steps run through Izuki's own abilities
            // (direct.rs) — the same list a spoken request reaches.
            {
                let h = handle.clone();
                direct::set_runner(move |said| tauri::async_runtime::block_on(commands::instant_command(h.clone(), said.to_string())));
            }
            let settings = store.settings();

            overlay::track_orb(&handle);
            let config = overlay::ensure_config(&handle)?;
            overlay::apply_backdrop(&config, settings.backdrop);
            overlay::normalise_config_size(&config);
            // (moved below ensure_config, CodeRabbit finding 2026-11-02: the
            // lookup above ran before any window existed, so with no windows in
            // tauri.conf.json the observer never started even when the owner
            // asked. "main" exists from here on, so the same opt-in block now
            // finds it.)
            #[cfg(feature = "devvision")]
            if std::env::var("IZUKI_VISION").as_deref() == Ok("1") {
                let win = app.get_webview_window("main").or_else(|| app.webview_windows().values().next().cloned());
                match win.map(|w| w.hwnd()).transpose() {
                    Ok(Some(h)) => {
                        observer::ENABLED.store(true, std::sync::atomic::Ordering::SeqCst);
                        match observer::start(h.0 as isize) {
                            Ok(port) => eprintln!("[izuki] smart vision watching on 127.0.0.1:{port} (token-file auth)"),
                            Err(e) => eprintln!("[izuki] smart vision did not start: {e}"),
                        }
                    }
                    Ok(None) => eprintln!("[izuki] smart vision found no window to watch"),
                    Err(e) => eprintln!("[izuki] smart vision: no window handle: {e}"),
                }
            }

            // Built eagerly so the overlay is warm the first time it is needed.
            overlay::ensure_overlay(&handle).ok();

            // A test copy (instance.rs) leaves the person's desktop and PC alone:
            // no tray icon or global keys, no self-update, no chat bridges or
            // public call link, no PC care, no Windows look changes.
            let desktop = instance::owns_desktop();
            let real = !instance::is_test();
            if desktop {
                tray::build(&handle)?;
                hotkey::rebind(&handle, &settings);
                quicktouch::install(&handle, &settings);
                hotkey::install_escape_watch(&handle);
                // Air and Eye control's emergency stop and watchdog (airsafe.rs).
                airsafe::install(&handle, &settings.eye_stop_hotkey, settings.air_control_mode == "eye");
                wheel::install(&handle);
            }
            if real {
                updates::check_later(&handle);
            }
            watcher::spawn(handle.clone(), store.clone());
            follow::spawn(handle.clone());
            reminders::spawn(handle.clone());
            room::spawn(handle.clone());
            mcp::spawn(handle.clone());
            if real {
                telegram::spawn(handle.clone());
                discord::spawn(handle.clone());
                call::spawn(handle.clone());
                headsup::spawn(handle.clone());
            }
            buddy::spawn(handle.clone());
            // The TV's Izuki channel, kept up to date (Roku, when the user said so).
            if real {
                let app = handle.clone();
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_secs(40));
                    if let Some(done) = rokudev::update_if_needed() {
                        buddy::say(&app, "tv-channel-updated", &done, buddy::Level::Chat);
                    }
                });
            }
            link::spawn(handle.clone());
            offline::spawn(handle.clone());
            routines::spawn(handle.clone());
            missions::spawn_away_watch(handle.clone());
            if real {
                // Looks that change by themselves (Style → Auto).
                winlook::spawn_auto();
                // Sound a previous run left turned down (closed mid-duck) comes back.
                duck::heal();
                recall::spawn();
                activity::spawn();
                boost::spawn(handle.clone());
                autonomous::spawn(handle.clone());
                pccare::spawn();
                mate::spawn(handle.clone());
                screentime::spawn();
            }
            freebrains::refresh_later();
            browser::init(&handle);

            Ok(())
        })
        .on_window_event(|window, event| {
            // Back from the taskbar after being minimised: the same blank
            // "frosted glass only" as coming back from the tray — redraw it.
            if window.label() == overlay::CONFIG_LABEL {
                use std::sync::atomic::{AtomicBool, Ordering};
                static WAS_MINIMISED: AtomicBool = AtomicBool::new(false);
                match event {
                    WindowEvent::Resized(_) if window.is_minimized().unwrap_or(false) => {
                        WAS_MINIMISED.store(true, Ordering::Relaxed);
                    }
                    // Dragged partly off the screen (the chat box out of
                    // reach below the taskbar): once it's let go, it slides
                    // back so all of it can be seen.
                    WindowEvent::Moved(_) => overlay::keep_on_screen_later(window),
                    // Any time it comes to the front, not just after the
                    // taskbar: it also went blank while left open (sleep, a
                    // lock, a graphics hiccup). At most every few seconds.
                    WindowEvent::Focused(true) => {
                        WAS_MINIMISED.store(false, Ordering::Relaxed);
                        static LAST: parking_lot::Mutex<Option<std::time::Instant>> = parking_lot::Mutex::new(None);
                        let mut last = LAST.lock();
                        if last.is_none_or(|t| t.elapsed() > std::time::Duration::from_secs(3)) {
                            *last = Some(std::time::Instant::now());
                            if let Some(w) = window.app_handle().get_webview_window(overlay::CONFIG_LABEL) {
                                overlay::repaint(&w);
                            }
                        }
                    }
                    _ => {}
                }
            }
            // The Izuki browser keeps its page and sign-ins: closing hides it.
            if window.label() == browser::LABEL {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
                return;
            }
            if let WindowEvent::CloseRequested { api, .. } = event {
                // Izuki keeps its watchers running, so closing the panel hides
                // it to the tray rather than quitting.
                if window.label() == overlay::CONFIG_LABEL {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .build({
            // A test copy has an app id of its own: its own single-instance
            // lock and WebView2 storage (instance.rs).
            let mut context = tauri::generate_context!();
            let id = instance::identifier(&context.config().identifier);
            context.config_mut().identifier = id;
            context
        })
        .expect("Izuki failed to start")
        .run(|app, event| {
            // Showing the panel here, rather than inline in `.setup()`, is
            // deliberate: `Ready` fires the moment the platform event loop
            // takes over, which is the earliest point a window's native
            // handle is reliably in a good state to show and focus.
            // Quitting (or updating) mid-listen must never leave other
            // apps' sound turned down.
            if let tauri::RunEvent::Exit = event {
                // Nothing Air or Eye holds stays pressed after Izuki is gone.
                airsafe::release_now();
                duck::restore_now();
                call::stop();
                arrange::let_go();
            }
            if let tauri::RunEvent::Ready = event {
                // `--minimised` is passed by the autostart entry so Izuki
                // boots into the tray rather than stealing focus at login.
                // A test copy never takes the person's focus (instance.rs).
                let quiet = std::env::args().any(|a| a == "--minimised") || !instance::owns_desktop();
                let reopen = REOPEN_REQUESTED.swap(false, std::sync::atomic::Ordering::SeqCst);
                if !quiet || reopen {
                    let _ = overlay::show_config(app);
                }

                // Pick follow mode back up if it was left on last time Izuki
                // closed — that's the entire point of it persisting.
                if overlay::stays_up(&state::store().settings()) {
                    let _ = overlay::show_follow(app);
                }
            }
        });
}
