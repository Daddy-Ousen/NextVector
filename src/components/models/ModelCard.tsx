import React from 'react';
import { AIModel } from '../../types';
import { Cpu, Scale, ArrowUpRight, DollarSign, Layers, CheckSquare, Square } from 'lucide-react';
import { formatBenchmarkScore, formatPricePair } from '../../utils';

interface ModelCardProps {
  model: AIModel;
  isSelectedForCompare: boolean;
  onToggleCompare: (modelId: string) => void;
  onSelectDetail: (modelId: string) => void;
}

export const ModelCard: React.FC<ModelCardProps> = ({
  model,
  isSelectedForCompare,
  onToggleCompare,
  onSelectDetail,
}) => {
  return (
    <div className="group rounded-2xl bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700/80 transition-all duration-300 p-5 flex flex-col justify-between hover:shadow-xl hover:shadow-black/40">
      <div>
        {/* Top bar: Classification & Compare toggle */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {model.arenaRank ? (
              <span className="text-2xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Arena #{model.arenaRank} • {model.arenaElo}
              </span>
            ) : (
              <span className="text-2xs font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                Not on Arena
              </span>
            )}
            <span className="text-2xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700/60">
              {model.modelType}
            </span>
          </div>

          <button
            onClick={() => onToggleCompare(model.id)}
            className={`tap flex items-center gap-1 text-2xs px-2.5 py-1 rounded-lg transition-colors ${
              isSelectedForCompare
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-zinc-800/60 text-zinc-400 hover:text-zinc-200 border border-zinc-700/40 hover:bg-zinc-800'
            }`}
          >
            {isSelectedForCompare ? (
              <>
                <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                <span>Comparing</span>
              </>
            ) : (
              <>
                <Square className="w-3.5 h-3.5" />
                <span>Compare</span>
              </>
            )}
          </button>
        </div>

        {/* Title & Developer */}
        <div className="mb-4">
          <h3 className="text-lg font-bold text-zinc-100 flex items-center justify-between">
            <a
              href={`/models/${model.id}`}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  onSelectDetail(model.id);
                }
              }}
              className="tap hover:text-emerald-400 transition-colors flex items-center justify-between w-full"
            >
              <span>{model.name}</span>
              <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </h3>
          <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1">
            <span className="text-emerald-400 font-medium">{model.developer}</span>
            <span>•</span>
            <span>{model.releaseDate}</span>
          </div>
        </div>

        {/* Standardized Specification Grid */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-zinc-950/60 rounded-lg border border-zinc-800/80 mb-4 text-xs">
          <div>
            <div className="text-2xs uppercase tracking-wider text-zinc-400">Parameters</div>
            <div className="text-zinc-200 font-semibold truncate" title={model.parameters}>
              {model.parameters}
            </div>
          </div>
          <div>
            <div className="text-2xs uppercase tracking-wider text-zinc-400">Context Window</div>
            <div className="text-zinc-200 font-semibold truncate" title={model.contextWindow}>
              {model.contextWindow}
            </div>
          </div>
          <div>
            <div className="text-2xs uppercase tracking-wider text-zinc-400">Pricing (In/Out)</div>
            <div className="text-zinc-200 font-semibold">
              {formatPricePair(model.pricing)}
            </div>
          </div>
          <div>
            <div className="text-2xs uppercase tracking-wider text-zinc-400">License</div>
            <div className="text-zinc-200 font-semibold truncate" title={model.license}>
              {model.license}
            </div>
          </div>
        </div>

        {/* Task benchmarks (Arena score is in the badge above) */}
        {model.benchmarks.some((b) => b.benchmarkName !== 'Arena Text Elo') && (
          <div className="space-y-1.5 mb-4">
            <div className="text-2xs text-zinc-400 flex items-center gap-1">
              <Scale className="w-3 h-3 text-emerald-400" />
              <span>Benchmarks:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {model.benchmarks
                // Card stays short: Arena score is in the top badge
                .filter((b) => b.benchmarkName !== 'Arena Text Elo')
                .map((b) => {
                  const shortLabel = b.benchmarkName
                    .replace('AA Intelligence Index', 'AA Intelligence')
                    .replace('AA Engineering Index', 'AA Engineering');
                  return (
                    <div
                      key={b.benchmarkName}
                      className="px-2 py-0.5 rounded-lg bg-zinc-800/80 border border-zinc-700/50 text-2xs text-zinc-300 font-mono"
                    >
                      <span className="text-zinc-400">{shortLabel}: </span>
                      <span className="text-emerald-400 font-bold">{formatBenchmarkScore(b)}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* Action footer */}
      <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs">
        <span className="text-2xs text-zinc-400 truncate max-w-[150px]">
          {model.openSourceStatus}
        </span>
        <a
          href={`/models/${model.id}`}
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
              e.preventDefault();
              onSelectDetail(model.id);
            }
          }}
          className="tap text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 hover:underline cursor-pointer"
        >
          <span>View Report</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
