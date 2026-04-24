import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import "./DashboardPage.scss";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
const PIE_COLORS = ["#6366f1", "#f59e0b", "#10b981"];
const EMPTY_MESSAGE = "Нет данных для отображения";

interface FastestUser {
  user_name: string;
  avg_seconds: number;
  done_count: number;
}

interface StatusDistribution {
  status: string;
  count: number;
}

interface NonDonePoint {
  time: string;
  count: number;
}

interface QualityScore {
  user_name: string;
  score: number;
  done_count: number;
}

interface Stats {
  fastest_users: FastestUser[];
  status_distribution: StatusDistribution[];
  non_done_over_time: NonDonePoint[];
  quality_scores: QualityScore[];
}

function formatTime(isoString: string): string {
  const d = new Date(isoString);
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Moscow",
  }).formatToParts(d);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("weekday")} ${get("day")}.${get("month")} ${get("hour")}:${get(
    "minute",
  )}`;
}

function formatSeconds(sec: number): string {
  if (sec < 60) return `${sec}s`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ${sec % 60}s`;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${h}h ${m}m`;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/stats`)
      .then((r) => {
        if (!r.ok) throw new Error(`Server error ${r.status}`);
        return r.json() as Promise<Stats>;
      })
      .then(setStats)
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <div className="dashboard__error">Ошибка: {error}</div>;
  if (!stats) return <div className="dashboard__loading">Загрузка…</div>;

  const chartData = stats.non_done_over_time.map((p) => ({
    ...p,
    label: formatTime(p.time),
  }));

  return (
    <div className="dashboard">
      <h1 className="dashboard__title">Статистика</h1>

      <div className="dashboard__row">
        <div className="dashboard__card">
          <h2>Топ-3 по скорости</h2>
          <p className="dashboard__hint">Среднее время в In Progress до Done</p>
          {stats.fastest_users.length === 0 ? (
            <p className="dashboard__empty">{EMPTY_MESSAGE}</p>
          ) : (
            <table className="dashboard__table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Пользователь</th>
                  <th>Среднее время</th>
                  <th>Done задач</th>
                </tr>
              </thead>
              <tbody>
                {stats.fastest_users.map((u, i) => (
                  <tr key={u.user_name}>
                    <td>{i + 1}</td>
                    <td>{u.user_name}</td>
                    <td>{formatSeconds(u.avg_seconds)}</td>
                    <td>{u.done_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="dashboard__card dashboard__card--center">
          <h2>По статусам</h2>
          {stats.status_distribution.length === 0 ? (
            <p className="dashboard__empty">{EMPTY_MESSAGE}</p>
          ) : (
            <PieChart width={280} height={260}>
              <Pie
                data={stats.status_distribution}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
                label={({ name, percent }: { name?: string; percent?: number }) =>
                  `${name ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {stats.status_distribution.map((entry, index) => (
                  <Cell key={entry.status} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          )}
        </div>
      </div>

      <div className="dashboard__card">
        <h2>График изменения количества невыполненных задач</h2>
        <p className="dashboard__hint">
          Время изменения количества невыполненных задач
        </p>
        {chartData.length === 0 ? (
          <p className="dashboard__empty">{EMPTY_MESSAGE}</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                angle={-35}
                textAnchor="end"
                interval={0}
                tick={{ fontSize: 11 }}
              />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ r: 4 }}
                name="Невыполненные"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="dashboard__card">
        <h2>Рейтинг команды по выполнению задач</h2>
        <p className="dashboard__hint">За каждую задачу High = 3 балла · Medium = 2 · Low = 1</p>
        {stats.quality_scores.length === 0 ? (
          <p className="dashboard__empty">{EMPTY_MESSAGE}</p>
        ) : (
          <table className="dashboard__table">
            <thead>
              <tr>
                <th>#</th>
                <th>Пользователь</th>
                <th>Баллы</th>
                <th>Выполнено</th>
              </tr>
            </thead>
            <tbody>
              {stats.quality_scores.map((u, i) => (
                <tr key={u.user_name}>
                  <td>{i + 1}</td>
                  <td>{u.user_name}</td>
                  <td>{u.score}</td>
                  <td>{u.done_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
