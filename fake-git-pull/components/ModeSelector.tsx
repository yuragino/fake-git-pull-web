type ModeSelectorProps = {
  modes: string[];
  currentMode: string;
  onChange: (mode: string) => void;
};

export default function ModeSelector({ modes, currentMode, onChange }: ModeSelectorProps) {
  return (
    <div className="flex gap-2 mb-3">
      {modes.map((mode) => (
        <button
          key={mode}
          onClick={() => onChange(mode)}
          className={`px-3 py-1 rounded ${currentMode === mode
              ? "bg-indigo-600 text-white"
              : "bg-gray-700 text-gray-300"
            }`}
        >
          {mode}
        </button>
      ))}
    </div>
  );
}
