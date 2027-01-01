import { useMemo, useState } from "react";
import "./App.css";

const moods = [
  ["生气", "先让这团火待一会儿。", "#fa9583", "#ffe2d8", "#a33321"],
  ["难过", "不必急着开心起来。", "#d4b4dc", "#f4e6f5", "#79528a"],
  ["疲惫", "今天已经做了很多了。", "#dcbea3", "#f5e8da", "#865738"],
  ["平静", "这一刻，刚刚好。", "#bfce89", "#eff0d4", "#536622"],
  ["开心", "把这份好心情装进口袋。", "#ffca67", "#ffefc9", "#95500d"],
  ["雀跃", "好想把这件事说给你听。", "#ff9ca8", "#ffe4e4", "#ae3650"],
];
const tags = [
  "工作",
  "学习",
  "家人",
  "朋友",
  "感情",
  "睡眠",
  "运动",
  "美食",
  "天气",
  "独处",
  "身体",
  "其他",
];
type Entry = {
  id: number;
  date: string;
  mood: number;
  note: string;
  tags: string[];
};
const today = () => new Date().toISOString().slice(0, 10);
const label = (d: string) =>
  new Date(d + "T12:00:00").toLocaleDateString("zh-CN", {
    month: "long",
    day: "numeric",
  });
