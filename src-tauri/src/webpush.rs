//! Real notifications on the phone, even with the Izuki page closed: the
//! standard Web Push (RFC 8030 delivery, RFC 8291 encryption, RFC 8292
//! VAPID) — what Chrome, Edge, Firefox and an iPhone's home-screen app use.
//!
//! - This PC has its own signing key, made once and kept in
//!   `%APPDATA%\Izuki\vapid.key` (never in settings, never sent anywhere).
//! - A paired phone that switched notifications on gives its subscription
//!   (the push service's address for it, plus its encryption keys);
//!   they're kept in `%APPDATA%\Izuki\push.json`.
//! - A message is encrypted for that phone only — the push service (Google,
//!   Mozilla, Apple) carries it but can't read it.
//! - A subscription the push service says is gone (404/410) is dropped.
//!
//! Uses `ring` (already in the build for HTTPS), nothing new.

use std::path::PathBuf;

use anyhow::{anyhow, Result};
use base64::engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD};
use base64::Engine;
use parking_lot::Mutex;
use ring::rand::SystemRandom;
use ring::signature::{EcdsaKeyPair, KeyPair, ECDSA_P256_SHA256_FIXED_SIGNING};
use serde::{Deserialize, Serialize};
use serde_json::json;

/// One phone's subscription.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Sub {
    /// Which paired phone it is.
    pub device: String,
    pub endpoint: String,
    /// The phone's public key (base64url, 65 bytes uncompressed P-256).
    pub p256dh: String,
    /// The phone's auth secret (base64url, 16 bytes).
    pub auth: String,
    /// Which pairing it belongs to ([`pair_id`] of its pass): a name can be
    /// reused by a new phone, a pass can't. Empty for ones made before this.
    #[serde(default)]
    pub pair: String,
}

/// A pairing's lasting identity, without keeping the pass itself here.
pub fn pair_id(token: &str) -> String {
    let d = ring::digest::digest(&ring::digest::SHA256, token.as_bytes());
    d.as_ref()[..16].iter().map(|b| format!("{b:02x}")).collect()
}

fn dir() -> PathBuf {
    crate::store::data_dir()
}

static LOCK: Mutex<()> = Mutex::new(());

/// This PC's VAPID key (PKCS#8), made the first time it's needed.
fn key() -> Result<EcdsaKeyPair> {
    let _g = LOCK.lock();
    let path = dir().join("vapid.key");
    let rng = SystemRandom::new();
    let pkcs8 = match std::fs::read_to_string(&path).ok().and_then(|s| STANDARD.decode(s.trim()).ok()) {
        Some(bytes) => bytes,
        None => {
            let doc = EcdsaKeyPair::generate_pkcs8(&ECDSA_P256_SHA256_FIXED_SIGNING, &rng).map_err(|_| anyhow!("couldn't make a push key"))?;
            std::fs::create_dir_all(dir())?;
            std::fs::write(&path, STANDARD.encode(doc.as_ref()))?;
            doc.as_ref().to_vec()
        }
    };
    EcdsaKeyPair::from_pkcs8(&ECDSA_P256_SHA256_FIXED_SIGNING, &pkcs8, &rng).map_err(|_| anyhow!("the push key is damaged"))
}

/// The public key a phone subscribes with (base64url).
pub fn public_key() -> Result<String> {
    Ok(URL_SAFE_NO_PAD.encode(key()?.public_key().as_ref()))
}

fn subs_path() -> PathBuf {
    dir().join("push.json")
}

pub fn subs() -> Vec<Sub> {
    std::fs::read_to_string(subs_path()).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default()
}

fn save(list: &[Sub]) -> std::io::Result<()> {
    let path = subs_path();
    let tmp = path.with_extension("json.tmp");
    std::fs::write(&tmp, serde_json::to_string_pretty(list).unwrap_or_default())?;
    std::fs::rename(&tmp, &path)
}

