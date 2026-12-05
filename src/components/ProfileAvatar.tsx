export function ProfileAvatar({
  name,
  src,
  size = 42,
}: {
  name: string;
  src: string;
  size?: number;
}) {
  const initials = name.trim().slice(0, 2).toUpperCase() || "?";
  return (
    <span
      className="profile-avatar"
      style={{ width: size, height: size, fontSize: Math.max(12, Math.round(size * 0.34)) }}
    >
      {src ? <img src={src} alt="" /> : initials}
    </span>
  );
}
