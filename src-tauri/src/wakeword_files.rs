//! Move installed wake models out of the active list without deleting their bytes.
use std::{fs, path::{Component, Path}, sync::Mutex};

static CHANGE: Mutex<()> = Mutex::new(());

fn model_basename(name: &str) -> bool {
    let mut parts = Path::new(name).components();
    let plain = matches!((parts.next(), parts.next()), (Some(Component::Normal(part)), None) if part == name);
    let lower = name.to_ascii_lowercase();
    plain && !name.contains(['/', '\\', ':']) && lower.ends_with(".onnx")
        && !["melspectrogram", "embedding_model", "silero_vad"].iter().any(|part| lower.starts_with(part))
}

pub fn move_custom(root: &Path, name: &str, restore: bool) -> Result<(), String> {
    let _guard = CHANGE.lock().map_err(|_| "Could not change the wake-word list.")?;
    if !model_basename(name) { return Err("Invalid wake-word model.".into()); }
    let saved = root.join("Removed");
    if !restore { fs::create_dir_all(&saved).map_err(|e| e.to_string())?; }
    let archive = fs::symlink_metadata(&saved).map_err(|e| e.to_string())?;
    if !archive.file_type().is_dir() { return Err("The removed models folder is not available.".into()); }
    let (original, archived) = (root.join(name), saved.join(name));
    let (from, to) = if restore { (archived, original) } else { (original, archived) };
    let source = fs::symlink_metadata(&from).map_err(|_| "That model is no longer there.")?;
    if !source.file_type().is_file() { return Err("Only a wake-word model file can be moved.".into()); }
    match fs::symlink_metadata(&to) {
        Ok(_) => return Err("A model with that filename is already there. Nothing was overwritten.".into()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {},
        Err(error) => return Err(error.to_string()),
    }
    fs::rename(from, to).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn removes_and_restores_without_overwriting() {
        let temp = std::env::temp_dir().join(format!("izuki-wakewords-test-{}", std::process::id()));
        fs::create_dir(&temp).unwrap();
        let original = temp.join("Hey Nova.onnx");
        fs::write(&original, b"test fixture").unwrap();
        assert!(move_custom(&temp, "../Hey Nova.onnx", false).is_err());
        assert!(move_custom(&temp, "embedding_model.onnx", false).is_err());
        move_custom(&temp, "Hey Nova.onnx", false).unwrap();
        assert!(!original.exists());
        assert_eq!(fs::read(temp.join("Removed/Hey Nova.onnx")).unwrap(), b"test fixture");
        fs::write(&original, b"other file").unwrap();
        assert!(move_custom(&temp, "Hey Nova.onnx", true).is_err());
        assert_eq!(fs::read(&original).unwrap(), b"other file");
        fs::remove_file(&original).unwrap();
        move_custom(&temp, "Hey Nova.onnx", true).unwrap();
        assert_eq!(fs::read(&original).unwrap(), b"test fixture");
        fs::remove_file(&original).unwrap();
        fs::remove_dir(temp.join("Removed")).unwrap();
        fs::remove_dir(temp).unwrap();
    }
}
