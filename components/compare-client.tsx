"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowLeftRight, FlaskConical, Gamepad2, MonitorSmartphone } from "lucide-react";
import { StatusPill, Tag } from "@/components/ui";
import { games, testsForGame } from "@/lib/data";
import { cn, optionalNumber, statusFromFps } from "@/lib/utils";

const CONDITION_FIELDS: Array<[string, keyof ReturnType<typeof testsForGame>[number]]> = [
  ["Устройство", "device"],
  ["Чипсет", "soc"],
  ["CPU", "cpu"],
  ["GPU", "gpu"],
  ["RAM", "ram"],
  ["Android", "android"],
  ["WinScaler", "winlatorVersion"],
  ["Wine", "wine"],
  ["Box64 / FEXCore", "box64"],
  ["Драйвер GPU", "driver"],
  ["DXVK", "dxvk"],
  ["VKD3D", "vkd3d"],
  ["Разрешение", "containerResolution"],
];

export function CompareClient({ initialGame = "gtav" }: { initialGame?: string }) {
  const [gameSlug, setGameSlug] = useState(initialGame);
  const [testAId, setTestAId] = useState("");
  const [testBId, setTestBId] = useState("");

  const comparableGames = games.filter((item) => testsForGame(item.slug).length > 0);
  const game = comparableGames.find((item) => item.slug === gameSlug) ?? comparableGames[0];
  const gameTests = testsForGame(game.slug);
  const testA = gameTests.find((test) => test.id === testAId) ?? gameTests[0];
  const testB =
    gameTests.find((test) => test.id === testBId) ??
    gameTests.find((test) => test.id !== testA.id) ??
    testA;

  const metrics = useMemo(
    () => [
      {
        label: "Средний FPS",
        a: testA.fpsAvg,
        b: testB.fpsAvg,
        max: Math.max(testA.fpsMax ?? 0, testB.fpsMax ?? 0, testA.fpsAvg, testB.fpsAvg, 1),
      },
      {
        label: "1% low",
        a: testA.fpsLow1,
        b: testB.fpsLow1,
        max: Math.max(testA.fpsMax ?? 0, testB.fpsMax ?? 0, testA.fpsLow1, testB.fpsLow1, 1),
      },
      {
        label: "Максимум",
        a: testA.fpsMax ?? 0,
        b: testB.fpsMax ?? 0,
        max: Math.max(testA.fpsMax ?? 0, testB.fpsMax ?? 0, 1),
      },
      {
        label: "Температура",
        a: testA.temp ?? 0,
        b: testB.temp ?? 0,
        max: 100,
      },
    ],
    [testA, testB],
  );

  const mismatches = CONDITION_FIELDS.filter(
    ([, key]) => String(testA[key]) !== String(testB[key]),
  );

  const onlyOne = gameTests.length === 1;

  return (
    <>
      <div className="compare-controls glass-card glass">
        <div className="field">
          <label htmlFor="compare-game">
            <Gamepad2 size={12} /> Windows-игра
          </label>
          <select
            id="compare-game"
            className="select-full"
            value={game.slug}
            onChange={(event) => {
              setGameSlug(event.target.value);
              setTestAId("");
              setTestBId("");
            }}
          >
            {comparableGames.map((item) => (
              <option value={item.slug} key={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="compare-a">
            <MonitorSmartphone size={12} /> Отчёт A
          </label>
          <select
            id="compare-a"
            className="select-full"
            value={testA.id}
            onChange={(event) => setTestAId(event.target.value)}
          >
            {gameTests.map((test) => (
              <option value={test.id} key={test.id}>
                {test.device} · Winlator {test.winlatorVersion}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="compare-b">
            <MonitorSmartphone size={12} /> Отчёт B
          </label>
          <select
            id="compare-b"
            className="select-full"
            value={testB.id}
            onChange={(event) => setTestBId(event.target.value)}
          >
            {gameTests.map((test) => (
              <option value={test.id} key={test.id}>
                {test.device} · Winlator {test.winlatorVersion}
              </option>
            ))}
          </select>
        </div>
      </div>

      {onlyOne ? (
        <p className="form-error" style={{ marginBottom: 12 }}>
          Для этой Windows-игры пока только один отчёт. Добавьте второй запуск,
          чтобы сравнение было осмысленным.
        </p>
      ) : null}

      {mismatches.length ? (
        <div className="compare-warning glass-card glass">
          <AlertTriangle size={17} />
          <div>
            <b>Условия запуска отличаются</b>
            <p>
              Различия: {mismatches.map(([label]) => label).join(", ")}. FPS можно
              сравнивать только с этой оговоркой.
            </p>
          </div>
        </div>
      ) : (
        <div className="compare-warning glass-card glass ok">
          <FlaskConical size={17} />
          <div>
            <b>Условия совпадают</b>
            <p>Версии Winlator и компонентов, разрешение и устройство одинаковы.</p>
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="compare-chart glass-card glass">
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
                  <b style={{ color: "#1BA1E4" }}>{metric.a}</b> vs{" "}
                  <b style={{ color: "#1BA1E4" }}>{metric.b}</b>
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
                      background: "linear-gradient(90deg, #0E5F8F, #1BA1E4)",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          <div className="compare-legend">
            <span>
              <i style={{ background: "#1BA1E4" }} /> {testA.device}
            </span>
            <span>
              <i style={{ background: "#1BA1E4" }} /> {testB.device}
            </span>
          </div>
          <div className="hero-note" style={{ marginTop: 14 }}>
            <AlertTriangle size={14} color="#1BA1E4" />
            <span>1% low важнее среднего FPS: именно он показывает просадки.</span>
          </div>
        </div>

        <div className="panel glass-card glass">
          <div className="panel-head">
            <div>
              <h2>Температура и статус</h2>
              <p className="muted">Условия должны совпадать для честной оценки</p>
            </div>
            <ArrowLeftRight size={19} color="#1BA1E4" />
          </div>
          <div className="temperature-pair">
            {[testA, testB].map((test, index) => (
              <div key={`${test.id}-${index}`}>
                <span>{test.device} · Winlator {test.winlatorVersion}</span>
                <b style={{ color: (test.temp ?? 0) >= 75 ? "#ff6b6b" : "#52d68a" }}>
                  {optionalNumber(test.temp, "°")}
                </b>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.min(100, test.temp ?? 0)}%`,
                      background:
                        (test.temp ?? 0) >= 75
                          ? "linear-gradient(90deg, #7b3333, #ff6b6b)"
                          : "linear-gradient(90deg, #2f6b47, #52d68a)",
                    }}
                  />
                </div>
                <StatusPill status={statusFromFps(test.fpsAvg)} compact />
              </div>
            ))}
          </div>
          <div className="compare-table">
            <table>
              <tbody>
                <tr>
                  <th>Средний FPS</th>
                  <td>{testA.fpsAvg}</td>
                  <td>{testB.fpsAvg}</td>
                </tr>
                <tr>
                  <th>1% low</th>
                  <td>{testA.fpsLow1}</td>
                  <td>{testB.fpsLow1}</td>
                </tr>
                <tr>
                  <th>Минимум</th>
                  <td>{testA.fpsMin}</td>
                  <td>{testB.fpsMin}</td>
                </tr>
                <tr>
                  <th>Максимум</th>
                  <td>{optionalNumber(testA.fpsMax)}</td>
                  <td>{optionalNumber(testB.fpsMax)}</td>
                </tr>
                <tr>
                  <th>Длительность</th>
                  <td>{Math.round(testA.duration / 60)} мин</td>
                  <td>{Math.round(testB.duration / 60)} мин</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="panel glass-card glass" style={{ marginTop: 16 }}>
        <div className="panel-head">
          <div>
            <h2>Условия запуска</h2>
            <p className="muted">
              Сравнение отчётов с явными различиями в конфигурации Winlator
            </p>
          </div>
        </div>
        <div className="table-shell">
          <table className="device-table">
            <thead>
              <tr>
                <th>Параметр</th>
                <th>{testA.device}</th>
                <th>{testB.device}</th>
              </tr>
            </thead>
            <tbody>
              {CONDITION_FIELDS.map(([label, key]) => {
                const a = String(testA[key]);
                const b = String(testB[key]);
                return (
                  <tr key={label} className={cn(a !== b && "mismatch-row")}>
                    <td>{label}</td>
                    <td>{a}</td>
                    <td>{b}</td>
                  </tr>
                );
              })}
              <tr>
                <td>Статус</td>
                <td><StatusPill status={statusFromFps(testA.fpsAvg)} compact /></td>
                <td><StatusPill status={statusFromFps(testB.fpsAvg)} compact /></td>
              </tr>
              <tr>
                <td>Примечание</td>
                <td>{testA.notes}</td>
                <td>{testB.notes}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
