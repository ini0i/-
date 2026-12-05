import { issues, topics } from "../data/content";

export function CategoryRail({
  active,
  onChange,
  showCounts = false,
}: {
  active: string;
  onChange: (id: string) => void;
  showCounts?: boolean;
}) {
  return (
    <nav className="sidebar-cats" aria-label="분야">
      {topics.map((cat) => {
        const count =
          cat.id === "all"
            ? issues.length
            : issues.filter((issue) => issue.topic === cat.id).length;
        return (
          <button
            key={cat.id}
            type="button"
            className={`sidebar-cat ${active === cat.id ? "active" : ""}`}
            onClick={() => onChange(cat.id)}
            aria-pressed={active === cat.id}
          >
            <span>{cat.label}</span>
            {showCounts ? <small>{count}</small> : null}
          </button>
        );
      })}
    </nav>
  );
}
