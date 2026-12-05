import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AvatarPicker } from "../components/AvatarPicker";
import { levels } from "../data/content";
import { paths } from "../paths";
import { useSession } from "../state/session";
import type { LevelCode } from "../types";

export function StartPage() {
  const navigate = useNavigate();
  const { userName, userAge, level, isOnboarded, saveProfile, avatarUrl, setAvatar } = useSession();
  const [name, setName] = useState(isOnboarded ? userName : "");
  const [age, setAge] = useState(isOnboarded && userAge > 0 ? String(userAge) : "");
  const [pickedLevel, setPickedLevel] = useState<LevelCode>(level);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsedAge = Number(age);
    if (!name.trim() || parsedAge < 10 || parsedAge > 100) return;
    saveProfile(name, parsedAge, pickedLevel);
    navigate(paths.home);
  }

  return (
    <div className="stage-focus-container">
      <span className="editorial-label">START FROM ZERO</span>
      <h1 className="screen-headline">토론을 시작하기 전에</h1>
      <p style={{ fontSize: "14px", color: "var(--ink-muted)", lineHeight: 1.6, marginBottom: "18px" }}>
        이름, 나이, 영어 토론 수준을 입력하면 그 설정으로 처음부터 배틀이 열립니다.
      </p>
      <form
        onSubmit={handleSubmit}
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-ink)",
          borderRadius: "var(--radius)",
          padding: "22px",
          boxShadow: "var(--shadow-hard)",
        }}
      >
        <label className="field-label" htmlFor="debater-name">
          이름
        </label>
        <input
          id="debater-name"
          className="field-input"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="예: 홍길동"
          autoComplete="name"
          required
        />

        <label className="field-label" htmlFor="debater-age">
          나이
        </label>
        <input
          id="debater-age"
          className="field-input"
          type="number"
          min={10}
          max={100}
          value={age}
          onChange={(event) => setAge(event.target.value)}
          placeholder="예: 22"
          required
        />

        <p className="field-label">프로필 사진</p>
        <AvatarPicker name={name || "나"} src={avatarUrl} onChange={setAvatar} size={72} />

        <p className="field-label">수준 단계</p>
        <div className="level-pills">
          {levels.map((item) => (
            <button
              key={item.code}
              type="button"
              className={`level-pill ${pickedLevel === item.code ? "active" : ""}`}
              onClick={() => setPickedLevel(item.code)}
            >
              {item.label} ({item.code})
              <span style={{ display: "block", marginTop: "4px", fontSize: "11px", fontWeight: 600 }}>
                {item.desc}
              </span>
            </button>
          ))}
        </div>

        <button type="submit" className="btn-battle-hero" style={{ marginTop: "8px" }}>
          이 정보로 시작하기
        </button>
      </form>
    </div>
  );
}