function Fur({ mood, className = "" }: { mood: number; className?: string }) {
  return (
    <i
      className={"fur " + className}
      style={
        {
          "--x": (mood % 3) * 50 + "%",
          "--y": mood < 3 ? "0%" : "100%",
        } as React.CSSProperties
      }
    />
  );
}
export default function App() {
  const [mood, setMood] = useState(4),
    [page, setPage] = useState<"home" | "diary" | "report">("home");
  const [entries, setEntries] = useState<Entry[]>([]),
    [day, setDay] = useState(today()),
    [month, setMonth] = useState(today().slice(0, 7));
  const [range, setRange] = useState(7),
    [editor, setEditor] = useState(false),
    [settings, setSettings] = useState(false);
  const [editing, setEditing] = useState<number | null>(null),
    [note, setNote] = useState(""),
    [chosen, setChosen] = useState<string[]>([]),
    [quiet, setQuiet] = useState(false);
  const [toast, setToast] = useState("");
  const open = (e?: Entry) => {
    setEditing(e?.id ?? null);
    setMood(e?.mood ?? mood);
    setNote(e?.note ?? "");
    setChosen(e?.tags ?? []);
    setEditor(true);
  };
  const save = () => {
    const e = {
      id: editing ?? Date.now(),
      date: day,
      mood,
      note: note.trim(),
      tags: chosen,
    };
    setEntries((old) =>
      editing ? old.map((x) => (x.id === editing ? e : x)) : [e, ...old],
    );
    setEditor(false);
    setPage("diary");
    setToast("已保存这份心情");
    setTimeout(() => setToast(""), 1600);
  };
  const cells = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    return [
      ...Array((new Date(y, m - 1, 1).getDay() + 6) % 7).fill(0),
      ...Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => i + 1),
    ];
  }, [month]);
  const inMonth = entries.filter((e) => e.date.startsWith(month)),
    logs = entries.filter((e) => e.date === day);
  const recent = entries.filter((e) => {
    const n =
      (new Date(today() + "T12:00:00").getTime() -
        new Date(e.date + "T12:00:00").getTime()) /
      86400000;
    return n >= 0 && n < range;
  });
  const exportJson = () => {
    const a = document.createElement("a"),
      u = URL.createObjectURL(
        new Blob([JSON.stringify({ version: 1, entries }, null, 2)], {
          type: "application/json",
        }),
      );
    a.href = u;
    a.download = "Mofu-" + today() + ".json";
    a.click();
    URL.revokeObjectURL(u);
  };
  return (
    <main
      className={quiet ? "app quiet" : "app"}
      style={
        {
          "--tone": moods[mood][2],
          "--pale": moods[mood][3],
          "--accent": moods[mood][4],
        } as React.CSSProperties
      }
    >
      <div className="ambient" />
      <header>
        <button className="brand" onClick={() => setPage("home")}>
          Mofu.
        </button>
        <button className="round" onClick={() => setSettings(true)}>
          ☷
        </button>
      </header>
      {page === "home" && (
        <section className="home">
          <div>
            <p className="eyebrow">{label(today())} · 给心情一个柔软的角落</p>
            <h1>此刻，心情怎么样？</h1>
          </div>
          <button className="pet-stage" onClick={() => setMood((mood + 1) % 6)}>
            <span className="shadow" />
            <Fur mood={mood} className="hero-fur" />
            <span className="bubble">摸摸我，换个心情吧</span>
            <span className="spark">✦</span>
          </button>
          <div className="mood-copy">
            <h2>{moods[mood][0]}</h2>
            <p>{moods[mood][1]}</p>
          </div>
          <div className="mood-picker">
            {moods.map((m, i) => (
              <button
                key={m[0]}
                className={mood === i ? "active" : ""}
                onClick={() => setMood(i)}
              >
                <Fur mood={i} />
                <span>{m[0]}</span>
              </button>
            ))}
          </div>
          <button className="primary write" onClick={() => open()}>
            ✎　记下这一刻
          </button>
        </section>
      )}
      {page === "diary" && (
        <section className="content">
          <div className="section-head">
            <h1>心情日历</h1>
            <button
              className="text-button"
              onClick={() => {
                setDay(today());
                setMonth(today().slice(0, 7));
              }}
            >
              回到今天
            </button>
          </div>
          <div className="card calendar">
            <div className="month-head">
              <button
                className="round"
                onClick={() => {
                  const d = new Date(month + "-01T12:00:00");
                  d.setMonth(d.getMonth() - 1);
                  setMonth(d.toISOString().slice(0, 7));
                }}
              >
                ‹
              </button>
              <b>{month.replace("-", " 年 ")} 月</b>
              <button
                className="round"
                onClick={() => {
                  const d = new Date(month + "-01T12:00:00");
                  d.setMonth(d.getMonth() + 1);
                  setMonth(d.toISOString().slice(0, 7));
                }}
              >
                ›
              </button>
            </div>
            <div className="calendar-grid">
              {["一", "二", "三", "四", "五", "六", "日"].map((x) => (
                <small key={x}>{x}</small>
              ))}
              {cells.map((n, i) => {
                const k = n
                    ? month + "-" + String(n).padStart(2, "0")
                    : "blank" + i,
                  found = inMonth.find((e) => e.date === k);
                return n ? (
                  <button
                    key={k}
                    className={day === k ? "selected" : ""}
                    onClick={() => setDay(k)}
                  >
                    {found ? <Fur mood={found.mood} /> : <span>{n}</span>}
                    <small>{n}</small>
                  </button>
                ) : (
                  <i key={k} />
                );
              })}
            </div>
          </div>
          <div className="section-head logs-head">
            <h2>
              {day === today() ? "今天" : label(day)} · {logs.length} 条
            </h2>
            <button className="text-button" onClick={() => open()}>
              ＋ 记一笔
            </button>
          </div>
          {logs.length ? (
            logs.map((e) => (
              <button className="log card" key={e.id} onClick={() => open(e)}>
                <Fur mood={e.mood} />
                <span>
                  <b>{moods[e.mood][0]}</b>
                  <small>{e.tags.join(" · ")}</small>
                  {e.note && <p>{e.note}</p>}
                </span>
                <small>编辑 ›</small>
              </button>
            ))
          ) : (
            <div className="empty card">
              <Fur mood={3} />
              <p>
                这一天还没有留下记录。
                <br />
                给今天的自己一点温柔吧。
              </p>
            </div>
          )}
        </section>
      )}
      {page === "report" && (
        <section className="content">
          <div className="section-head">
            <h1>心情回顾</h1>
            <div className="segmented">
              <button
                className={range === 7 ? "active" : ""}
                onClick={() => setRange(7)}
              >
                近 7 天
              </button>
              <button
                className={range === 30 ? "active" : ""}
                onClick={() => setRange(30)}
              >
                近 30 天
              </button>
            </div>
          </div>
          <p className="muted report-summary">
            这段时间，你留下了 {recent.length} 条心情记录。
          </p>
          <div className="card report-card">
            <h2>心情分布</h2>
            {moods.map((m, i) => {
              const n = recent.filter((e) => e.mood === i).length;
              return (
                <div className="stat" key={m[0]}>
                  <Fur mood={i} />
                  <b>{m[0]}</b>
                  <div className="bar">
                    <i
                      style={{
                        width:
                          (recent.length ? (n / recent.length) * 100 : 0) + "%",
                        background: m[2],
                      }}
                    />
                  </div>
                  <small>{n} 次</small>
                </div>
              );
            })}
          </div>
          <div className="card report-card">
            <h2>常提到的事</h2>
            <div className="chips">
              {tags.map((t) => {
                const n = recent.filter((e) => e.tags.includes(t)).length;
                return n ? (
                  <button
                    key={t}
                    onClick={() => {
                      const e = recent.find((x) => x.tags.includes(t))!;
                      setDay(e.date);
                      setMonth(e.date.slice(0, 7));
                      setPage("diary");
                    }}
                  >
                    {t} · {n}
                  </button>
                ) : null;
              })}
            </div>
            {!recent.length && (
              <p className="muted">开始记录后，这里会出现你的心情趋势。</p>
            )}
          </div>
        </section>
      )}
      <nav>
        {(
          [
            ["home", "☻", "此刻"],
            ["diary", "▦", "日历"],
            ["report", "▥", "回顾"],
          ] as const
        ).map(([id, ic, t]) => (
          <button
            key={id}
            className={page === id ? "on" : ""}
            onClick={() => setPage(id)}
          >
            <span>{ic}</span>
            {t}
          </button>
        ))}
      </nav>
      {editor && (
        <div className="overlay" onClick={() => setEditor(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <div className="section-head">
              <h2>{editing ? "编辑心情" : "记录心情"}</h2>
              <button className="round" onClick={() => setEditor(false)}>
                ×
              </button>
            </div>
            <div className="mood-picker editor-picker">
              {moods.map((m, i) => (
                <button
                  key={m[0]}
                  className={mood === i ? "active" : ""}
                  onClick={() => setMood(i)}
                >
                  <Fur mood={i} />
                  <span>{m[0]}</span>
                </button>
              ))}
            </div>
            <h3>
              和什么有关？ <small>可多选</small>
            </h3>
            <div className="chips">
              {tags.map((t) => (
                <button
                  key={t}
                  className={chosen.includes(t) ? "chosen" : ""}
                  onClick={() =>
                    setChosen((s) =>
                      s.includes(t) ? s.filter((x) => x !== t) : [...s, t],
                    )
                  }
                >
                  {t}
                </button>
              ))}
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="哪一个瞬间让你有了这种感觉？"
              maxLength={800}
            />
            <button className="primary save" onClick={save}>
              保存记录
            </button>
            {editing && (
              <button
                className="delete"
                onClick={() => {
                  setEntries((es) => es.filter((e) => e.id !== editing));
                  setEditor(false);
                }}
              >
                删除这条记录
              </button>
            )}
          </div>
        </div>
      )}
      {settings && (
        <div className="overlay" onClick={() => setSettings(false)}>
          <div className="sheet settings" onClick={(e) => e.stopPropagation()}>
            <div className="section-head">
              <h2>我的日记</h2>
              <button className="round" onClick={() => setSettings(false)}>
                ×
              </button>
            </div>
            <p className="muted">
              当前共 {entries.length} 条记录。你的心情值得被好好收藏。
            </p>
            <button className="setting-row" onClick={exportJson}>
              导出记录 · JSON <span>↓</span>
            </button>
            <button className="setting-row" onClick={() => setQuiet((v) => !v)}>
              减少动态效果 <span>{quiet ? "✓" : "○"}</span>
            </button>
          </div>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </main>
  );
}
