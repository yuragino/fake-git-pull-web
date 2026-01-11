"use client";
import { useState } from "react";
import TerminalView from "../components/Terminal";
import ModeSelector from "../components/ModeSelector";

export default function Home() {
  const modes = ["Realistic Mode", "GUI Mode", "CUI Mode"];
  const [mode, setMode] = useState(modes[0]);

  // pull 設定
  const [speed, setSpeed] = useState(120);     // ms
  const [minFiles, setMinFiles] = useState(2);
  const [maxFiles, setMaxFiles] = useState(8);

  return (
    <main className="flex flex-col items-center justify-start min-h-screen p-6 gap-4 text-gray-100">
      <h1 className="text-xl font-semibold mb-2">Fake Git Pull Simulator</h1>
      <ModeSelector modes={modes} currentMode={mode} onChange={setMode} />

      {/* ─── 設定UI部分 ─── */}
      <div className="w-full max-w-md bg-gray-800 p-4 rounded-md flex flex-col gap-3 text-sm">
        <div>
          <label className="block font-semibold mb-1">Speed preset:</label>
          <div className="flex gap-2">
            {[
              { label: "Fast", value: 10 },
              { label: "Normal", value: 30 },
              { label: "Slow", value: 50 },
            ].map((s) => (
              <button
                key={s.label}
                onClick={() => setSpeed(s.value)}
                className={`px-3 py-1 rounded ${speed === s.value ? "bg-indigo-600 text-white" : "bg-gray-700 text-gray-300"
                  }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 items-center">
          <label className="font-semibold">Files:</label>
          <input
            type="number"
            min={1}
            max={20}
            value={minFiles}
            onChange={(e) => setMinFiles(Number(e.target.value))}
            className="w-16 text-center rounded border"
          />
          <span>〜</span>
          <input
            type="number"
            min={1}
            max={20}
            value={maxFiles}
            onChange={(e) => setMaxFiles(Number(e.target.value))}
            className="w-16 text-center rounded border"
          />
        </div>
      </div>

      {/* ターミナルを描画 */}
      <TerminalView speed={speed} minFiles={minFiles} maxFiles={maxFiles} />
    </main>
  );
}
