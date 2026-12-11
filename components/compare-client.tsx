"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Gamepad2, MonitorSmartphone } from "lucide-react";
import { StatusPill, Tag } from "@/components/ui";
import { devices, games, resultsForGame } from "@/lib/data";

export function CompareClient({
  initialGame = "gtav",
  initialDeviceA = "OnePlus 13",
  initialDeviceB = "Pixel 9 Pro",
}: {
  initialGame?: string;
  initialDeviceA?: string;
  initialDeviceB?: string;
}) {
  const [gameSlug, setGameSlug] = useState(initialGame);
  const [deviceA, setDeviceA] = useState(initialDeviceA);
  const [deviceB, setDeviceB] = useState(initialDeviceB);

  const game = games.find((item) => item.slug === gameSlug) ?? games[0];
  const rows = resultsForGame(game.slug);
  const rowA = rows.find((row) => row.device === deviceA) ?? rows[0];
  const rowB = rows.find((row) => row.device === deviceB) ?? rows[1] ?? rows[0];

  const metrics = useMemo(
    () => [
      { label: "Средний FPS", a: rowA.avgFps, b: rowB.avgFps, max: Math.max(rowA.maxFps, rowB.maxFps, 1) },
      { label: "1% low", a: rowA.low1, b: rowB.low1, max: Math.max(rowA.maxFps, rowB.maxFps, 1) },
      { label: "Максимум", a: rowA.maxFps, b: rowB.maxFps, max: Math.max(rowA.maxFps, rowB.maxFps, 1) },
      { label: "Температура", a: rowA.temp, b: rowB.temp, max: 100, suffix: "°" },
    ],
    [rowA, rowB],
  );

  return (
    <>
      <div className="compare-controls glass-card">
        <div className="field">
          <label htmlFor="compare-game">
            <Gamepad2 size={12} /> Игра
          </label>
          <select
            id="compare-game"
            className="select-full"
            value={game.slug}
            onChange={(event) => setGameSlug(event.target.value)}
          >
            {games.map((item) => (
              <option value={item.slug} key={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="compare-a">
            <MonitorSmartphone size={12} /> Устройство A
          </label>
          <select
            id="compare-a"
            className="select-full"
            value={rowA.device}
            onChange={(event) => setDeviceA(event.target.value)}
          >
            {devices.map((item) => (
              <option value={item.name} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="compare-b">
            <MonitorSmartphone size={12} /> Устройство B
          </label>
          <select
            id="compare-b"
            className="select-full"
            value={rowB.device}
            onChange={(event) => setDeviceB(event.target.value)}
          >
            {devices.map((item) => (
              <option value={item.name} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {rowA.device === rowB.device ? (
        <p className="form-error" style={{ marginBottom: 12 }}>
          Выберите два разных устройства для честного сравнения.
        </p>
      ) : null}

      <div className="grid-2">
        <div className="compare-chart glass-card">
          <div className="panel-head">
            <div>
              <h2>{game.title}: FPS</h2>
              <p className="muted">Средний, 1% low и максимум</p>
            </div>
            <Tag tone="gold">{game.score}% совместимость</Tag>
          </div>
          {metrics.slice(0, 3).map((metric) => (
            <div key={metric.label} className="compare-metric">
              <div className="compare-metric-head">
                <span>{metric.label}</span>
                <span>
                  <b style={{ color: "#e7b96a" }}>{metric.a}</b> vs{" "}
                  <b style={{ color: "#5aa7ff" }}>{metric.b}</b>
                </span>
              </div>
              <div className="compare-bars">
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.min(100, (metric.a / metric.max) * 100)}%` }}
                  />
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.min(100, (metric.b / metric.max) * 100)}%`,
                      background: "linear-gradient(90deg, #2f5c86, #5aa7ff)",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          <div className="compare-legend">
            <span>
              <i style={{ background: "#e7b96a" }} /> {rowA.device}
            </span>
            <span>
              <i style={{ background: "#5aa7ff" }} /> {rowB.device}
            </span>
          </div>
        </div>

        <div className="panel glass-card">
          <div className="panel-head">
            <div>
              <h2>Температура</h2>
              <p className="muted">Чем ниже, тем стабильнее кадр</p>
            </div>
            <ArrowLeftRight size={19} color="#e7b96a" />
          </div>
          <div className="temperature-pair">
            <div>
              <span>{rowA.device}</span>
              <b style={{ color: rowA.temp >= 75 ? "#ff6b6b" : "#52d68a" }}>
                {rowA.temp}°
              </b>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${rowA.temp}%`,
                    background:
                      rowA.temp >= 75
                        ? "linear-gradient(90deg, #7b3333, #ff6b6b)"
                        : "linear-gradient(90deg, #2f6b47, #52d68a)",
                  }}
                />
              </div>
            </div>
            <div>
              <span>{rowB.device}</span>
              <b style={{ color: rowB.temp >= 75 ? "#ff6b6b" : "#52d68a" }}>
                {rowB.temp}°
              </b>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: `${rowB.temp}%`,
                    background:
                      rowB.temp >= 75
                        ? "linear-gradient(90deg, #7b3333, #ff6b6b)"
                        : "linear-gradient(90deg, #2f6b47, #52d68a)",
                  }}
                />
              </div>
            </div>
          </div>
          <div className="compare-table">
            <table>
              <tbody>
                <tr>
                  <th>Средний FPS</th>
                  <td>{rowA.avgFps}</td>
                  <td>{rowB.avgFps}</td>
                </tr>
                <tr>
                  <th>1% low</th>
                  <td>{rowA.low1}</td>
                  <td>{rowB.low1}</td>
                </tr>
                <tr>
                  <th>Минимум</th>
                  <td>{rowA.minFps}</td>
                  <td>{rowB.minFps}</td>
                </tr>
                <tr>
                  <th>Рейтинг</th>
                  <td>{rowA.score}</td>
                  <td>{rowB.score}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel glass-card" style={{ marginTop: 16 }}>
        <div className="panel-head">
          <div>
            <h2>Характеристики</h2>
            <p className="muted">Демо-прогноз на основе профиля устройства</p>
          </div>
        </div>
        <div className="table-shell">
          <table className="device-table">
            <thead>
              <tr>
                <th>Параметр</th>
                <th>{rowA.device}</th>
                <th>{rowB.device}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Чипсет</td>
                <td>{rowA.soc}</td>
                <td>{rowB.soc}</td>
              </tr>
              <tr>
                <td>GPU</td>
                <td>{rowA.gpu}</td>
                <td>{rowB.gpu}</td>
              </tr>
              <tr>
                <td>Android</td>
                <td>{rowA.android}</td>
                <td>{rowB.android}</td>
              </tr>
              <tr>
                <td>WinScaler</td>
                <td>{rowA.emulatorVersion}</td>
                <td>{rowB.emulatorVersion}</td>
              </tr>
              <tr>
                <td>Статус</td>
                <td>
                  <StatusPill status={rowA.status} compact />
                </td>
                <td>
                  <StatusPill status={rowB.status} compact />
                </td>
              </tr>
              <tr>
                <td>Примечание</td>
                <td>{rowA.notes}</td>
                <td>{rowB.notes}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