/// A phone switched notifications on (one subscription per phone).
pub fn subscribe(device: &str, token: &str, sub: &serde_json::Value) -> Result<()> {
    let endpoint = sub["endpoint"].as_str().ok_or_else(|| anyhow!("no push address"))?.to_string();
    if !endpoint.starts_with("https://") {
        return Err(anyhow!("that isn't a push service address"));
    }
    let p256dh = sub["keys"]["p256dh"].as_str().ok_or_else(|| anyhow!("no phone key"))?.to_string();
    let auth = sub["keys"]["auth"].as_str().ok_or_else(|| anyhow!("no phone secret"))?.to_string();
    if URL_SAFE_NO_PAD.decode(p256dh.trim_end_matches('=')).map(|k| k.len()).unwrap_or(0) != 65
        || URL_SAFE_NO_PAD.decode(auth.trim_end_matches('=')).map(|k| k.len()).unwrap_or(0) != 16
    {
        return Err(anyhow!("the phone's push keys don't look right"));
    }
    let _g = LOCK.lock();
    let mut list = subs();
    list.retain(|s| s.device != device && s.endpoint != endpoint);
    list.push(Sub { device: device.to_string(), endpoint, p256dh, auth, pair: pair_id(token) });
    save(&list).map_err(|e| anyhow!("couldn't save the phone's notifications ({e})"))
}

/// A phone switched them off (or was removed).
pub fn unsubscribe(device: &str) -> std::io::Result<()> {
    let _g = LOCK.lock();
    let mut list = subs();
    if !list.iter().any(|s| s.device == device) {
        return Ok(());
    }
    list.retain(|s| s.device != device);
    save(&list)
}

/// Tell the one phone paired with this pass, in the background, if it's
/// still paired and turned notifications on with it. False if nothing went.
pub fn send_to_pairing(token: &str, title: &str, body: &str, tag: &str) -> bool {
    // Checked at sending, not when the job began: a pass forgotten or
    // replaced since gets nothing.
    if crate::remote::device(Some(token)).is_err() {
        return false;
    }
    let list = of_pairing(subs(), token);
    let any = !list.is_empty();
    send_list_as(list, title, body, tag, Some(pair_id(token)));
    any
}

/// The pairings linked right now, as [`pair_id`]s (None: settings can't be read).
fn linked_pairs() -> Option<Vec<String>> {
    let store = crate::state::try_store()?;
    Some(store.settings().linked_devices.iter().map(|d| pair_id(&d.token)).collect())
}

/// Right before a private reply goes to `endpoint`: is that pairing still
/// linked, and is this still its subscription? Unknown is no.
fn private_ok(id: &str, linked: Option<&[String]>, current: &[Sub], endpoint: &str) -> bool {
    linked.is_some_and(|l| l.iter().any(|p| p == id)) && current.iter().any(|s| s.endpoint == endpoint && s.pair == id)
}

/// Is this pairing subscribed?
/// This phone gets notifications at all: through its pairing, or an older
/// subscription made before pairings were recorded (general ones only).
pub fn notifies(device: &str, token: &str) -> bool {
    notifies_in(&subs(), device, token)
}

fn notifies_in(list: &[Sub], device: &str, token: &str) -> bool {
    let id = pair_id(token);
    list.iter().any(|s| if s.pair.is_empty() { s.device == device } else { s.pair == id })
}

fn of_pairing(list: Vec<Sub>, token: &str) -> Vec<Sub> {
    let id = pair_id(token);
    list.into_iter().filter(|s| !s.pair.is_empty() && s.pair == id).collect()
}

fn still_paired(list: Vec<Sub>, paired: &[&str]) -> Vec<Sub> {
    list.into_iter().filter(|s| paired.contains(&s.device.as_str())).collect()
}

/// Tell every subscribed phone, in the background. `tag` replaces an older
/// notification with the same tag instead of piling up.
pub fn send_all(title: &str, body: &str, tag: &str) {
    send_list(subs(), title, body, tag);
}

fn send_list(list: Vec<Sub>, title: &str, body: &str, tag: &str) {
    send_list_as(list, title, body, tag, None)
}

