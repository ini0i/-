import { useState } from "react";
import { ProfileAvatar } from "./ProfileAvatar";

async function readAvatarFile(file: File) {
  const bitmap = await createImageBitmap(file);
  const max = 256;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("사진을 읽지 못했습니다.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function AvatarPicker({
  name,
  src,
  onChange,
  size = 64,
}: {
  name: string;
  src: string;
  onChange: (dataUrl: string) => void;
  size?: number;
}) {
  const [error, setError] = useState("");

  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      setError("");
      onChange(await readAvatarFile(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "사진을 저장하지 못했습니다.");
    }
  }

  return (
    <div className="avatar-picker">
      <label className="avatar-picker-face">
        <ProfileAvatar name={name} src={src} size={size} />
        사진 바꾸기
        <input
          className="avatar-file-input"
          type="file"
          accept="image/*"
          onChange={(event) => {
            void choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      {src ? (
        <button type="button" className="avatar-clear" onClick={() => onChange("")}>
          사진 지우기
        </button>
      ) : null}
      {error ? <p className="avatar-error">{error}</p> : null}
    </div>
  );
}
