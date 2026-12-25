//! What the Android app calls. Answers are text; a failure starts with "!".

use std::{
    panic::{catch_unwind, AssertUnwindSafe},
    path::Path,
    sync::{Mutex, OnceLock},
    time::Duration,
};

use anyhow::{Context, Result};
use jni::{
    objects::{JClass, JObject, JString},
    sys::jstring,
    JNIEnv,
};
use link_trial::{Event, Link, RelayMode};
use tokio::{runtime::Runtime, sync::mpsc::UnboundedReceiver};

struct App {
    runtime: Runtime,
    link: Link,
    events: Mutex<UnboundedReceiver<Event>>,
}

static APP: OnceLock<App> = OnceLock::new();

fn app() -> Result<&'static App> {
    APP.get().context("not started")
}

fn answer(env: &mut JNIEnv, work: impl FnOnce(&mut JNIEnv) -> Result<String>) -> jstring {
    let result = catch_unwind(AssertUnwindSafe(|| work(env)));
    let text = match result {
        Ok(Ok(text)) => text,
        Ok(Err(e)) => format!("!{e}"),
        Err(_) => "!something went wrong inside the link".into(),
    };
    env.new_string(text)
        .map_or(std::ptr::null_mut(), |s| s.into_raw())
}

#[no_mangle]
pub extern "system" fn Java_org_iani_linktrial_Native_start(
    mut env: JNIEnv,
    _: JClass,
    context: JObject,
    folder: JString,
    name: JString,
) -> jstring {
    answer(&mut env, |env| {
        if APP.get().is_some() {
            return Ok(String::new());
        }
        #[cfg(target_os = "android")]
        {
            let vm = env.get_java_vm()?;
            // Kept for as long as the app runs.
            let context = std::mem::ManuallyDrop::new(env.new_global_ref(&context)?);
            // SAFETY: both pointers stay valid for the life of the process, and
            // this runs once, before the link is opened.
            unsafe {
                iroh::dns::install_android_jni_context(
                    vm.get_java_vm_pointer().cast(),
                    context.as_obj().as_raw().cast(),
                );
            }
        }
        #[cfg(not(target_os = "android"))]
        let _ = (&context, RelayMode::Default);
        let folder: String = env.get_string(&folder)?.into();
        let name: String = env.get_string(&name)?.into();
        let runtime = Runtime::new()?;
        let opened = Link::open(Path::new(&folder), &name, RelayMode::Default);
        let (link, events) = runtime.block_on(opened)?;
        let events = Mutex::new(events);
        let _ = APP.set(App {
            runtime,
            link,
            events,
        });
        Ok(String::new())
    })
}

/// Pairs using the code on the computer's screen.
#[no_mangle]
pub extern "system" fn Java_org_iani_linktrial_Native_join(
    mut env: JNIEnv,
    _: JClass,
    code: JString,
) -> jstring {
    answer(&mut env, |env| {
        let code: String = env.get_string(&code)?.into();
        let app = app()?;
        app.runtime.block_on(app.link.join(&code))?;
        Ok(String::new())
    })
}

/// Sends to every paired computer.
#[no_mangle]
pub extern "system" fn Java_org_iani_linktrial_Native_send(
    mut env: JNIEnv,
    _: JClass,
    text: JString,
) -> jstring {
    answer(&mut env, |env| {
        let text: String = env.get_string(&text)?.into();
        let app = app()?;
        let peers = app.link.peers();
        anyhow::ensure!(!peers.is_empty(), "pair with a computer first");
        for peer in peers.into_keys() {
            app.runtime.block_on(app.link.send(peer, &text))?;
        }
        Ok(String::new())
    })
}

/// The next thing to show, or nothing after a second.
#[no_mangle]
pub extern "system" fn Java_org_iani_linktrial_Native_next(mut env: JNIEnv, _: JClass) -> jstring {
    answer(&mut env, |_| {
        let app = app()?;
        let mut events = app.events.lock().unwrap_or_else(|e| e.into_inner());
        let next = async { tokio::time::timeout(Duration::from_secs(1), events.recv()).await };
        Ok(match app.runtime.block_on(next) {
            Ok(Some(Event::Paired { name, .. })) => format!("Paired with {name}."),
            Ok(Some(Event::Connected { .. })) => "Connected.".into(),
            Ok(Some(Event::Disconnected { .. })) => "Disconnected.".into(),
            Ok(Some(Event::Text { text, .. })) => format!("Computer: {text}"),
            _ => String::new(),
        })
    })
}

/// "direct, 4 ms", "relay, 80 ms" or "not connected".
#[no_mangle]
pub extern "system" fn Java_org_iani_linktrial_Native_route(mut env: JNIEnv, _: JClass) -> jstring {
    answer(&mut env, |_| {
        let link = &app()?.link;
        let route = link.peers().into_keys().find_map(|id| link.route(id));
        Ok(route.map_or("not connected".into(), |(kind, delay)| {
            format!("{kind}, {} ms", delay.as_millis())
        }))
    })
}
