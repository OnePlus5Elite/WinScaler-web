"use client";

import { useMemo, useState } from "react";
import { ArrowDownWideNarrow } from "lucide-react";
import { StatusPill } from "@/components/ui";
import type { DeviceResult } from "@/lib/types";
import { cn } from "@/lib/utils";

type SortKey = "avg" | "low1" | "temp" | "name";

const SORTS: Array<{ key: SortKey; label: string }> = [
  { key: "avg", label: "По среднему FPS" },
  { key: "low1", label: "По 1% low" },
  { key: "temp", label: "По температуре" },
  { key: "name", label: "По устройству" },
];

export function GameCompatTable({ results }: { results: DeviceResult[] }) {
  const [sort, setSort] = useState<SortKey>("avg");

  const rows = useMemo(() => {
    return [...results].sort((a, b) => {
      if (sort === "name") return a.device.localeCompare(b.device, "ru");
      if (sort === "temp") return a.temp - b.temp;
      if (sort === "low1") return b.low1 - a.low1;
      return b.avgFps - a.avgFps;
    });
  }, [results, sort]);

  return (
    <div className="panel glass-card">
      <div className="panel-head">
        <div>
          <h2>Совместимость по устройствам</h2>
          <p className="muted">
            Демо-прогноз для витрины. Реальные замеры появляются после отчётов.
          </p>
        </div>
        <ArrowDownWideNarrow size={19} color="#e7b96a" />
      </div>

      <div className="sort-row" style={{ marginBottom: 12 }}>
        {SORTS.map((item) => (
          <button
            type="button"
            key={item.key}
            className={cn(sort === item.key && "active")}
            onClick={() => setSort(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="table-shell">
        <table className="device-table">
          <thead>
            <tr>
              <th>Устройство</th>
              <th>Средний</th>
              <th>1% low</th>
              <th>Макс.</th>
              <th>Темп.</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <span className="device-name">{row.device}</span>
                  <br />
                  <span className="dim">{row.soc}</span>
                </td>
                <td className="fps-cell">{row.avgFps}</td>
                <td>{row.low1}</td>
                <td>{row.maxFps}</td>
                <td style={{ color: row.temp >= 80 ? "#ff6b6b" : undefined }}>
                  {row.temp}°
                </td>
                <td>
                  <StatusPill status={row.status} compact />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
