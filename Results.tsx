import type { AnalyzeResponse } from "../types";
import SentimentChart from "../components/SentimentChart";
import ThemeChart from "../components/ThemeChart";
import ResultCard from "../components/ResultCard";
import SummaryPanel from "../components/SummaryPanel";
import ModelStatusBadge from "../components/ModelStatusBadge";

interface Props {
  data: AnalyzeResponse;
  onReset: () => void;
}

export default function Results({ data, onReset }: Props) {
  const { device, results, aggregate } = data;
  const total = aggregate.positive_count + aggregate.neutral_count + aggregate.negative_count;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold">Analysis Results</h2>
          <p className="text-slate-400 text-sm mt-1">
            {results.length} items analyzed on <ModelStatusBadge device={device} />
          </p>
        </div>
        <button
          onClick={onReset}
          className="px-4 py-2 text-sm bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
        >
          Analyze New Data
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard label="Positive" count={aggregate.positive_count} total={total} color="text-green-400" bg="bg-green-900/20" />
        <StatCard label="Neutral" count={aggregate.neutral_count} total={total} color="text-yellow-400" bg="bg-yellow-900/20" />
        <StatCard label="Negative" count={aggregate.negative_count} total={total} color="text-red-400" bg="bg-red-900/20" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="font-semibold mb-4">Sentiment Breakdown</h3>
          <SentimentChart data={aggregate} />
        </div>
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="font-semibold mb-4">Top Themes</h3>
          <ThemeChart themes={aggregate.top_themes} />
        </div>
      </div>

      {/* Summary */}
      {results.some((r) => r.summary) && (
        <div className="mb-8">
          <SummaryPanel results={results} />
        </div>
      )}

      {/* Individual Results */}
      <div>
        <h3 className="font-semibold mb-4">Individual Results</h3>
        <div className="space-y-3">
          {results.map((result, i) => (
            <ResultCard key={i} result={result} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  count,
  total,
  color,
  bg,
}: {
  label: string;
  count: number;
  total: number;
  color: string;
  bg: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className={`rounded-xl p-6 border border-slate-700 ${bg}`}>
      <p className="text-sm text-slate-400 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{count}</p>
      <p className="text-xs text-slate-500 mt-1">{pct}% of total</p>
    </div>
  );
}
