//! The computer's side of the trial. Type a line to send it to your phone.

use anyhow::Result;
use link_trial::{Event, Link, RelayMode};
use qrcode::{render::unicode::Dense1x2, EcLevel, QrCode};
use tokio::io::{AsyncBufReadExt, BufReader};

const HELP: &str = "Type a line and press Enter to send it.
/pair shows a new code, /route shows how messages travel, /forget removes all devices, /quit stops.";

#[tokio::main]
async fn main() -> Result<()> {
    let folder = std::env::args().nth(1).unwrap_or("link-trial-data".into());
    let name = std::env::var("COMPUTERNAME").or(std::env::var("HOSTNAME"));
    let name = name.unwrap_or("Computer".into());
    let (link, mut events) = Link::open(folder.as_ref(), &name, RelayMode::Default).await?;
    println!("{HELP}\n");
    if link.peers().is_empty() {
        show_code(&link).await?;
    } else {
        println!("Waiting for your phone.");
    }
    let mut lines = BufReader::new(tokio::io::stdin()).lines();
    loop {
        tokio::select! {
            Some(event) = events.recv() => match event {
                Event::Paired { name, .. } => println!("Paired with {name}."),
                Event::Connected { .. } => println!("Connected."),
                Event::Disconnected { .. } => println!("Disconnected."),
                Event::Text { text, .. } => println!("Phone: {text}"),
            },
            line = lines.next_line() => match line?.as_deref().map(str::trim) {
                None | Some("/quit") => break,
                Some("") => {}
                Some("/pair") => show_code(&link).await?,
                Some("/route") => for id in link.peers().into_keys() {
                    match link.route(id) {
                        Some((kind, delay)) => println!("{kind}, {} ms", delay.as_millis()),
                        None => println!("not connected"),
                    }
                },
                Some("/forget") => {
                    for id in link.peers().into_keys() {
                        link.forget(id)?;
                    }
                    println!("Removed.");
                }
                Some(text) => for id in link.peers().into_keys() {
                    match link.send(id, text).await {
                        Ok(()) => println!("Delivered."),
                        Err(e) => println!("Not delivered: {e}."),
                    }
                },
            },
        }
    }
    link.close().await;
    Ok(())
}

async fn show_code(link: &Link) -> Result<()> {
    println!("Making a code...");
    let code = link.invite().await;
    let picture = QrCode::with_error_correction_level(&code, EcLevel::L)?;
    println!("{}", picture.render::<Dense1x2>().build());
    println!("Scan this with the phone, or paste the code there:\n\n{code}\n");
    println!("It works once, for five minutes. Anyone who sees it can pair, so don't post it.");
    Ok(())
}
