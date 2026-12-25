//! "Who's waiting on my reply?": recent emails from people that you haven't
//! answered. Read-only: it never writes to anyone. Gmail can't search for
//! "not replied", so it reads the inbox's recent personal mail and drops
//! every thread you wrote in after it. The phone's copy is in docs/app/apps.js.

use crate::mail::{self, Found, Mail};
use std::collections::{HashMap, HashSet};

/// People's mail in the inbox, the last two weeks (newsletters say "unsubscribe").
const INBOX_Q: &str = "in:inbox category:primary -from:me -unsubscribe -in:chats newer_than:14d";
/// What you sent since then (a day more, for a reply to the oldest of them).
const SENT_Q: &str = "in:sent newer_than:15d";
const INBOX_MAX: usize = 15;
const SENT_MAX: usize = 50;
const SHOWN: usize = 5;

/// Senders that are machines, whatever folder Gmail put them in.
const AUTOMATED: &[&str] = &["noreply", "no-reply", "no_reply", "donotreply", "do-not-reply", "notification", "mailer-daemon", "newsletter", "postmaster", "bounce"];

const NEED: &[&str] = &[
    "need to reply", "need to respond", "need to answer", "have to reply", "have to respond", "have to answer", "should reply", "should respond",
    "should answer", "owe a reply", "owe an answer", "owe replies", "owe a response",
];
const NOT_DONE: &[&str] = &[
    "haven't replied", "haven't answered", "haven't responded", "haven't i replied", "haven't i answered", "haven't i responded", "didn't reply",
    "didn't answer", "didn't respond", "didn't i reply", "didn't i answer", "forgot to reply", "forgot to answer", "forget to reply", "not replied to",
    "not answered", "still need a reply", "still need an answer",
];
const WAITING: &[&str] = &[
    "waiting on me", "waiting for me", "waiting on my reply", "waiting for my reply", "waiting on my answer", "waiting for my answer",
    "waiting for a reply from me", "waiting on a reply from me", "waiting to hear back from me", "waiting to hear from me",
];
const WHICH: &[&str] = &["what", "which", "who", "anyone", "anybody", "anything", "any email", "any emails", "any mail", "do i", "did i", "have i", "emails", "list"];
/// A job, not the question: reminding, writing, or other people's replies to you.
const NOT_THIS: &[&str] = &["remind", "draft", "write", "send", "compose", "forward", "to me", "to my email", "to my emails"];

/// "What emails do I need to reply to?", "who's waiting on me?", "did I
/// forget to reply to anyone?". Not "who hasn't replied to me" (that's
/// replywatch's list) and not "remind me to reply to Sam".
pub fn asked(said: &str) -> bool {
    let s = format!(" {} ", said.to_lowercase().replace(['\u{2019}', '\u{2018}'], "'").replace(['?', '!', ',', '.'], " ").split_whitespace().collect::<Vec<_>>().join(" "));
    // Whole phrases ("waiting for me", not "waiting for mechanic"); the
    // job words are stems, so "reminder" and "drafting" still count.
    let has = |ws: &[&str]| ws.iter().any(|w| s.contains(&format!(" {w} ")));
    if NOT_THIS.iter().any(|w| s.contains(&format!(" {w}"))) {
        return false;
    }
    has(WAITING) || ((has(NEED) || has(NOT_DONE)) && has(WHICH))
}

fn automated(m: &Mail) -> bool {
    let f = m.from_full.to_lowercase();
    AUTOMATED.iter().any(|w| f.contains(w))
        || m.labels.iter().any(|l| matches!(l.as_str(), "SENT" | "CATEGORY_PROMOTIONS" | "CATEGORY_SOCIAL" | "CATEGORY_UPDATES" | "CATEGORY_FORUMS"))
}

