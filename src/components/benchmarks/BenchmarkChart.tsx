import React, { useState, useMemo } from 'react';
import { Benchmark } from '../../types';
import { ShieldCheck, AlertCircle, BarChart3, Info, Search, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { PriceScoreScatter } from './PriceScoreScatter';

interface BenchmarkChartProps {
  benchmarks: Benchmark[];
  initialBenchmarkId?: string;
  onSelectModel?: (modelId: string) => void;
}

export const BenchmarkChart: React.FC<BenchmarkChartProps> = ({
  benchmarks,
  initialBenchmarkId,
  onSelectModel,
}) => {
  const [activeBenchmarkId, setActiveBenchmarkId] = useState<string>(
    initialBenchmarkId || benchmarks[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllEntries, setShowAllEntries] = useState(false);
  const [showAltView, setShowAltView] = useState(false);

  const activeBenchmark = benchmarks.find((b) => b.id === activeBenchmarkId) || benchmarks[0];
  const altView = activeBenchmark?.altView;
  const useAlt = Boolean(altView && showAltView);
  const leaderboard = useMemo(
    () => (useAlt && altView ? altView.leaderboard : activeBenchmark?.leaderboard ?? []),
    [useAlt, altView, activeBenchmark]
  );

  // Arena boards (incl. the price frontier, which lists Arena scores) use score scaling, not percent
  const isPricePerformance = activeBenchmark?.category === 'Cost-Efficiency & Pareto';
  const isElo = activeBenchmark?.category === 'Overall Arena Elo' || isPricePerformance;

  // Maximum and minimum scores for normalization
  const maxScore = useMemo(() => Math.max(...leaderboard.map((item) => item.score), 100), [leaderboard]);

  const minScore = useMemo(() => {
    if (!isElo || leaderboard.length === 0) return 0;
    return Math.min(...leaderboard.map((item) => item.score));
  }, [leaderboard, isElo]);

  // Filtered leaderboard entries based on search query
  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return leaderboard;
    const q = searchQuery.toLowerCase().trim();
    return leaderboard.filter(
      (entry) =>
        entry.modelName.toLowerCase().includes(q) ||
        entry.developer.toLowerCase().includes(q) ||
        entry.rank.toString() === q
    );
  }, [leaderboard, searchQuery]);

  // Displayed entries (top 15 by default unless expanded or searching)
  const displayedEntries = useMemo(() => {
    if (searchQuery.trim() || showAllEntries) {
      return filteredEntries;
    }
    return filteredEntries.slice(0, 15);
  }, [filteredEntries, searchQuery, showAllEntries]);

  if (!activeBenchmark) return null;

  return (
    <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 md:p-8 shadow-2xl">
      {/* Header & Benchmark Switcher Pills */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>Public Leaderboards</span>
          </div>
          <h2 className="heading-section">
            AI Model Performance
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Each board comes from one public source, linked on the right with its date
          </p>
        </div>

        {/* Benchmark selection tabs */}
        <div className="flex flex-wrap gap-2">
          {benchmarks.map((b) => (
            <button
              key={b.id}
              onClick={() => {
                setActiveBenchmarkId(b.id);
                setSearchQuery('');
                setShowAllEntries(false);
                setShowAltView(false);
              }}
              className={`tap px-3 py-1.5 rounded-lg text-xs transition-all ${
                activeBenchmarkId === b.id
                  ? 'bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
              }`}
            >
              {b.shortName || b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price vs score: every priced model on one chart */}
      {activeBenchmark.pricePoints && activeBenchmark.pricePoints.length > 0 && (
        <div className="pt-6 pb-2 border-b border-zinc-800">
          <PriceScoreScatter points={activeBenchmark.pricePoints} onSelectModel={onSelectModel} />
        </div>
      )}

      {/* Leaderboard Toolbar: View switch, Search & Counts */}
      {(leaderboard.length > 10 || altView) && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 pb-2">
          {altView && (
            <div className="flex gap-2 shrink-0" role="group" aria-label="Rows to show">
              {[false, true].map((alt) => (
                <button
                  key={String(alt)}
                  onClick={() => {
                    setShowAltView(alt);
                    setSearchQuery('');
                    setShowAllEntries(false);
                  }}
                  aria-pressed={showAltView === alt}
                  className={`tap px-3 py-1.5 rounded-lg text-xs transition-colors border ${
                    showAltView === alt
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {alt ? altView.label : altView.baseLabel}
                </button>
              ))}
            </div>
          )}
          {leaderboard.length > 10 && (
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${leaderboard.length} ${useAlt && !isElo ? 'runs' : 'models'} or labs...`}
              className="tap w-full pl-9 pr-3 py-1.5 text-xs bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
          )}
          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <span>
              Showing <strong className="text-emerald-400">{displayedEntries.length}</strong> of{' '}
              {filteredEntries.length} {useAlt && !isElo ? 'runs' : isElo ? 'Arena models' : 'benchmarked models'}
            </span>
            {filteredEntries.length > 15 && !searchQuery.trim() && (
              <button
                onClick={() => setShowAllEntries(!showAllEntries)}
                className="tap px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-emerald-400 hover:text-emerald-300 text-xs font-medium transition-colors flex items-center gap-1"
              >
                <span>{showAllEntries ? 'Show Top 15 Only' : `Show All ${filteredEntries.length}`}</span>
                {showAllEntries ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
        {/* Left: Interactive Visual Leaderboard Bars */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 pb-2 border-b border-zinc-800/80">
            <span>Model & Developer</span>
            <span>
              {isElo
                ? activeBenchmark.scoreMetricName || 'Arena score'
                : activeBenchmark.scoreMetricName || 'Score'}
            </span>
          </div>

          <div className="space-y-3.5">
            {displayedEntries.map((entry, idx) => {
              // For Elo, visually accentuate relative spread across top to bottom
              let percentage: number;
              if (isElo) {
                const range = Math.max(maxScore - minScore, 100);
                percentage = Math.max(25, Math.min(100, 25 + ((entry.score - minScore) / range) * 75));
              } else {
                percentage = (entry.score / maxScore) * 100;
              }

              const isTop = entry.rank === 1;

              return (
                <div key={`${entry.rank}-${entry.modelName}`} className="group space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-2xs w-6 ${entry.rank <= 3 ? 'text-amber-400 font-bold' : 'text-zinc-400'}`}>
                        #{entry.rank}
                      </span>
                      {onSelectModel && entry.modelId ? (
                        <button
                          onClick={() => onSelectModel(entry.modelId as string)}
                          className={`tap font-semibold text-left transition-colors hover:underline hover:text-emerald-300 flex items-center gap-1 ${
                            isTop ? 'text-emerald-400 font-bold' : 'text-zinc-200'
                          }`}
                        >
                          <span>{entry.modelName}</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-70 transition-opacity" />
                        </button>
                      ) : (
                        <span className={`font-semibold ${isTop ? 'text-emerald-400 font-bold' : 'text-zinc-200'}`}>
                          {entry.modelName}
                        </span>
                      )}
                      <span className="text-2xs text-zinc-400">
                        ({entry.developer})
                      </span>
                      {entry.note && (
                        <span className="text-2xs text-zinc-500 hidden md:inline">{entry.note}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {entry.costPerRun && (
                        <span
                          className={`text-2xs hidden sm:inline ${
                            isPricePerformance
                              ? 'text-emerald-300 font-semibold bg-emerald-500/15 px-2 py-0.5 rounded-lg border border-emerald-500/30'
                              : 'text-zinc-400'
                          }`}
                          title="Blended list price: (3 × input + 1 × output) / 4 per 1M tokens"
                        >
                          {entry.costPerRun}
                        </span>
                      )}
                      <span className={`text-sm font-bold ${isTop ? 'text-emerald-400' : 'text-zinc-100'}`}>
                        {isElo
                          ? `${Math.round(entry.score)}`
                          : `${entry.score.toFixed(1)}${activeBenchmark.scoreUnit ?? ''}`}
                      </span>
                    </div>
                  </div>

                  {/* Visual Bar */}
                  <div className="w-full bg-zinc-900 h-2.5 rounded-full overflow-hidden p-0.5 border border-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isTop
                          ? 'bg-emerald-400'
                          : entry.rank <= 5
                          ? 'bg-emerald-600'
                          : 'bg-zinc-600 group-hover:bg-zinc-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {displayedEntries.length === 0 && (
              <div className="p-8 text-center text-xs text-zinc-400 border border-zinc-800/80 rounded-2xl">
                No models match "{searchQuery}". Try searching by lab (e.g. OpenAI, Anthropic, Google DeepMind, DeepSeek, MiniMax, Zhipu AI).
              </div>
            )}
          </div>

          {/* Bottom toggle if many entries */}
          {filteredEntries.length > 15 && !searchQuery.trim() && (
            <div className="pt-2 text-center">
              <button
                onClick={() => setShowAllEntries(!showAllEntries)}
                className="tap px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-emerald-400 hover:text-emerald-300 font-semibold transition-all inline-flex items-center gap-1.5"
              >
                <span>{showAllEntries ? 'Collapse to Top 15' : `Show All ${filteredEntries.length}`}</span>
                {showAllEntries ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>

        {/* Right: Editorial Context & Caveats */}
        <div className="lg:col-span-5 bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 space-y-4 self-start sticky top-24">
          <div>
            <div className="eyebrow flex items-center gap-2 mb-1">
              <Info className="w-3.5 h-3.5" />
              <span>What It Actually Measures</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed font-sans">
              {activeBenchmark.whatItMeasures}
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-800">
            <div className="eyebrow-warn flex items-center gap-2 mb-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Caveats & Contamination Risks</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans">
              {activeBenchmark.potentialLimitations}
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-800">
            <div className="eyebrow flex items-center gap-2 mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Why It Matters</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed font-sans">
              {activeBenchmark.whyItMatters}
            </p>
          </div>

          <div className="pt-3 border-t border-zinc-800 text-xs text-zinc-400 space-y-1">
            <p className="text-zinc-300 leading-relaxed">{activeBenchmark.description}</p>
            {useAlt && altView && <p className="text-zinc-300 leading-relaxed">{altView.description}</p>}
            {activeBenchmark.sourceUrl && (
              <a href={activeBenchmark.sourceUrl} target="_blank" rel="noopener noreferrer" className="tap inline-flex items-center gap-1 text-emerald-400 hover:underline">
                Source: {new URL(activeBenchmark.sourceUrl).hostname} <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {activeBenchmark.dataAsOf && <p>Data checked {activeBenchmark.dataAsOf}.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