/// `private`: the pairing a private reply belongs to. Each send re-checks it
/// in the worker, just before it goes (a pairing revoked meanwhile gets
/// nothing; one already handed to the push service can't be recalled).
fn send_list_as(list: Vec<Sub>, title: &str, body: &str, tag: &str, private: Option<String>) {
    // Only phones paired right now: a forgotten phone's old subscription is never used.
    let list = match crate::state::try_store() {
        Some(store) => still_paired(list, &store.settings().linked_devices.iter().map(|d| d.name.as_str()).collect::<Vec<_>>()),
        None => list,
    };
    if list.is_empty() {
        return;
    }
    // A late answer's notice opens that answer in full (call.rs /late), for its pairing only.
    // `id` (a hash of the pass, never the pass) tells the phone which of its PCs to ask.
    let open = private.as_ref().filter(|_| tag.starts_with("pc-job-")).map(|id| format!("./#late={tag}.{id}"));
    let payload = json!({ "title": title, "body": body.chars().take(300).collect::<String>(), "tag": tag, "open": open }).to_string();
    std::thread::spawn(move || {
        let mut gone = Vec::new();
        for s in &list {
            if let Some(id) = &private {
                if !private_ok(id, linked_pairs().as_deref(), &subs(), &s.endpoint) {
                    eprintln!("[push] {}'s pairing changed before sending: not sent", s.device);
                    continue;
                }
            }
            match send(s, payload.as_bytes()) {
                Ok(()) => {}
                Err(e) if e.to_string().contains("gone") => gone.push(s.endpoint.clone()),
                Err(e) => eprintln!("[push] couldn't reach {}: {e}", s.device),
            }
        }
        if !gone.is_empty() {
            let _g = LOCK.lock();
            let mut all = subs();
            all.retain(|s| !gone.contains(&s.endpoint));
            if let Err(e) = save(&all) {
                eprintln!("[push] couldn't drop the phones the push service no longer knows: {e}");
            }
            eprintln!("[push] dropped {} phone(s) the push service no longer knows", gone.len());
        }
    });
}

fn send(s: &Sub, payload: &[u8]) -> Result<()> {
    let ua_public = URL_SAFE_NO_PAD.decode(s.p256dh.trim_end_matches('='))?;
    let auth = URL_SAFE_NO_PAD.decode(s.auth.trim_end_matches('='))?;
    let body = encrypt(&ua_public, &auth, payload)?;
    let k = key()?;
    let aud = {
        let rest = s.endpoint.strip_prefix("https://").unwrap_or(&s.endpoint);
        format!("https://{}", rest.split('/').next().unwrap_or(rest))
    };
    let jwt = vapid_jwt(&k, &aud)?;
    let res = reqwest::blocking::Client::builder()
        .timeout(std::time::Duration::from_secs(15))
        .build()?
        .post(&s.endpoint)
        .header("TTL", "3600")
        .header("Urgency", "high")
        .header("Content-Encoding", "aes128gcm")
        .header("Content-Type", "application/octet-stream")
        .header("Authorization", format!("vapid t={jwt}, k={}", URL_SAFE_NO_PAD.encode(k.public_key().as_ref())))
        .body(body)
        .send()?;
    match res.status().as_u16() {
        200..=299 => Ok(()),
        404 | 410 => Err(anyhow!("gone")),
        code => Err(anyhow!("the push service answered {code}")),
    }
}