/// The newest email from a person in each thread you haven't written in
/// since, newest first, and how many couldn't be checked (their account's
/// sent mail wasn't read, or it's older than the sent mail that was read).
pub fn owed<'a>(inbox: &'a [Mail], sent: &[Mail], sent_checked: &[String], sent_more: &[String]) -> (Vec<&'a Mail>, usize) {
    // An account whose sent search was cut short (more sent mail than was
    // read): only what's newer than its oldest sent email read can be judged.
    // With no dated sent email read, nothing can be judged (the floor stays at the top).
    let mut floor: HashMap<&str, i64> = sent_more.iter().map(|a| (a.as_str(), i64::MAX)).collect();
    for s in sent {
        if let (Some(f), Some(at)) = (floor.get_mut(s.account.as_str()), s.at) {
            *f = (*f).min(at);
        }
    }
    let mut seen: HashSet<(&str, &str)> = HashSet::new();
    let mut out = Vec::new();
    let mut unsure = 0;
    let mut by_time: Vec<&Mail> = inbox.iter().collect();
    by_time.sort_by(|a, b| b.at.cmp(&a.at));
    for m in by_time {
        if automated(m) || !seen.insert((m.account.as_str(), m.thread_id.as_str())) {
            continue;
        }
        let at = m.at.unwrap_or(0);
        if m.thread_id.is_empty() || m.at.is_none() || !sent_checked.contains(&m.account) || floor.get(m.account.as_str()).is_some_and(|f| at < *f) {
            unsure += 1;
            continue;
        }
        // Answered only by a dated reply in the same thread at or after theirs;
        // an undated one there can't say either way.
        let mine: Vec<&Mail> = sent.iter().filter(|s| s.account == m.account && s.thread_id == m.thread_id).collect();
        if mine.iter().any(|s| s.at.is_some_and(|t| t >= at)) {
            continue;
        }
        if mine.iter().any(|s| s.at.is_none()) {
            unsure += 1;
            continue;
        }
        out.push(m);
    }
    (out, unsure)
}

/// What to say (pure, so it's tested).
pub fn say(inbox: &Found, sent: &Found) -> String {
    let checked: Vec<String> = inbox.checked.iter().filter(|a| sent.checked.contains(a)).cloned().collect();
    let mut notes: Vec<String> = Vec::new();
    let mut failed: Vec<&(String, String)> = inbox.failed.iter().collect();
    // Same label and reason only: two Gmail links that failed for different
    // reasons both say "a Gmail account", and each reason is still said.
    for f in &sent.failed {
        if !failed.iter().any(|g| g.0 == f.0 && g.1 == f.1) {
            failed.push(f);
        }
    }
    for (acc, why) in &failed {
        notes.push(format!("⚠️ Couldn't check {acc}: {why}"));
    }
    let sign_in = inbox.needs_sign_in.max(sent.needs_sign_in);
    if sign_in > 0 {
        notes.push(format!("⚠️ {sign_in} Gmail link{} need signing in again (Apps → Gmail).", if sign_in == 1 { "" } else { "s" }));
    }
    let tail = if notes.is_empty() { String::new() } else { format!("\n{}", notes.join("\n")) };
    if checked.is_empty() {
        return format!("I couldn't check your email just now, so I can't say who's waiting on you.{tail}");
    }
    let scope = if checked.len() == 1 { checked[0].clone() } else { format!("{} Gmail accounts", checked.len()) };
    let mails: Vec<Mail> = inbox.mails.iter().filter(|m| checked.contains(&m.account)).cloned().collect();
    let (list, unsure) = owed(&mails, &sent.mails, &checked, &sent.more_in);
    let people = mails.iter().filter(|m| !automated(m)).count();
    let mut out = if list.is_empty() {
        // Some couldn't be checked, or there was more inbox mail than was
        // read: only what was read is spoken for, even when none of it was
        // from a person.
        if (unsure > 0 || inbox.more) && people == 0 {
            format!("I found no emails from people among the ones I could check, so I can't say for sure nobody's waiting on you (checked {scope} at {}).", inbox.at)
        } else if unsure > 0 || inbox.more {
            format!("I found nobody waiting on a reply among the emails I could check (checked {scope} at {}).", inbox.at)
        } else if people == 0 {
            format!("No emails from people in your inbox in the last two weeks, so nobody's waiting on you (checked {scope} at {}).", inbox.at)
        } else {
            format!("Nobody's waiting on a reply: you've answered every email from a person in your inbox from the last two weeks (checked {scope} at {}).", inbox.at)
        }
    } else {
        let many = checked.len() > 1;
        let mut s = format!(
            "{} from the last two weeks may be waiting on a reply from you (checked {scope} at {}):",
            if list.len() == 1 { "This email".to_string() } else { format!("These {} emails", list.len()) },
            inbox.at
        );
        for m in list.iter().take(SHOWN) {
            s.push_str(&format!("\n• {}", mail::line(m, many)));
        }
        if list.len() > SHOWN {
            s.push_str(&format!("\n…and {} more.", list.len() - SHOWN));
        }
        s.push_str("\nI can draft an answer to any of them for you to check before it's sent.");
        s
    };
    if unsure > 0 {
        out.push_str(&format!(" ({unsure} older one{} I couldn't check against everything you sent.)", if unsure == 1 { "" } else { "s" }));
    }
    if inbox.more {
        out.push_str(&format!(" (I read the newest {INBOX_MAX} emails from people in each inbox.)"));
    }
    out + &tail
}

