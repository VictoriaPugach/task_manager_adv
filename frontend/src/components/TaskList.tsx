import React, { useEffect, useMemo, useState } from "react";
import { Task, TaskDetailsResponse, TaskStatus, TaskPriority } from "../types";
import "./TaskList.scss";

const STATUSES: TaskStatus[] = ["Backlog", "In Progress", "Done"];
const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High"];

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error((await res.text().catch(() => "")) || `${res.status}`);
  return res.json() as Promise<T>;
}

const priClass = (p: TaskPriority) =>
  p === "Low" ? "formSelect--pri-low" : p === "Medium" ? "formSelect--pri-med" : "formSelect--pri-high";

const fmt = (iso: string | null | undefined) =>
  !iso
    ? "—"
    : new Date(iso).toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

type Props = {
  tasks: Task[];
  onStatusChange: (id: number, s: TaskStatus) => void;
  onPriorityChange: (id: number, p: TaskPriority) => void;
  onDelete: (id: number) => void;
  apiBaseUrl?: string;
};

export default function TaskList({
  tasks,
  onStatusChange,
  onPriorityChange,
  onDelete,
  apiBaseUrl,
}: Props) {
  const base = useMemo(() => apiBaseUrl ?? "http://localhost:8000", [apiBaseUrl]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [d, setD] = useState<TaskDetailsResponse | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const openTask = tasks.find((t) => t.id === openId);

  useEffect(() => {
    if (openId !== null && !tasks.some((t) => t.id === openId)) setOpenId(null);
  }, [tasks, openId]);

  useEffect(() => {
    if (openId === null) {
      setD(null);
      setErr(null);
      setLoading(false);
      return;
    }
    if (!openTask) return;
    let off = false;
    setD(null);
    setErr(null);
    setLoading(true);
    fetchJson<TaskDetailsResponse>(`${base}/tasks/${openId}/details`)
      .then((x) => {
        if (!off) {
          setD(x);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (!off) {
          setErr(e instanceof Error ? e.message : "Ошибка");
          setLoading(false);
        }
      });
    return () => {
      off = true;
    };
  }, [base, openId, openTask?.id, openTask?.status]);

  return (
    <ul className="taskList">
      {tasks.map((t) => {
        const open = openId === t.id;
        return (
          <li key={t.id} className="taskList__item">
            <div className="taskList__row">
              <button
                type="button"
                className="taskList__toggle"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : t.id)}
              >
                <span className="taskList__titleGroup">
                  <strong className="taskList__title">{t.title}</strong>
                  <span className={`taskList__chevron${open ? " taskList__chevron--open" : ""}`} />
                </span>
              </button>
              <div className="taskList__controls">
                <select
                  className="formSelect"
                  value={t.status}
                  onChange={(e) => onStatusChange(t.id, e.target.value as TaskStatus)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <select
                  className={`formSelect ${priClass(t.priority)}`}
                  value={t.priority}
                  onChange={(e) => onPriorityChange(t.id, e.target.value as TaskPriority)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="taskList__delete"
                  title="Удалить"
                  aria-label="Удалить"
                  onClick={() =>
                    window.confirm(`Удалить «${t.title}»?`) && onDelete(t.id)
                  }
                >
                  ×
                </button>
              </div>
            </div>
            {open && (
              <div className="taskList__panel">
                {loading ? (
                  <p className="taskList__muted">Загрузка…</p>
                ) : err ? (
                  <p className="taskList__muted taskList__muted--err">{err}</p>
                ) : d ? (
                  <>
                    <p className="taskList__muted">
                      Создана: {fmt(d.created_at)} · {d.created_by_name}
                    </p>
                    {d.status_changes.length ? (
                      <ul className="taskList__hist">
                        {d.status_changes.map((r, i) => (
                          <li key={i} className="taskList__muted">
                            {fmt(r.changed_at)} · {r.changed_by_name}: {r.old_value ?? "—"} →{" "}
                            {r.new_value}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="taskList__muted">Изменений статуса нет</p>
                    )}
                  </>
                ) : null}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
