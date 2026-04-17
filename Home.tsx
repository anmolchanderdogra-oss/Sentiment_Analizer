import { useState } from "react";
import { analyzeTexts, analyzeFile, getModelStatus } from "../api/client";
import type { AnalyzeResponse } from "../types";

interface Props {
  onAnalyze: (data: AnalyzeResponse) => void;
}

export default function Home({ onAnalyze }: Props) {
  const [mode, setMode] = useState<"text" | "file">("text");
  const [textInput, setTextInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [modelInfo, setModelInfo] = useState<{ device: string; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);

    try {
      // Check model status first
      const status = await getModelStatus();
      setModelInfo({ device: status.device, message: status.message });

      let data: AnalyzeResponse;
      if (mode === "text") {
        const texts = textInput
          .split("\n")
          .map((t) => t.trim())
          .filter((t) => t.length > 0);
        if (texts.length === 0) {
          setError("Please enter some text to analyze.");
          setLoading(false);
          return;
        }
        data = await analyzeTexts(texts);
      } else {
        if (!file) {
          setError("Please select a CSV file.");
          setLoading(false);
          return;
        }
        data = await analyzeFile(file);
      }

      onAnalyze(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong. Make sure the backend is running.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">Analyze Sentiment & Themes</h2>
        <p className="text-slate-400">
          Upload feedback data — all models run locally on your machine.
        </p>
      </div>

      {/* Mode Toggle */}
      <div className="flex gap-2 mb-6 bg-slate-800 p-1 rounded-lg w-fit mx-auto">
        <button
          onClick={() => setMode("text")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            mode === "text"
              ? "bg-violet-600 text-white"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Paste Text
        </button>
        <button
          onClick={() => setMode("file")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            mode === "file"
              ? "bg-violet-600 text-white"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Upload CSV
        </button>
      </div>

      {/* Input Area */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        {mode === "text" ? (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Enter feedback (one per line)
            </label>
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={"I love this product, it's amazing!\nTerrible experience, would not recommend.\nThe delivery was fast but the quality could be better."}
              className="w-full h-48 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-slate-600"
            />
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Upload CSV with a <code className="text-violet-400">text</code> column
            </label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                file
                  ? "border-violet-500 bg-slate-900"
                  : "border-slate-600 hover:border-slate-500"
              }`}
            >
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                {file ? (
                  <div>
                    <p className="text-violet-400 font-medium">{file.name}</p>
                    <p className="text-sm text-slate-400 mt-1">Click to change</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-slate-400">Drop your CSV here or click to browse</p>
                    <p className="text-xs text-slate-500 mt-1">Must have a "text" column</p>
                  </div>
                )}
              </label>
            </div>
          </div>
        )}

        {error && (
          <p className="mt-4 text-red-400 text-sm bg-red-900/20 px-4 py-2 rounded-lg border border-red-800">
            {error}
          </p>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="mt-6 w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-50 rounded-lg font-semibold text-white transition-all"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analyzing...
            </span>
          ) : (
            "Analyze Sentiment"
          )}
        </button>
      </div>
    </div>
  );
}