/// The answer, or `None` when that isn't the question. "Every morning check
/// who's waiting on me" is a routine to set up, not a question for now.
pub fn answer(said: &str) -> Option<String> {
    if !asked(said) || crate::routines::scheduled(said) {
        return None;
    }
    if !crate::composio::configured() {
        return Some("I can check that once Gmail is linked: open Apps, connect Gmail, then ask me again.".into());
    }
    // Both searches stay inside the asking task (its budget, journal and Stop).
    let (ca, cb) = (crate::execution::current(), crate::execution::current());
    let (inbox, sent) = std::thread::scope(|sc| {
        let a = sc.spawn(move || {
            let _scope = crate::execution::attach(ca);
            mail::search(INBOX_Q, INBOX_MAX, None)
        });
        let b = sc.spawn(move || {
            let _scope = crate::execution::attach(cb);
            mail::search(SENT_Q, SENT_MAX, None)
        });
        (a.join().ok(), b.join().ok())
    });
    Some(match (inbox, sent) {
        (Some(Ok(i)), Some(Ok(s))) => say(&i, &s),
        _ => "I couldn't reach your email just now, so I can't say who's waiting on you.".into(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn m(account: &str, thread: &str, from: &str, subject: &str, at: i64, labels: &[&str]) -> Mail {
        Mail {
            account: account.into(),
            id: format!("{thread}-{at}"),
            thread_id: thread.into(),
            from: mail::display_name(from),
            from_full: from.into(),
            subject: subject.into(),
            at: Some(at),
            labels: labels.iter().map(|l| l.to_string()).collect(),
            snippet: String::new(),
            unread: false,
            attachments: 0,
        }
    }
    fn found(account: &str, mails: Vec<Mail>, more: bool) -> Found {
        let more_in = if more { vec![account.into()] } else { vec![] };
        Found { mails, checked: vec![account.into()], more, more_in, at: "9:00 AM".into(), ..Default::default() }
    }

    #[test]
    fn the_question_is_told_apart_from_other_reply_talk() {
        for s in [
            "what emails do I need to reply to?", "who's waiting on me", "who is waiting for my reply?", "did I forget to reply to anyone?",
            "which emails haven't I replied to", "Do I need to respond to anything?", "anyone waiting on a reply from me?", "emails I haven’t answered",
            "hey izuki who do i owe a reply", "who's waiting for me",
        ] {
            assert!(asked(s), "{s}");
        }
        for s in [
            "who hasn't replied to me?", "any replies yet?", "remind me to reply to Sam tomorrow", "I need to reply to Sam, draft it", "who am i waiting on",
            "reply to sam", "write back to the landlord", "has anyone replied to my email", "what's the weather", "who hasn't replied",
            "I'm waiting for mechanic to call, which emails came", "set a reminder: what emails should I answer?",
        ] {
            assert!(!asked(s), "{s}");
        }
    }

    #[test]
    fn an_email_you_answered_after_it_came_is_not_waiting() {
        let a = "me@x.com";
        let inbox = vec![
            m(a, "t1", "Sam Lee <sam@x.com>", "Invoice", 100, &["INBOX"]),
            m(a, "t2", "Ana <ana@x.com>", "Lunch?", 200, &["INBOX"]),
            m(a, "t3", "Shop <no-reply@shop.com>", "Your order", 300, &["INBOX"]),
            m(a, "t4", "Deals <deals@shop.com>", "Sale", 310, &["INBOX", "CATEGORY_PROMOTIONS"]),
            m(a, "t5", "Kim <kim@x.com>", "Draft notes", 50, &["INBOX"]),
        ];
        // Answered Ana; wrote in Kim's thread before Kim's email (still waiting); nothing to Sam.
        let sent = vec![m(a, "t2", "me", "Re: Lunch?", 250, &["SENT"]), m(a, "t5", "me", "notes", 40, &["SENT"])];
        let (list, unsure) = owed(&inbox, &sent, &[a.into()], &[]);
        let subjects: Vec<&str> = list.iter().map(|m| m.subject.as_str()).collect();
        assert_eq!(subjects, ["Invoice", "Draft notes"], "machines and promotions left out, answered thread dropped");
        assert_eq!(unsure, 0);
        // Your answer in another account's thread with the same id isn't an answer.
        let other = vec![m("other@x.com", "t1", "me", "Re", 150, &["SENT"])];
        assert_eq!(owed(&inbox, &other, &[a.into(), "other@x.com".into()], &[]).0.len(), 3);
    }

    #[test]
    fn what_couldnt_be_checked_is_never_called_waiting() {
        let a = "me@x.com";
        let inbox = vec![m(a, "t1", "Sam <sam@x.com>", "Old", 100, &["INBOX"]), m(a, "t2", "Ana <ana@x.com>", "New", 900, &["INBOX"])];
        // More sent mail than was read, the oldest read at 500: Sam's email (100) can't be judged.
        let sent = vec![m(a, "t9", "me", "x", 500, &["SENT"])];
        let (list, unsure) = owed(&inbox, &sent, &[a.into()], &[a.into()]);
        assert_eq!(list.iter().map(|m| m.subject.as_str()).collect::<Vec<_>>(), ["New"]);
        assert_eq!(unsure, 1);
        // Another account cut short doesn't limit this one, whose sent mail was read in full.
        let b = "b@x.com";
        let both = [a.to_string(), b.to_string()];
        let sent_b = vec![m(a, "t9", "me", "x", 500, &["SENT"]), m(b, "u9", "me", "y", 800, &["SENT"])];
        let (list, unsure) = owed(&inbox, &sent_b, &both, &[b.into()]);
        assert_eq!(list.len(), 2, "a@'s sent mail was complete, so Sam's old email is judged");
        assert_eq!(unsure, 0);
        // The sent search failed for that account: nothing in it is judged.
        let (none, unsure) = owed(&inbox, &[], &[], &[]);
        assert!(none.is_empty());
        assert_eq!(unsure, 2);
    }

    #[test]
    fn the_answer_names_who_and_what_was_checked() {
        let a = "me@x.com";
        let inbox = found(a, vec![m(a, "t1", "Sam Lee <sam@x.com>", "Invoice", 100, &["INBOX"])], false);
        let sent = found(a, vec![], false);
        let s = say(&inbox, &sent);
        assert!(s.starts_with("This email from the last two weeks may be waiting on a reply from you (checked me@x.com at 9:00 AM):"), "{s}");
        assert!(s.contains("Sam Lee — “Invoice”"), "{s}");
        assert!(s.contains("check before it's sent"), "{s}");
        let none = say(&inbox, &found(a, vec![m(a, "t1", "me", "Re", 200, &["SENT"])], false));
        assert!(none.starts_with("Nobody's waiting on a reply"), "{none}");
        // Nothing found but some couldn't be checked: never "you've answered every email".
        let cut = found(a, vec![m(a, "t2", "me", "x", 900, &["SENT"])], true);
        let partial = say(&inbox, &cut);
        assert!(partial.starts_with("I found nobody waiting on a reply among the emails I could check"), "{partial}");
        assert!(!partial.contains("answered every"), "{partial}");
        let empty = say(&found(a, vec![], false), &sent);
        assert!(empty.starts_with("No emails from people"), "{empty}");
        // The sent mail couldn't be read: no claim at all.
        let mut broken = found(a, vec![], false);
        broken.checked.clear();
        broken.failed.push((a.into(), "timed out".into()));
        let s = say(&inbox, &broken);
        assert!(s.starts_with("I couldn't check your email just now"), "{s}");
        assert!(s.contains("Couldn't check me@x.com: timed out"), "{s}");
        // Two links that failed for different reasons: both reasons are said, the same one once.
        let mut a1 = found(a, vec![], false);
        a1.failed.push(("a Gmail account".into(), "expired".into()));
        let mut b1 = found(a, vec![], false);
        b1.failed.push(("a Gmail account".into(), "expired".into()));
        b1.failed.push(("a Gmail account".into(), "no permission".into()));
        let s = say(&a1, &b1);
        assert_eq!(s.matches("Couldn't check a Gmail account: expired").count(), 1, "{s}");
        assert!(s.contains("Couldn't check a Gmail account: no permission"), "{s}");
    }

    #[test]
    fn a_routine_to_set_up_is_not_answered_now() {
        // Every chat path (PC, phone, Discord) asks owed::answer before the routines lane.
        // The phone's owedSchedule (apps.js) mirrors these.
        for s in [
            "every morning check who's waiting on me", "every weekday at 8am tell me who I need to reply to", "every hour check who's waiting on me",
            "hourly check who's waiting on me", "on weekdays at 8 check who's waiting on me", "every friday tell me who I need to reply to",
            "every  hour check who's waiting on me", "every mondays at 9 tell me who I need to reply to", "on weekdays at 8 a.m. check who's waiting on me",
        ] {
            assert!(asked(s) && crate::routines::scheduled(s), "{s}");
            assert_eq!(answer(s), None, "{s}");
        }
        // Asked for now: no schedule, or a question.
        for s in ["who's waiting on me", "who's waiting on me on weekdays", "on weekdays at noon check who's waiting on me"] {
            assert!(asked(s) && !crate::routines::scheduled(s), "{s}");
        }
    }

    #[test]
    fn missing_dates_and_a_cut_inbox_are_never_called_complete() {
        let a = "me@x.com";
        let inbox = vec![m(a, "t1", "Sam <sam@x.com>", "Old", 100, &["INBOX"])];
        // The sent search was cut short and nothing read had a date: nothing can be judged.
        let mut undated = m(a, "t9", "me", "x", 0, &["SENT"]);
        undated.at = None;
        let (list, unsure) = owed(&inbox, &[undated.clone()], &[a.into()], &[a.into()]);
        assert!(list.is_empty());
        assert_eq!(unsure, 1);
        // Cut short with no sent rows at all: the same.
        assert_eq!(owed(&inbox, &[], &[a.into()], &[a.into()]), (vec![], 1));
        // An undated reply in the same thread doesn't prove it was answered.
        let mut reply = m(a, "t1", "me", "Re", 0, &["SENT"]);
        reply.at = None;
        assert_eq!(owed(&inbox, &[reply], &[a.into()], &[]), (vec![], 1));
        // More inbox mail than was read: no "you've answered every email".
        let s = say(&found(a, inbox.clone(), true), &found(a, vec![m(a, "t1", "me", "Re", 200, &["SENT"])], false));
        assert!(s.starts_with("I found nobody waiting on a reply among the emails I could check"), "{s}");
        assert!(s.contains("I read the newest 15"), "{s}");
        // A cut inbox with nothing but automated mail in it: never "nobody's waiting".
        let robots = vec![m(a, "t3", "Shop <no-reply@shop.com>", "Your order", 300, &["INBOX"])];
        for part in [vec![], robots] {
            let s = say(&found(a, part, true), &found(a, vec![], false));
            assert!(s.starts_with("I found no emails from people among the ones I could check"), "{s}");
            assert!(!s.contains("so nobody's waiting on you"), "{s}");
        }
    }
}
