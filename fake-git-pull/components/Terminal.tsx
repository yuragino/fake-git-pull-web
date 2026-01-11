"use client";

import { useEffect, useRef } from "react";
import "xterm/css/xterm.css";

// ✅ dynamic importでxtermを遅延ロード
const loadXterm = async () => {
  const mod = await import("xterm");
  const { FitAddon } = await import("xterm-addon-fit");
  return { Terminal: mod.Terminal, FitAddon };
};

export default function TerminalView({
  speed = 200,
  minFiles = 2,
  maxFiles = 6,
}: {
  speed?: number;
  minFiles?: number;
  maxFiles?: number;
}) {
  const termRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let term: any;
    let fitAddon: any;

    (async () => {
      const { Terminal, FitAddon } = await loadXterm();
      fitAddon = new FitAddon();
      term = new Terminal({
        cursorBlink: true,
        rows: 20,
        theme: { background: "#111827", foreground: "#d1d5db" },
      });
      term.loadAddon(fitAddon);

      if (termRef.current) {
        term.open(termRef.current);
        fitAddon.fit();
      }

      let buffer = "";
      term.write("$ ");

      // 🎯ここで設定を使う！
      term.onData(async (data: string) => {
        if (data === "\r") { // Enter
          const input = buffer.trim();
          term.writeln("");
          if (input === "git pull") {
            await simulatePull(term, { speed, minFiles, maxFiles });
          } else if (input.length > 0) {
            term.writeln(`Unknown command: ${input}`);
          }
          term.write("$ ");
          buffer = "";
        } else if (data.charCodeAt(0) === 127) {
          if (buffer.length > 0) {
            buffer = buffer.slice(0, -1);
            term.write("\b \b");
          }
        } else {
          buffer += data;
          term.write(data);
        }
      });
    })();

    return () => term && term.dispose();
  }, [speed, minFiles, maxFiles]);

  return <div ref={termRef} className="w-full h-120 rounded-md overflow-hidden" />;
}

// ==========================
// 🎲 フェイク git 出力生成
// ==========================
function generateFakePullOutput(minFiles = 2, maxFiles = 6) {
  const allFiles = [
    "src/main.py",
    "src/utils/helpers.js",
    "src/components/Button.jsx",
    "src/components/Header.jsx",
    "src/lib/api.ts",
    "app/page.tsx",
    "hooks/useTheme.ts",
    "hooks/useUser.ts",
    "styles/global.css",
    "styles/theme.css",
    "README.md",
    "test/test_api.spec.ts",
    "scripts/deploy.sh",
  ];

  const files = [...allFiles]; // コピー
  const numberOfFiles = Math.min(
    maxFiles,
    Math.floor(Math.random() * (maxFiles - minFiles + 1)) + minFiles,
  );

  const changedFiles: string[] = [];
  for (let i = 0; i < numberOfFiles; i++) {
    if (files.length === 0) break;
    const index = Math.floor(Math.random() * files.length);
    const file = files.splice(index, 1)[0]; // 一度使ったファイルは除外

    const insertions = Math.floor(Math.random() * 120) + 5;
    const deletions = Math.floor(Math.random() * 40);
    const pluses = "+".repeat(Math.min(insertions, 80)); // 80文字制限で見やすく
    const minuses = "-".repeat(Math.min(deletions, 40));

    const summary = `${file} | ${insertions} ${pluses}${minuses}`;
    changedFiles.push(summary);
  }

  const totalInsertions = changedFiles.reduce(
    (a, c) => a + parseInt(c.split("|")[1]), 0
  );

  const totalDeletions = changedFiles.reduce(
    (a, c) => a + (c.match(/-/g)?.length || 0), 0
  );

  return [
    "Fetching origin...",
    `Updating a${Math.random().toString(16).slice(2, 9)}..d${Math.random()
      .toString(16)
      .slice(2, 9)}`,
    "Fast-forward",
    ...changedFiles,
    `${changedFiles.length} files changed, ${totalInsertions} insertions(+) , ${totalDeletions} deletions(-)`,
  ];
}
// ==========================
// 🎨 シミュレート出力 (設定つき)
// ==========================
async function simulatePull(term: any, config?: { speed?: number; minFiles?: number; maxFiles?: number }) {
  const speed = config?.speed ?? 200; // デフォルト値
  const minFiles = config?.minFiles ?? 2;
  const maxFiles = config?.maxFiles ?? 6;

  const output = generateFakePullOutput(minFiles, maxFiles);

  for (const line of output) {
    const coloredLine = colorizeDiff(line);
    term.writeln(coloredLine);
    await new Promise((res) => setTimeout(res, speed));
  }
}

// ==========================
// 🎨 差分の色付け処理
// ==========================
function colorizeDiff(line: string) {
  return (
    line
      // 緑: +++
      .replace(/\+/g, "\x1b[32m+\x1b[0m")
      // 赤: ---
      .replace(/\-/g, "\x1b[31m-\x1b[0m")
      // 灰色: ファイル名部分
      .replace(/^(\s*[A-Za-z0-9_\-/\\.]+)\s*\|/, "\x1b[90m$1\x1b[0m |")
  );
}
