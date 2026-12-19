"use client";

import { useMemo, useState } from "react";
import { ArrowDownWideNarrow } from "lucide-react";
import { StatusPill } from "@/components/ui";
import type { DeviceResult } from "@/lib/types";
import { cn, optionalNumber } from "@/lib/utils";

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
    <div className="panel glass-card glass">
      <div className="panel-head">
        <div>
          <h2>Оценка совместимости</h2>
          <p className="muted">
            Ориентировочные значения по профилям сообщества. Реальные замеры
            WinScaler — в блоке отчётов.
          </p>
        </div>
        <ArrowDownWideNarrow size={19} color="#1BA1E4" />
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
        <table className="device-table compat-table-wide">
          <thead>
            <tr>
              <th>Устройство</th>
              <th>Winlator</th>
              <th>Конфигурация</th>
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
                  <span className="dim">{row.cpu}</span>
                  <br />
                  <span className="dim">{row.gpu}</span>
                </td>
                <td>
                  <span className="device-name">{row.winlatorVersion}</span>
                  <br />
                  <span className="dim">{row.wine}</span>
                  <br />
                  <span className="dim">{row.box64}</span>
                </td>
                <td>
                  <span className="dim">{row.driver}</span>
                  <br />
                  <span className="dim">{row.dxvk} · {row.vkd3d}</span>
                  <br />
                  <span className="dim">{row.containerResolution}</span>
                </td>
                <td className="fps-cell">{row.avgFps}</td>
                <td>{row.low1}</td>
                <td>{row.maxFps}</td>
                <td style={{ color: row.temp >= 80 ? "#ff6b6b" : undefined }}>
                  {optionalNumber(row.temp, "°")}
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