/// The VAPID token: who's sending (this PC's key) and to which push service.
fn vapid_jwt(k: &EcdsaKeyPair, aud: &str) -> Result<String> {
    let header = URL_SAFE_NO_PAD.encode(br#"{"typ":"JWT","alg":"ES256"}"#);
    let exp = chrono::Utc::now().timestamp() + 12 * 3600;
    let claims = URL_SAFE_NO_PAD.encode(json!({ "aud": aud, "exp": exp, "sub": "https://izukinova.ai/" }).to_string());
    let signing_input = format!("{header}.{claims}");
    let sig = k.sign(&SystemRandom::new(), signing_input.as_bytes()).map_err(|_| anyhow!("couldn't sign"))?;
    Ok(format!("{signing_input}.{}", URL_SAFE_NO_PAD.encode(sig.as_ref())))
}

/// HKDF output length (ring wants a type for it).
struct Len(usize);
impl ring::hkdf::KeyType for Len {
    fn len(&self) -> usize {
        self.0
    }
}

fn hkdf(salt: &[u8], ikm: &[u8], info: &[u8], len: usize) -> Result<Vec<u8>> {
    let prk = ring::hkdf::Salt::new(ring::hkdf::HKDF_SHA256, salt).extract(ikm);
    let info = [info];
    let okm = prk.expand(&info, Len(len)).map_err(|_| anyhow!("hkdf"))?;
    let mut out = vec![0u8; len];
    okm.fill(&mut out).map_err(|_| anyhow!("hkdf"))?;
    Ok(out)
}

/// RFC 8291 (aes128gcm): encrypt `plaintext` for the phone whose public key
/// is `ua_public` and auth secret `auth`. A fresh key and salt every time.
fn encrypt(ua_public: &[u8], auth: &[u8], plaintext: &[u8]) -> Result<Vec<u8>> {
    use ring::agreement::{agree_ephemeral, EphemeralPrivateKey, UnparsedPublicKey, ECDH_P256};
    let rng = SystemRandom::new();
    let as_private = EphemeralPrivateKey::generate(&ECDH_P256, &rng).map_err(|_| anyhow!("key"))?;
    let as_public = as_private.compute_public_key().map_err(|_| anyhow!("key"))?.as_ref().to_vec();
    let ecdh = agree_ephemeral(as_private, &UnparsedPublicKey::new(&ECDH_P256, ua_public), |s| s.to_vec()).map_err(|_| anyhow!("the phone's key didn't work"))?;
    let mut salt = [0u8; 16];
    ring::rand::SecureRandom::fill(&rng, &mut salt).map_err(|_| anyhow!("random"))?;
    seal(&ecdh, ua_public, &as_public, auth, &salt, plaintext)
}

/// The deterministic part of RFC 8291, given the shared secret and salt.
fn seal(ecdh: &[u8], ua_public: &[u8], as_public: &[u8], auth: &[u8], salt: &[u8; 16], plaintext: &[u8]) -> Result<Vec<u8>> {
    use ring::aead::{Aad, LessSafeKey, Nonce, UnboundKey, AES_128_GCM};
    let (cek, nonce) = keys(ecdh, ua_public, as_public, auth, salt)?;
    let key = LessSafeKey::new(UnboundKey::new(&AES_128_GCM, &cek).map_err(|_| anyhow!("cek"))?);
    let mut record = plaintext.to_vec();
    record.push(0x02); // the last (only) record
    key.seal_in_place_append_tag(Nonce::try_assume_unique_for_key(&nonce).map_err(|_| anyhow!("nonce"))?, Aad::empty(), &mut record)
        .map_err(|_| anyhow!("encrypt"))?;
    let mut out = Vec::with_capacity(86 + record.len());
    out.extend_from_slice(salt);
    out.extend_from_slice(&4096u32.to_be_bytes());
    out.push(as_public.len() as u8);
    out.extend_from_slice(as_public);
    out.extend_from_slice(&record);
    Ok(out)
}

fn keys(ecdh: &[u8], ua_public: &[u8], as_public: &[u8], auth: &[u8], salt: &[u8]) -> Result<(Vec<u8>, Vec<u8>)> {
    let mut key_info = b"WebPush: info\0".to_vec();
    key_info.extend_from_slice(ua_public);
    key_info.extend_from_slice(as_public);
    let ikm = hkdf(auth, ecdh, &key_info, 32)?;
    let cek = hkdf(salt, &ikm, b"Content-Encoding: aes128gcm\0", 16)?;
    let nonce = hkdf(salt, &ikm, b"Content-Encoding: nonce\0", 12)?;
    Ok((cek, nonce))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_push_for_one_phone_skips_the_other() {
        let sub = |device: &str, pass: &str, endpoint: &str| Sub { device: device.into(), endpoint: endpoint.into(), p256dh: String::new(), auth: String::new(), pair: pair_id(pass) };
        let got = of_pairing(vec![sub("Ada's phone", "pass-a-0000000000000000", "https://push/a"), sub("Kid's tablet", "pass-b-0000000000000000", "https://push/b")], "pass-a-0000000000000000");
        assert_eq!(got.iter().map(|s| s.endpoint.as_str()).collect::<Vec<_>>(), ["https://push/a"]);
    }

    /// Queued for the old phone, then it was unlinked (or its subscription
    /// dropped) before the worker sent it: nothing goes.
    #[test]
    fn a_private_reply_is_rechecked_just_before_it_is_sent() {
        let id = pair_id("old-iphone-pass-0000000000");
        let sub = Sub { device: "iPhone".into(), endpoint: "https://push/old".into(), p256dh: String::new(), auth: String::new(), pair: id.clone() };
        let linked = vec![id.clone()];
        assert!(private_ok(&id, Some(&linked), &[sub.clone()], "https://push/old"), "still linked and subscribed");
        assert!(!private_ok(&id, Some(&[]), &[sub.clone()], "https://push/old"), "unlinked after queuing");
        assert!(!private_ok(&id, Some(&linked), &[], "https://push/old"), "subscription dropped after queuing");
        assert!(!private_ok(&id, None, &[sub.clone()], "https://push/old"), "settings unreadable: fail closed");
        let other = Sub { pair: pair_id("new-iphone-pass-1111111111"), ..sub };
        assert!(!private_ok(&id, Some(&linked), &[other], "https://push/old"), "that endpoint now belongs to another pairing");
    }

    /// A job asked by the old "iPhone"; mid-job a new phone pairs as "iPhone"
    /// and turns notifications on. The old phone's reply never reaches it.
    #[test]
    fn a_new_phone_with_an_old_name_never_gets_the_old_ones_reply() {
        let (old, new) = ("old-iphone-pass-0000000000", "new-iphone-pass-1111111111");
        let subs = vec![Sub { device: "iPhone".into(), endpoint: "https://push/new".into(), p256dh: String::new(), auth: String::new(), pair: pair_id(new) }];
        assert!(of_pairing(subs.clone(), old).is_empty(), "same name, other pairing");
        assert_eq!(of_pairing(subs, new).len(), 1);
        let legacy = Sub { device: "iPhone".into(), endpoint: "https://push/x".into(), p256dh: String::new(), auth: String::new(), pair: String::new() };
        assert!(of_pairing(vec![legacy], old).is_empty(), "no pairing recorded: never a private reply");
        assert_ne!(pair_id(old), pair_id(new));
        assert_eq!(pair_id(old).len(), 32);
    }

    /// An older subscription (no pairing recorded) still shows as on, so
    /// the phone offers "turn off"; it never gets a private reply.
    #[test]
    fn an_older_subscription_still_shows_as_on() {
        let legacy = Sub { device: "iPhone".into(), endpoint: "https://push/x".into(), p256dh: String::new(), auth: String::new(), pair: String::new() };
        assert!(notifies_in(&[legacy.clone()], "iPhone", "any-pass-000000000000"));
        assert!(!notifies_in(&[legacy.clone()], "Pixel", "any-pass-000000000000"), "another phone's");
        assert!(of_pairing(vec![legacy], "any-pass-000000000000").is_empty(), "general only");
        let paired = Sub { device: "iPhone".into(), endpoint: "https://push/y".into(), p256dh: String::new(), auth: String::new(), pair: pair_id("new-pass-1111111111111") };
        assert!(notifies_in(&[paired.clone()], "iPhone", "new-pass-1111111111111"));
        assert!(!notifies_in(&[paired], "iPhone", "old-pass-0000000000000"), "same name, other pairing");
    }

    #[test]
    fn a_forgotten_phone_gets_no_more_pushes() {
        let sub = |device: &str, endpoint: &str| Sub { device: device.into(), endpoint: endpoint.into(), p256dh: String::new(), auth: String::new(), pair: String::new() };
        let got = still_paired(vec![sub("iPhone", "https://push/old"), sub("Pixel", "https://push/p")], &["Pixel"]);
        assert_eq!(got.iter().map(|s| s.endpoint.as_str()).collect::<Vec<_>>(), ["https://push/p"]);
    }

    /// The phone's side (RFC 8291 §3.4): decrypt what `encrypt` made.
    fn decrypt(ua_private: ring::agreement::EphemeralPrivateKey, ua_public: &[u8], auth: &[u8], body: &[u8]) -> Vec<u8> {
        use ring::aead::{Aad, LessSafeKey, Nonce, UnboundKey, AES_128_GCM};
        use ring::agreement::{agree_ephemeral, UnparsedPublicKey, ECDH_P256};
        let salt = &body[..16];
        assert_eq!(u32::from_be_bytes(body[16..20].try_into().unwrap()), 4096);
        let idlen = body[20] as usize;
        let as_public = &body[21..21 + idlen];
        let ecdh = agree_ephemeral(ua_private, &UnparsedPublicKey::new(&ECDH_P256, as_public), |s| s.to_vec()).unwrap();
        let (cek, nonce) = keys(&ecdh, ua_public, as_public, auth, salt).unwrap();
        let key = LessSafeKey::new(UnboundKey::new(&AES_128_GCM, &cek).unwrap());
        let mut data = body[21 + idlen..].to_vec();
        let plain = key.open_in_place(Nonce::try_assume_unique_for_key(&nonce).unwrap(), Aad::empty(), &mut data).unwrap();
        assert_eq!(*plain.last().unwrap(), 0x02, "last-record delimiter");
        plain[..plain.len() - 1].to_vec()
    }

    #[test]
    fn a_phone_can_read_what_the_pc_sends() {
        use ring::agreement::{EphemeralPrivateKey, ECDH_P256};
        let rng = SystemRandom::new();
        let ua_private = EphemeralPrivateKey::generate(&ECDH_P256, &rng).unwrap();
        let ua_public = ua_private.compute_public_key().unwrap().as_ref().to_vec();
        let auth = [7u8; 16];
        let msg = br#"{"title":"Izuki needs your yes","body":"Gmail draft to Sam"}"#;
        let body = encrypt(&ua_public, &auth, msg).unwrap();
        assert_eq!(decrypt(ua_private, &ua_public, &auth, &body), msg.to_vec());
    }

    #[test]
    fn vapid_token_is_a_signed_es256_jwt() {
        let rng = SystemRandom::new();
        let doc = EcdsaKeyPair::generate_pkcs8(&ECDSA_P256_SHA256_FIXED_SIGNING, &rng).unwrap();
        let k = EcdsaKeyPair::from_pkcs8(&ECDSA_P256_SHA256_FIXED_SIGNING, doc.as_ref(), &rng).unwrap();
        let jwt = vapid_jwt(&k, "https://fcm.googleapis.com").unwrap();
        let parts: Vec<&str> = jwt.split('.').collect();
        assert_eq!(parts.len(), 3);
        let claims: serde_json::Value = serde_json::from_slice(&URL_SAFE_NO_PAD.decode(parts[1]).unwrap()).unwrap();
        assert_eq!(claims["aud"], "https://fcm.googleapis.com");
        // The signature checks out with the public key.
        let sig = URL_SAFE_NO_PAD.decode(parts[2]).unwrap();
        ring::signature::UnparsedPublicKey::new(&ring::signature::ECDSA_P256_SHA256_FIXED, k.public_key().as_ref())
            .verify(format!("{}.{}", parts[0], parts[1]).as_bytes(), &sig)
            .expect("valid signature");
    }

    #[test]
    fn rejects_bad_subscriptions() {
        assert!(subscribe("t", "pass", &json!({ "endpoint": "http://insecure/x", "keys": { "p256dh": "a", "auth": "b" } })).is_err());
        assert!(subscribe("t", "pass", &json!({ "endpoint": "https://push/x", "keys": { "p256dh": "short", "auth": "b" } })).is_err());
    }
}
