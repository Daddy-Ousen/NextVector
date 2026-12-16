import React, { useState } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Cpu,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Coins,
  Compass,
} from 'lucide-react';
import { ALL_MODELS, MODEL_DATA_AS_OF } from '../../data/modelsData';
import { GUIDE_PICKS } from '../../data/showdownsData';
import { SectionHeader } from '../common/SectionHeader';

interface SubscriptionGuideProps {
  onSelectModel: (modelId: string) => void;
}

/**
 * Plain-language subscription & budget guide.
 * Plan prices and contents are copied from the vendors' own pricing pages on PLANS_CHECKED:
 *   claude.com/pricing, chatgpt.com/pricing, one.google.com/about/google-ai-plans/,
 *   gemini.google/subscriptions/, cursor.com/pricing (now Grok / Grok Build), runpod.io/pricing.
 * Model ranks, scores and API prices are read from generated data (scripts/build_model_data.py), never typed here.
 */
export const PLANS_CHECKED = 'December 16, 2026';

type BudgetTier = '20' | '100' | '200';
type UseCaseCategory = 'all' | 'coding' | 'reasoning' | 'context' | 'rag';

const byId = new Map(ALL_MODELS.map((m) => [m.id, m]));
const model = (id: string) => byId.get(id);
const nameOf = (id: string) => model(id)?.name ?? id;

const usd = (n: number) => (n >= 0.1 ? `$${n.toFixed(2)}` : `$${Number(n.toFixed(3))}`);
const inPrice = (id: string) => model(id)?.pricing.inputPer1M ?? 0;
const outPrice = (id: string) => model(id)?.pricing.outputPer1M ?? 0;
const priceLine = (id: string) => `${usd(inPrice(id))} / ${usd(outPrice(id))} per 1M tokens`;
const cachedLine = (id: string) => {
  const c = model(id)?.pricing.cachedInputPer1M;
  return c != null ? `${usd(c)} per 1M` : 'not listed';
};
// Blended price = (3 x input + 1 x output) / 4, the same rule as the benchmarks page
const blended = (id: string) => (3 * inPrice(id) + outPrice(id)) / 4;
const tokensFor = (budget: number, id: string) => Math.round(budget / blended(id));
const cheaperPct = (expensiveId: string, cheapId: string) =>
  Math.round((1 - blended(cheapId) / blended(expensiveId)) * 100);
const jobCost = (id: string, jobs: number, inTokens: number, outTokens: number) =>
  (jobs * (inTokens * inPrice(id) + outTokens * outPrice(id))) / 1e6;
const arenaText = (id: string) => {
  const m = model(id);
  return m?.arenaRank ? `Arena #${m.arenaRank} · ${m.arenaElo}` : 'No Arena score yet';
};
const arenaRank = (id: string) => {
  const m = model(id);
  return m?.arenaRank ? `Arena #${m.arenaRank}` : 'No Arena score yet';
};
const aaSummary = (id: string) => {
  const m = model(id);
  const parts: string[] = [];
  if (m?.aaIntelligence != null) parts.push(`AA Intel ${m.aaIntelligence}`);
  if (m?.aaEngineering != null) parts.push(`AA Eng ${m.aaEngineering}`);
  return parts.length > 0 ? parts.join(' · ') : arenaText(id);
};

// Model ids used on this page
const FABLE = 'model-claude-fable-5-2';
const OPUS = 'model-claude-opus-5-5';
const SONNET = 'model-claude-sonnet-5-5';
const ASTRA = 'model-gpt-6-3-astra';
const GPT62SOL = 'model-gpt-6-2-sol';
const TERRA = 'model-gpt-6-1-terra';
const LUNA = 'model-gpt-6-luna';
const GEMINI_CARBON = 'model-gemini-4-carbon';
const GEMINI_NEON = 'model-gemini-4-neon';
const GEMINI_HYDROGEN = 'model-gemini-4-hydrogen';
const DS_FLASH = 'model-deepseek-v4-1-flash-1214';
const DS_PRO = 'model-deepseek-v4-pro-0813';
const MIMO_PRO = 'model-mimo-v2-6-pro';
const MINIMAX = 'model-minimax-m4';
const QWEN_LOCAL = 'model-qwen4-35b-a3b';
const GROK_2M = 'model-grok-4-20';

// Dynamic hero highlight picks from generated data
const topArenaPick = GUIDE_PICKS.find((p) => p.id === 'top-arena');
const topGoogle = [...ALL_MODELS]
  .filter((m) => m.developer === 'Google DeepMind' && !m.preRelease && m.arenaRank != null)
  .sort((a, b) => (a.arenaRank ?? Infinity) - (b.arenaRank ?? Infinity))[0];
const topAnthropic = [...ALL_MODELS]
  .filter((m) => m.developer === 'Anthropic' && !m.preRelease && m.arenaRank != null)
  .sort((a, b) => (a.arenaRank ?? Infinity) - (b.arenaRank ?? Infinity))[0];
const topAA = GUIDE_PICKS.find((p) => p.id === 'aa-intelligence');
const topEng = GUIDE_PICKS.find((p) => p.id === 'aa-engineering');
const openPick = GUIDE_PICKS.find((p) => p.id === 'open');

interface UseCaseGuideItem {
  id: string;
  category: UseCaseCategory;
  title: string;
  subtitle: string;
  description: string;
  frontierPick: { modelId: string; badge: string; tierAvailability: string; why: string };
  valuePick: { modelId: string; tierAvailability: string; why: string };
  speedPick: { modelId: string; metric: string; tierAvailability: string };
  localPick?: { modelId: string; tierAvailability: string };
  proTip: string;
}

const USE_CASE_GUIDES: UseCaseGuideItem[] = [
  {
    id: 'guide-coding',
    category: 'coding',
    title: 'Coding & AI Agents',
    subtitle: 'Writing code, fixing bugs, changing many files, running tools',
    description:
      'For work where the AI changes real code across many files, runs commands, and must get it right.',
    frontierPick: {
      modelId: FABLE,
      badge: `AA Engineering Index ${model(FABLE)?.aaEngineering ?? '—'}`,
      tierAvailability:
        'Claude Pro ($20): extra usage credits. Claude Max ($100) & Ultra ($200): up to 50% of weekly limit. Also on the API.',
      why: `Highest Artificial Analysis Engineering Index (${model(FABLE)?.aaEngineering ?? '—'}) of all models we track.`,
    },
    valuePick: {
      modelId: DS_FLASH,
      tierAvailability: `API at ${priceLine(DS_FLASH)}. ${model(DS_FLASH)?.license}.`,
      why: `AA Engineering Index ${model(DS_FLASH)?.aaEngineering ?? '—'} · AA Intelligence ${model(DS_FLASH)?.aaIntelligence ?? '—'} at ${usd(blended(DS_FLASH))} per 1M blended.`,
    },
    speedPick: {
      modelId: GEMINI_HYDROGEN,
      metric: `${arenaRank(GEMINI_HYDROGEN)} · AA Eng ${model(GEMINI_HYDROGEN)?.aaEngineering ?? '—'} · ${usd(inPrice(GEMINI_HYDROGEN))} / 1M in`,
      tierAvailability: 'In Google AI Free, Plus ($4.99), Pro ($19.99), Antigravity and the Gemini API.',
    },
    localPick: {
      modelId: DS_PRO,
      tierAvailability: `${model(DS_PRO)?.license} weights on Hugging Face (${arenaRank(DS_PRO)} · AA Eng ${model(DS_PRO)?.aaEngineering ?? '—'}). Needs server GPUs, not a home PC.`,
    },
    proTip: `Let a cheap model write the first draft and tests (${nameOf(DS_FLASH)} or ${nameOf(GEMINI_HYDROGEN)}). Send only the hard multi-file bugs to ${nameOf(FABLE)} or ${nameOf(ASTRA)}.`,
  },
  {
    id: 'guide-reasoning',
    category: 'reasoning',
    title: 'Hard Thinking: Maths, Science & Analysis',
    subtitle: 'Step-by-step reasoning, proofs, data analysis, research questions',
    description: 'For questions that need many careful steps, where a quick guess is not good enough.',
    frontierPick: {
      modelId: ASTRA,
      badge: `AA Intelligence Index ${model(ASTRA)?.aaIntelligence ?? '—'}`,
      tierAvailability: `In ChatGPT Plus ($20/mo) and Pro ($100/$200/$500). API at ${priceLine(ASTRA)}.`,
      why: `Top Arena text score (${arenaText(ASTRA)}) and ${model(ASTRA)?.aaIntelligence ?? '—'} AA Intelligence Index (just behind ${nameOf(FABLE)} at ${model(FABLE)?.aaIntelligence ?? '—'}).`,
    },
    valuePick: {
      modelId: MINIMAX,
      tierAvailability: `API at ${priceLine(MINIMAX)} (cached: ${cachedLine(MINIMAX)}).`,
      why: `AA Intelligence Index ${model(MINIMAX)?.aaIntelligence ?? '—'} and ${arenaText(MINIMAX)} at ${usd(blended(MINIMAX))} per 1M blended.`,
    },
    speedPick: {
      modelId: GEMINI_NEON,
      metric: `AA Intelligence ${model(GEMINI_NEON)?.aaIntelligence ?? '—'} · ${arenaRank(GEMINI_NEON)} · ${usd(inPrice(GEMINI_NEON))} / 1M in`,
      tierAvailability: 'In Google AI Pro ($19.99/mo), Google Antigravity and the Gemini API.',
    },
    localPick: {
      modelId: QWEN_LOCAL,
      tierAvailability: `${model(QWEN_LOCAL)?.parameters}. Compressed to 4-bit (~20 GB), it fits one 24 GB GPU (RTX 4090/5090) or 32 GB+ Apple Silicon with Ollama or LM Studio.`,
    },
    proTip: `Use ${nameOf(GEMINI_NEON)} (${model(GEMINI_NEON)?.aaIntelligence ?? '—'} AA Intel) or ${nameOf(SONNET)} for everyday analysis, and escalate hard proofs to ${nameOf(ASTRA)} or ${nameOf(FABLE)}. At API scale, ${nameOf(MINIMAX)} costs about ${cheaperPct(ASTRA, MINIMAX)}% less than ${nameOf(ASTRA)}.`,
  },
  {
    id: 'guide-context',
    category: 'context',
    title: 'Very Long Documents (1M+ Tokens)',
    subtitle: 'Whole codebases, books, legal files, long transcripts',
    description:
      'For reading a very large amount of text in one go. One million tokens is roughly 750,000 words.',
    frontierPick: {
      modelId: OPUS,
      badge: `${model(OPUS)?.contextWindow} context (API)`,
      tierAvailability: `In Claude Pro ($20/mo), Max ($100), Ultra ($200) and API at ${priceLine(OPUS)}. Chat apps can allow less text than the API.`,
      why: `Top Anthropic Arena model (${arenaText(OPUS)}) with a ${model(OPUS)?.contextWindow} window and ${model(OPUS)?.aaEngineering ?? '—'} AA Engineering.`,
    },
    valuePick: {
      modelId: GEMINI_HYDROGEN,
      tierAvailability: 'In Google AI Free, Plus ($4.99), Pro ($19.99) and the Gemini API.',
      why: `${model(GEMINI_HYDROGEN)?.contextWindow} context and ${arenaText(GEMINI_HYDROGEN)} at ${priceLine(GEMINI_HYDROGEN)}.`,
    },
    speedPick: {
      modelId: GROK_2M,
      metric: `Largest window we track: ${model(GROK_2M)?.contextWindow} · ${arenaRank(GROK_2M)}`,
      tierAvailability: `xAI API at ${priceLine(GROK_2M)}.`,
    },
    localPick: {
      modelId: DS_PRO,
      tierAvailability: `${model(DS_PRO)?.license} weights with a ${model(DS_PRO)?.contextWindow} window (${arenaRank(DS_PRO)}). Needs server GPUs.`,
    },
    proTip: `Prompt caching makes repeat questions on the same long document much cheaper. Cached input costs ${cachedLine(OPUS)} on ${nameOf(OPUS)} (normal: ${usd(inPrice(OPUS))}), ${cachedLine(GEMINI_HYDROGEN)} on ${nameOf(GEMINI_HYDROGEN)}, and ${cachedLine(DS_PRO)} on ${nameOf(DS_PRO)}.`,
  },
  {
    id: 'guide-rag',
    category: 'rag',
    title: 'High-Volume Business Jobs',
    subtitle: 'Thousands of emails, support tickets, sorting and data extraction',
    description: 'For apps and back-office jobs that send the AI thousands or millions of requests every day.',
    frontierPick: {
      modelId: GPT62SOL,
      badge: `AA Intel ${model(GPT62SOL)?.aaIntelligence ?? '—'} · AA Eng ${model(GPT62SOL)?.aaEngineering ?? '—'}`,
      tierAvailability: `In ChatGPT Plus ($20/mo). API at ${priceLine(GPT62SOL)}.`,
      why: `Strong workhorse reasoning (${model(GPT62SOL)?.aaIntelligence ?? '—'} AA Intelligence) at ${usd(blended(GPT62SOL))} blended per 1M tokens.`,
    },
    valuePick: {
      modelId: MIMO_PRO,
      tierAvailability: `API at ${priceLine(MIMO_PRO)}. Open weights (${model(MIMO_PRO)?.license}).`,
      why: `${arenaText(MIMO_PRO)} — 100M tokens cost about ${usd(blended(MIMO_PRO) * 100)} instead of ${usd(blended(GPT62SOL) * 100)} on ${nameOf(GPT62SOL)} (3:1 input to output).`,
    },
    speedPick: {
      modelId: DS_FLASH,
      metric: `AA Eng ${model(DS_FLASH)?.aaEngineering ?? '—'} · ${usd(blended(DS_FLASH))} per 1M blended`,
      tierAvailability: `DeepSeek API / OpenRouter (${priceLine(DS_FLASH)}).`,
    },
    localPick: {
      modelId: QWEN_LOCAL,
      tierAvailability: `${model(QWEN_LOCAL)?.parameters} — fits on a single 24 GB GPU in-house so all business data stays on your own servers.`,
    },
    proTip: `The 90/10 rule: send about 90% of routine jobs to a cheap model (${nameOf(MIMO_PRO)} or ${nameOf(DS_FLASH)}). Send only the hard 10% to ${nameOf(GPT62SOL)} or ${nameOf(OPUS)}.`,
  },
];

const routerJobs = [
  { label: '10 long answers', modelId: ASTRA, cost: jobCost(ASTRA, 10, 5000, 2000) },
  { label: '50 code edits', modelId: GPT62SOL, cost: jobCost(GPT62SOL, 50, 10000, 2000) },
  { label: '2,000 short questions', modelId: DS_FLASH, cost: jobCost(DS_FLASH, 2000, 1000, 500) },
];
const routerTotal = routerJobs.reduce((s, j) => s + j.cost, 0);

export const SubscriptionGuide: React.FC<SubscriptionGuideProps> = ({ onSelectModel }) => {
  const [activeBudget, setActiveBudget] = useState<BudgetTier>('20');
  const [activeCategory, setActiveCategory] = useState<UseCaseCategory>('all');
  const [selectedSubTab, setSelectedSubTab] = useState<'consumer' | 'pro'>('consumer');
  const [selected20Tab, setSelected20Tab] = useState<'deepseek' | 'grok' | 'router'>('deepseek');
  const [selected100Tab, setSelected100Tab] = useState<'multisub' | 'api100' | 'single100'>('multisub');
  const [selected200Tab, setSelected200Tab] = useState<'chatgptpro' | 'api200' | 'cloudgpu'>('chatgptpro');

  const filteredGuides =
    activeCategory === 'all' ? USE_CASE_GUIDES : USE_CASE_GUIDES.filter((g) => g.category === activeCategory);

  const ds20 = tokensFor(20, DS_FLASH);
  const ds100 = tokensFor(100, DS_PRO);
  const ds200 = tokensFor(200, DS_PRO);
  const frontier100 = tokensFor(100, FABLE);
  const frontier200 = tokensFor(200, FABLE);

  const topAAIntel = topAA ? model(topAA.modelId)?.aaIntelligence : model(FABLE)?.aaIntelligence;
  const topAAEng = topEng ? model(topEng.modelId)?.aaEngineering : model(FABLE)?.aaEngineering;

  return (
    <div className="space-y-12">
      {/* 1. HERO HEADER */}
      <div className="p-6 md:p-8 rounded-2xl bg-zinc-950 border border-zinc-800 relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium">
            <Compass className="w-3.5 h-3.5" />
            <span>NextVector Buyer&apos;s Guide • Plans checked {PLANS_CHECKED}</span>
          </div>

          <h2 className="heading-section">The 2026 Model Decision Matrix &amp; Budget Tradeoff Engine</h2>
          <p className="text-sm md:text-base text-zinc-400 font-sans leading-relaxed">
            Stop overpaying for AI. Match your task to the right plan or model, see what you get for{' '}
            <strong>$20, $100, and $200/month</strong>, and check what each plan includes before you subscribe.
          </p>
        </div>

        {/* Highlight Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-8 pt-8 border-t border-zinc-800/80">
          {topArenaPick && (
            <div>
              <span className="text-2xs font-mono text-zinc-400 uppercase block">Top Arena Model</span>
              <span className="text-lg font-bold text-zinc-100">{topArenaPick.modelName}</span>
              <span className="text-2xs text-emerald-400 block">
                {arenaRank(topArenaPick.modelId)} • ChatGPT Plus ($20), API
              </span>
            </div>
          )}
          {topGoogle && (
            <div>
              <span className="text-2xs font-mono text-zinc-400 uppercase block">Best Google Model</span>
              <span className="text-lg font-bold text-zinc-100">{topGoogle.name}</span>
              <span className="text-2xs text-emerald-400 block">
                {arenaRank(topGoogle.id)} • Google AI Ultra, API
              </span>
            </div>
          )}
          {topAnthropic && (
            <div>
              <span className="text-2xs font-mono text-zinc-400 uppercase block">Top Anthropic (Arena)</span>
              <span className="text-lg font-bold text-zinc-100">{topAnthropic.name}</span>
              <span className="text-2xs text-emerald-400 block">
                {arenaRank(topAnthropic.id)} • Claude Pro ($20), Max, API
              </span>
            </div>
          )}
          {(topAA || topEng) && (
            <div>
              <span className="text-2xs font-mono text-zinc-400 uppercase block">Top AA Intel &amp; Eng.</span>
              <span className="text-lg font-bold text-zinc-100">{topAA?.modelName ?? topEng?.modelName}</span>
              <span className="text-2xs text-emerald-400 block">
                AA Intel {topAAIntel ?? '—'} · Eng {topAAEng ?? '—'} • Max/Ultra, API
              </span>
            </div>
          )}
          {openPick && (
            <div>
              <span className="text-2xs font-mono text-zinc-400 uppercase block">Best Open-Weights</span>
              <span className="text-lg font-bold text-zinc-100">{openPick.modelName}</span>
              <span className="text-2xs text-emerald-400 block">
                {arenaRank(openPick.modelId)} • Open weights &amp; API
              </span>
            </div>
          )}
        </div>
        <p className="text-2xs text-zinc-400 mt-4">
          Arena ranks from arena.ai and Artificial Analysis indexes from artificialanalysis.ai, checked{' '}
          {MODEL_DATA_AS_OF}.
        </p>
      </div>

      {/* PLAN ACCESS CHECK */}
      <div className="p-4 md:p-5 rounded-2xl bg-amber-950/20 border border-amber-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1.5">
            <span className="eyebrow-warn">What each plan includes ({PLANS_CHECKED})</span>
            <p className="text-zinc-300 leading-relaxed font-sans text-xs">
              <strong>ChatGPT Plus ($20/mo)</strong> includes{' '}
              <strong>GPT-6.3 Astra, GPT-6.2 Astra, GPT-6.2 Sol, GPT-6.1 Sol/Terra, GPT-6 and GPT-5.6</strong>, plus
              Dots, expanded Codex and agentic actions. <strong>ChatGPT Pro ($100, $200 or $500/mo)</strong> adds
              frontier Pro models, Skydive live computer use, Ultrafast mode and up to $500/mo in API credits.
              <br className="my-1" />
              <strong>Claude Pro ($20/mo, $17/mo yearly)</strong> includes{' '}
              <strong>Opus 5.5, Sonnet 5.5 and Haiku 5.5</strong>, plus Claude Code, Duet, Science and Data.{' '}
              <strong>Claude Fable 5.2</strong> costs extra usage credits on Pro, is included up to half of the weekly
              limit on <strong>Claude Max ($100/mo, 5x Pro + $100 API credits)</strong>, and gets 10x Pro weekly usage
              (no 5-hour limit for verified accounts) + $200/mo in API credits on <strong>Claude Ultra ($200/mo)</strong>
              , Anthropic&apos;s new name for Max 20x.
              <br className="my-1" />
              <strong>Google AI Pro ($19.99/mo)</strong> includes{' '}
              <strong>Gemini 4 Neon and Gemini 4 Hydrogen</strong>, higher Antigravity limits and 5 TB storage;{' '}
              <strong>Google AI Ultra ($99.99 or $199.99/mo)</strong> adds <strong>Gemini 4 Carbon</strong>, Project
              Genie (Genie 4) early access and 20–30 TB storage. <strong>Cursor</strong> now redirects to{' '}
              <strong>Grok / Grok Build</strong> (Free $0, Plus $8/mo, Premium $30/mo).
            </p>
          </div>
        </div>
        <div className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 text-2xs font-bold">
          Checked on vendor pages
        </div>
      </div>

      {/* 2. THE MULTI-TIER BUDGET TRADEOFF ENGINE ($20, $100, $200) */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="Budget Planner"
          icon={<Coins className="w-4 h-4" />}
          title="Budget Tradeoff: Where Should You Spend Your AI Budget?"
          description="Pick your monthly budget. Compare a chat subscription, pay-per-use API credits, and other options."
          actions={
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none fade-right pr-4">
              <span className="text-2xs text-zinc-400 pr-1 hidden sm:inline">Budget:</span>
              {(['20', '100', '200'] as BudgetTier[]).map((b) => (
                <button
                  key={b}
                  onClick={() => setActiveBudget(b)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeBudget === b
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
                      : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  <span className="hidden sm:inline">${b} / Month</span>
                  <span className="sm:hidden">${b}/mo</span>
                </button>
              ))}
            </div>
          }
        />

        {/* ----------------- $20 BUDGET TIER ----------------- */}
        {activeBudget === '20' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs text-zinc-400">
                Options for a <strong>$20/Month</strong> budget:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full scrollbar-none fade-right pr-4">
                {[
                  { id: 'deepseek' as const, label: `~${ds20}M Tokens` },
                  { id: 'grok' as const, label: 'Grok Plus ($8) + API' },
                  { id: 'router' as const, label: 'Pay-As-You-Go' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelected20Tab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      selected20Tab === t.id
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
                        : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* $20 Path 1: Consumer Web Sub */}
              <div className="lg:col-span-4 rounded-2xl bg-zinc-950 border border-zinc-800 p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-400 whitespace-nowrap">
                      Option 1 (Chat Plan)
                    </span>
                    <span className="text-lg font-bold text-zinc-100 whitespace-nowrap">$20 / Month</span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">One Chat Subscription</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                    Buy <strong>ChatGPT Plus</strong> ($20), <strong>Claude Pro</strong> ($20, or $17/mo yearly) or{' '}
                    <strong>Google AI Pro</strong> ($19.99). Web, phone and desktop apps with zero setup.
                  </p>

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>ChatGPT Plus:</strong> {nameOf(ASTRA)} ({arenaRank(ASTRA)}), {nameOf(GPT62SOL)},{' '}
                        {nameOf(TERRA)}, Dots, expanded Codex, voice and image creation.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Claude Pro:</strong> {nameOf(OPUS)}, {nameOf(SONNET)}, Haiku 5.5, Claude Code, Duet,
                        Science, Data and Artifacts.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Google AI Pro:</strong> {nameOf(GEMINI_NEON)}, {nameOf(GEMINI_HYDROGEN)}, higher
                        Antigravity limits, Workspace apps and 5 TB storage.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-amber-400 pt-1">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Usage limits:</strong> Claude limits reset every 5 hours plus a weekly cap; Fable 5.2
                        uses extra credits on Pro. ChatGPT Plus caps apply. Neither $20 plan includes API credits.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-zinc-400">
                  Best for: Daily chat, writing, research, voice &amp; Workspace work.
                </div>
              </div>

              {/* $20 Path 2: Token Volume / Tool */}
              <div className="lg:col-span-4 rounded-2xl bg-zinc-950 border border-emerald-500/40 p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 whitespace-nowrap">
                      {selected20Tab === 'deepseek' && 'Option 2 (Token Volume)'}
                      {selected20Tab === 'grok' && 'Option 2 (Coding Agent)'}
                      {selected20Tab === 'router' && 'Option 2 (API Router)'}
                    </span>
                    <span className="text-lg font-bold text-emerald-400 whitespace-nowrap">
                      {selected20Tab === 'deepseek' && '$20 Total'}
                      {selected20Tab === 'grok' && '$8 + $12 / mo'}
                      {selected20Tab === 'router' && '$20 Deposit'}
                    </span>
                  </div>

                  {selected20Tab === 'deepseek' && (
                    <>
                      <h4 className="text-lg font-bold text-zinc-100 font-sans">
                        ~{ds20}M Tokens on {nameOf(DS_FLASH)}
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                        At <strong>{usd(inPrice(DS_FLASH))} in / {usd(outPrice(DS_FLASH))} out</strong> per 1M tokens,
                        $20 buys about <strong>{ds20} million tokens</strong> (3 parts input to 1 part output).{' '}
                        {aaSummary(DS_FLASH)}.
                      </p>
                      <div className="p-3 bg-zinc-900/60 rounded-lg space-y-1.5 text-xs text-zinc-300">
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Input price:</span>
                          <span className="text-emerald-400 font-mono font-semibold">
                            {usd(inPrice(DS_FLASH))} / 1M
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Output price:</span>
                          <span className="text-emerald-400 font-mono font-semibold">
                            {usd(outPrice(DS_FLASH))} / 1M
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Rough size:</span>
                          <span className="text-emerald-400 font-mono font-semibold">
                            ~{Math.round((ds20 * 750_000) / 100_000)} novels of text*
                          </span>
                        </div>
                      </div>
                      <p className="text-2xs text-zinc-400">
                        *Our estimate: 1M tokens ≈ 750,000 words; a novel ≈ 100,000 words.
                      </p>
                    </>
                  )}

                  {selected20Tab === 'grok' && (
                    <>
                      <h4 className="text-lg font-bold text-zinc-100 font-sans">
                        Grok Plus ($8) + $12 API Credits (formerly Cursor)
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                        Cursor&apos;s pricing page now redirects to Grok / Grok Build under The X Subscription.{' '}
                        <strong>Grok Plus ($8/mo)</strong> covers Grok Chat, Grok Build and Grok API access, leaving{' '}
                        <strong>$12/mo</strong> for third-party API calls ({nameOf(SONNET)}, {nameOf(DS_FLASH)}).
                      </p>
                      <div className="p-3 bg-zinc-900/60 rounded-lg space-y-1.5 text-xs text-zinc-300">
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Grok Plus:</span>
                          <span className="text-emerald-400 font-mono font-semibold">$8.00 / mo</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Third-party API pool:</span>
                          <span className="text-emerald-400 font-mono font-semibold">$12.00 / mo</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Need cloud agents?</span>
                          <span className="text-zinc-200 font-semibold">Grok Premium is $30/mo</span>
                        </div>
                      </div>
                    </>
                  )}

                  {selected20Tab === 'router' && (
                    <>
                      <h4 className="text-lg font-bold text-zinc-100 font-sans">
                        Pay Per Use Across Many Providers
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                        Put $20 into an API router (OpenRouter, Together) or direct API keys. You pay only for what you
                        use. <strong>No monthly plan.</strong>
                      </p>
                      <div className="p-3 bg-zinc-900/60 rounded-lg space-y-1.5 text-xs text-zinc-300">
                        {routerJobs.map((j) => (
                          <div key={j.label} className="flex justify-between gap-2">
                            <span className="text-zinc-400">{j.label}:</span>
                            <span className="text-zinc-300 font-mono font-semibold text-right">
                              {usd(j.cost)} ({nameOf(j.modelId)})
                            </span>
                          </div>
                        ))}
                        <div className="flex justify-between border-t border-zinc-800 pt-1.5 text-emerald-400 font-mono">
                          <span>Total spent:</span>
                          <span>
                            {usd(routerTotal)} (leaves {usd(20 - routerTotal)})
                          </span>
                        </div>
                      </div>
                      <p className="text-2xs text-zinc-400">
                        Our example at list prices: long answer = 5K tokens in, 2K out; code edit = 10K in, 2K out;
                        short question = 1K in, 500 out.
                      </p>
                    </>
                  )}

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    {selected20Tab === 'grok' ? (
                      <>
                        <div className="flex items-start gap-2 text-zinc-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>Grok Build includes Grok Chat and Grok API access inside the $8 Plus tier.</span>
                        </div>
                        <div className="flex items-start gap-2 text-zinc-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>
                            Upgrade to Grok Premium ($30/mo) for 4x Plus, Grok Bot, Origin app hosting and cloud agents.
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-start gap-2 text-zinc-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>No 5-hour chat limits. API rate limits still apply.</span>
                        </div>
                        <div className="flex items-start gap-2 text-zinc-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>Works with open apps (LibreChat, TypingMind, Cline, Aider).</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-emerald-400 font-semibold">
                  Best for: Developers who want the most use per dollar.
                </div>
              </div>

              {/* $20 Path 3: Free / Self-Hosted */}
              <div className="lg:col-span-4 rounded-2xl bg-zinc-950 border border-zinc-800 p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-400 whitespace-nowrap">
                      Option 3 (Zero Cost)
                    </span>
                    <span className="text-lg font-bold text-emerald-400 whitespace-nowrap">$0 / Month</span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">Free Tiers or Local Open Weights</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                    Use free vendor plans (ChatGPT Free with unlimited GPT-6 text, Claude Free, Google AI Free with{' '}
                    {nameOf(GEMINI_HYDROGEN)}, Grok Free) or run open weights locally.
                  </p>

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>{nameOf(QWEN_LOCAL)}</strong> ({model(QWEN_LOCAL)?.parameters}):{' '}
                        {aaSummary(QWEN_LOCAL)}. Fits one 24 GB GPU at 4-bit with Ollama or LM Studio.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Private: local prompts stay on your machine and work offline with no usage caps.</span>
                    </div>
                    <div className="flex items-start gap-2 text-amber-400">
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        Local models need strong hardware (RTX 4090/5090 or 32 GB+ Apple Silicon) and trail top paid
                        models.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-zinc-400">
                  Best for: Strict privacy, offline use &amp; zero-budget starters.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- $100 BUDGET TIER ----------------- */}
        {activeBudget === '100' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs text-zinc-400">
                Options for a <strong>$100/Month</strong> power-user budget:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full scrollbar-none fade-right pr-4">
                {[
                  { id: 'multisub' as const, label: 'Three-Plan Bundle' },
                  { id: 'api100' as const, label: `~${ds100}M Tokens` },
                  { id: 'single100' as const, label: 'One $100 Lab Plan' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelected100Tab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      selected100Tab === t.id
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
                        : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* $100 Path 1: Bundle */}
              <div
                className={`lg:col-span-4 rounded-2xl bg-zinc-950 border p-6 flex flex-col justify-between transition-colors ${
                  selected100Tab === 'multisub' ? 'border-emerald-500/40' : 'border-zinc-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-400 whitespace-nowrap">
                      Option 1 (Bundle)
                    </span>
                    <span className="text-lg font-bold text-zinc-100 whitespace-nowrap">$100 / Month</span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">Three Subscriptions + API Credits</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                    Combine OpenAI, Anthropic and Grok Build, and keep $30/mo for pay-per-use frontier API calls.
                  </p>

                  <div className="p-3 bg-zinc-900/60 rounded-lg space-y-1.5 text-xs text-zinc-300">
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">ChatGPT Plus:</span>
                      <span className="text-zinc-200 font-semibold text-right">$20 (GPT-6.3 Astra + Codex)</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">Claude Pro:</span>
                      <span className="text-zinc-200 font-semibold text-right">$20 (Opus 5.5 + Claude Code)</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">Grok Premium:</span>
                      <span className="text-zinc-200 font-semibold text-right">$30 (Grok Build + Origin)</span>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-zinc-800 pt-1.5 text-emerald-400">
                      <span>API credits:</span>
                      <span className="text-right font-mono">$30 / mo (pay per use)</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>When one chat plan hits its rate window, switch to the other.</span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Use the $30 API pool for {nameOf(FABLE)} or DeepSeek bulk jobs.</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-zinc-400">
                  Best for: Consultants, builders and leads who use every stack.
                </div>
              </div>

              {/* $100 Path 2: API Tokens */}
              <div
                className={`lg:col-span-4 rounded-2xl bg-zinc-950 border p-6 flex flex-col justify-between transition-colors ${
                  selected100Tab === 'api100' ? 'border-emerald-500/40' : 'border-zinc-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 whitespace-nowrap">
                      Option 2 (API Credits)
                    </span>
                    <span className="text-lg font-bold text-emerald-400 whitespace-nowrap">$100 in Credits</span>
                  </div>

                  <h4 className="text-lg font-bold text-zinc-100 font-sans">
                    ~{ds100}M Tokens on {nameOf(DS_PRO)}
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                    Buy API credits and run coding agents and scripts with them, through tools like Cline and Aider.
                  </p>

                  <div className="p-3 bg-zinc-900/60 rounded-lg space-y-1.5 text-xs text-zinc-300">
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">{nameOf(DS_PRO)}:</span>
                      <span className="text-emerald-400 font-mono font-semibold">~{ds100}M tokens</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">Top models instead:</span>
                      <span className="text-zinc-200 font-mono font-semibold text-right">
                        ~{frontier100}M tokens ({nameOf(FABLE)} / {nameOf(ASTRA)})
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">Repeat (cached) input:</span>
                      <span className="text-emerald-400 font-mono font-semibold">{cachedLine(DS_PRO)}</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    <div className="flex items-start gap-2 text-zinc-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Enough for automatic tests and code clean-up running in the background.</span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        Prompt caching cuts repeat costs: {nameOf(OPUS)} cached input is {cachedLine(OPUS)}.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-emerald-400 font-semibold">
                  Best for: Software engineers running coding agents a lot.
                </div>
              </div>

              {/* $100 Path 3: Single-Lab $100 Tier */}
              <div
                className={`lg:col-span-4 rounded-2xl bg-zinc-950 border p-6 flex flex-col justify-between transition-colors ${
                  selected100Tab === 'single100' ? 'border-emerald-500/40' : 'border-zinc-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-400 whitespace-nowrap">
                      Option 3 (Single Lab)
                    </span>
                    <span className="text-lg font-bold text-emerald-400 whitespace-nowrap">$100 / Month</span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">One $100 Lab Plan</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                    Put all $100 into the lab you rely on most for much higher caps and built-in API or storage perks.
                  </p>

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Claude Max ($100):</strong> 5x Pro usage, Fable 5.2 (up to 50% of weekly limit) and
                        $100/mo in API credits.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>ChatGPT Pro ($100):</strong> Frontier Pro models, Skydive computer use, Ultrafast mode
                        and API credits.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Google AI Ultra ($99.99):</strong> 5x Pro limits, {nameOf(GEMINI_CARBON)}, Project
                        Genie (Genie 4) early access, 20 TB storage and YouTube Premium Family.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Grok Super ($100):</strong> 15x Plus usage across Grok Chat and Grok Build.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-zinc-400">
                  Best for: Power users loyal to one ecosystem.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------- $200 BUDGET TIER ----------------- */}
        {activeBudget === '200' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs text-zinc-400">
                Options for a <strong>$200/Month</strong> heavy-user budget:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto max-w-full scrollbar-none fade-right pr-4">
                {[
                  { id: 'chatgptpro' as const, label: 'Top-Tier Plans ($200)' },
                  { id: 'api200' as const, label: `~${ds200}M Tokens` },
                  { id: 'cloudgpu' as const, label: 'Rented Cloud GPU' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelected200Tab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      selected200Tab === t.id
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
                        : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* $200 Path 1: Top plans */}
              <div
                className={`lg:col-span-4 rounded-2xl bg-zinc-950 border p-6 flex flex-col justify-between transition-colors ${
                  selected200Tab === 'chatgptpro' ? 'border-emerald-500/40' : 'border-zinc-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 whitespace-nowrap">
                      Option 1 (Top Plan)
                    </span>
                    <span className="text-lg font-bold text-emerald-400 whitespace-nowrap">$200 / Month</span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">
                    ChatGPT Pro ($200), Claude Ultra ($200) or Google AI Ultra ($199.99)
                  </h4>
                  <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                    Each lab&apos;s flagship $200 consumer tier for heavy daily sessions and frontier tools.
                  </p>

                  <div className="p-3 bg-zinc-900/60 rounded-lg space-y-1.5 text-xs text-zinc-300">
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">ChatGPT Pro ($200):</span>
                      <span className="text-emerald-400 font-semibold text-right">
                        Pro models + Skydive + Ultrafast
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">Claude Ultra ($200):</span>
                      <span className="text-emerald-400 font-semibold text-right">
                        10x weekly + Fable 5.2 + $200 API
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">Google AI Ultra ($199.99):</span>
                      <span className="text-emerald-400 font-semibold text-right">
                        20x Pro + {nameOf(GEMINI_CARBON)} + 30 TB
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">Grok Ultra ($200):</span>
                      <span className="text-zinc-200 font-semibold text-right">50x Plus usage (Grok Build)</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    <div className="flex items-start gap-2 text-zinc-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Claude Ultra</strong> (renamed from Max 20x) removes the 5-hour limit for verified
                        accounts and includes $200/mo in API credits.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Google AI Ultra</strong> includes highest Antigravity access, Genie 4 early access and
                        YouTube Premium Family.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-emerald-400 font-semibold">
                  Best for: People who hit the $20 limits every day.
                </div>
              </div>

              {/* $200 Path 2: API */}
              <div
                className={`lg:col-span-4 rounded-2xl bg-zinc-950 border p-6 flex flex-col justify-between transition-colors ${
                  selected200Tab === 'api200' ? 'border-emerald-500/40' : 'border-zinc-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-400 whitespace-nowrap">
                      Option 2 (API Credits)
                    </span>
                    <span className="text-lg font-bold text-zinc-100 whitespace-nowrap">$200 in Credits</span>
                  </div>

                  <h4 className="text-lg font-bold text-zinc-100 font-sans">API Credits for Many Agents</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                    Put $200 into API credits to run coding agents on long, many-step jobs.
                  </p>

                  <div className="p-3 bg-zinc-900/60 rounded-lg space-y-1.5 text-xs text-zinc-300">
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">{nameOf(DS_PRO)}:</span>
                      <span className="text-emerald-400 font-mono font-semibold">~{ds200}M tokens</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-zinc-400">Top models instead:</span>
                      <span className="text-zinc-200 font-mono font-semibold text-right">
                        ~{frontier200}M tokens ({nameOf(FABLE)} / {nameOf(ASTRA)})
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-zinc-800 pt-1.5 text-emerald-400">
                      <span>Agents:</span>
                      <span>Run several at once</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        Full access to <strong>{nameOf(FABLE)}</strong> ({priceLine(FABLE)}) and{' '}
                        <strong>{nameOf(ASTRA)}</strong> ({priceLine(ASTRA)}).
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Pay only for what you use. No monthly plan.</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-zinc-400">
                  Best for: AI engineers and teams building agents.
                </div>
              </div>

              {/* $200 Path 3: Cloud GPU */}
              <div
                className={`lg:col-span-4 rounded-2xl bg-zinc-950 border p-6 flex flex-col justify-between transition-colors ${
                  selected200Tab === 'cloudgpu' ? 'border-emerald-500/40' : 'border-zinc-800'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-2xs font-mono uppercase px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-400 whitespace-nowrap">
                      Option 3 (Cloud GPU)
                    </span>
                    <span className="text-lg font-bold text-emerald-400 whitespace-nowrap">$250+ / Month</span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">Rent a Cloud GPU (RunPod / Lambda)</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                    Rent one 24 GB graphics card all month and run an open model on it. RunPod lists an RTX 4090 at
                    $0.34 to $0.89 per hour: about $250 to $650 for a full month (730 hours). This is over the $200
                    budget.
                  </p>

                  <div className="space-y-2 pt-2 text-xs font-sans">
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Fixed cost:</strong> No per-message fees. You pay for GPU time.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Your data:</strong> Prompts stay on your rented server. No AI company sees them.
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-zinc-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Run {nameOf(QWEN_LOCAL)} or your own fine-tuned version of it.</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-zinc-800 text-xs text-zinc-400">
                  Best for: Strict privacy rules and non-stop batch jobs.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Budget Takeaway Summary Box */}
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex items-start gap-3 text-xs font-sans">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-zinc-200">NextVector Rule of Thumb:</span>
            {activeBudget === '20' && (
              <p className="text-zinc-400 leading-relaxed">
                For most people, one ~$20 plan is enough. <strong>ChatGPT Plus ($20)</strong> gives you{' '}
                {nameOf(ASTRA)} ({arenaRank(ASTRA)}), Dots, expanded Codex, voice and image creation.{' '}
                <strong>Claude Pro ($20)</strong> gives you {nameOf(OPUS)} ({arenaRank(OPUS)}), {nameOf(SONNET)}, Haiku
                5.5 and Claude Code ({nameOf(FABLE)} uses extra credits). <strong>Google AI Pro ($19.99)</strong> suits
                Workspace users with {nameOf(GEMINI_NEON)}, {nameOf(GEMINI_HYDROGEN)}, higher Antigravity limits and 5 TB
                of storage. For coding on a budget, <strong>Grok Plus ($8) + $12 of API credits</strong> or{' '}
                <strong>$20 of API credits (~{ds20}M tokens on {nameOf(DS_FLASH)})</strong> avoids 5-hour chat limits.
              </p>
            )}
            {activeBudget === '100' && (
              <p className="text-zinc-400 leading-relaxed">
                At $100/mo, do not buy five separate plans. Developers:{' '}
                <strong>Grok Premium ($30/mo for Grok Build, formerly Cursor) + $70 of API credits</strong> (a cheap
                model like {nameOf(DS_PRO)} for bulk work, {nameOf(FABLE)} or {nameOf(ASTRA)} for hard problems).
                Everyone else: one $100 plan from the lab you use most (
                <strong>Claude Max $100, ChatGPT Pro $100, Google AI Ultra $99.99 or Grok Super $100</strong>).
              </p>
            )}
            {activeBudget === '200' && (
              <p className="text-zinc-400 leading-relaxed">
                At $200/mo, choose by how you work. If you want everything inside one app, take{' '}
                <strong>
                  ChatGPT Pro ($200), Claude Ultra ($200, formerly Max 20x — includes $200/mo in API credits), Google AI
                  Ultra ($199.99) or Grok Ultra ($200)
                </strong>
                . If you write code and run terminal agents (Cline, Claude Code, Aider),{' '}
                <strong>$200 of API credits</strong> buys about {ds200}M tokens of {nameOf(DS_PRO)}, or about{' '}
                {frontier200}M tokens of {nameOf(FABLE)} / {nameOf(ASTRA)}.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE USE-CASE DECISION MATRIX */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="Pick by Task"
          icon={<Cpu className="w-4 h-4" />}
          title="When to Use Which Model: Use-Case Matrix"
          description={`Ranks and prices from our model data (checked ${MODEL_DATA_AS_OF}). Plan access checked ${PLANS_CHECKED}.`}
          actions={
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full scrollbar-none fade-right pr-4">
              {[
                { label: 'All Tasks', value: 'all' },
                { label: 'Coding & Agents', value: 'coding' },
                { label: 'Hard Thinking', value: 'reasoning' },
                { label: 'Long Documents', value: 'context' },
                { label: 'High Volume', value: 'rag' },
              ].map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setActiveCategory(cat.value as UseCaseCategory)}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeCategory === cat.value
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
                      : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          }
        />

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGuides.map((guide) => (
            <div
              key={guide.id}
              className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 space-y-5 flex flex-col justify-between hover:border-zinc-700 transition-colors"
            >
              <div className="space-y-4">
                <div className="border-b border-zinc-800 pb-3">
                  <span className="eyebrow block mb-1">{guide.subtitle}</span>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">{guide.title}</h4>
                  <p className="text-xs text-zinc-400 mt-1 font-sans leading-relaxed">{guide.description}</p>
                </div>

                <div className="space-y-3">
                  {/* Best Pick */}
                  <div className="p-3 rounded-lg bg-zinc-900/60 flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-2xs font-mono uppercase font-bold px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300">
                          🥇 Best Pick
                        </span>
                        <span className="text-xs text-zinc-400">{arenaText(guide.frontierPick.modelId)}</span>
                      </div>
                      <button
                        onClick={() => onSelectModel(guide.frontierPick.modelId)}
                        className="tap text-sm font-bold text-zinc-100 hover:text-emerald-400 cursor-pointer transition-colors inline-flex items-center gap-1 text-left"
                      >
                        <span>{nameOf(guide.frontierPick.modelId)}</span>
                        <ArrowRight className="w-3 h-3 text-zinc-400" />
                      </button>
                      <p className="text-2xs text-zinc-400 leading-normal font-sans">
                        {guide.frontierPick.why} <span className="text-zinc-300">({guide.frontierPick.badge})</span>
                      </p>
                      <div className="text-2xs text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded-lg">
                        {guide.frontierPick.tierAvailability}
                      </div>
                    </div>
                    <span className="text-2xs font-mono text-zinc-300 bg-zinc-800 px-2 py-1 rounded-lg shrink-0">
                      {usd(inPrice(guide.frontierPick.modelId))} / 1M in
                    </span>
                  </div>

                  {/* Value Pick */}
                  <div className="p-3 rounded-lg bg-emerald-950/25 flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-2xs font-mono uppercase font-bold px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300">
                          Best Value
                        </span>
                        <span className="text-2xs font-mono text-emerald-400 font-bold">
                          {cheaperPct(guide.frontierPick.modelId, guide.valuePick.modelId)}% cheaper
                        </span>
                      </div>
                      <button
                        onClick={() => onSelectModel(guide.valuePick.modelId)}
                        className="tap text-sm font-bold text-zinc-100 hover:text-emerald-400 cursor-pointer transition-colors inline-flex items-center gap-1 text-left"
                      >
                        <span>{nameOf(guide.valuePick.modelId)}</span>
                        <ArrowRight className="w-3 h-3 text-zinc-400" />
                      </button>
                      <p className="text-2xs text-zinc-300 leading-normal font-sans">{guide.valuePick.why}</p>
                      <div className="text-2xs text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded-lg">
                        {guide.valuePick.tierAvailability}
                      </div>
                    </div>
                    <span className="text-2xs font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-1 rounded-lg shrink-0">
                      {usd(inPrice(guide.valuePick.modelId))} / 1M in
                    </span>
                  </div>

                  {/* Lighter & Open-weights row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <button
                      onClick={() => onSelectModel(guide.speedPick.modelId)}
                      className="p-3 rounded-lg bg-zinc-900/60 hover:bg-zinc-900 text-left transition-colors cursor-pointer group"
                    >
                      <span className="text-2xs font-mono text-zinc-400 block uppercase">Lighter Pick</span>
                      <span className="text-zinc-200 font-semibold group-hover:text-emerald-400 transition-colors flex items-center gap-1 mt-0.5">
                        {nameOf(guide.speedPick.modelId)}
                        <ArrowRight className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                      <p className="text-2xs text-zinc-400 mt-0.5">{guide.speedPick.metric}</p>
                      <span className="text-2xs text-zinc-400 block mt-1">{guide.speedPick.tierAvailability}</span>
                    </button>

                    {guide.localPick && (
                      <button
                        onClick={() => guide.localPick && onSelectModel(guide.localPick.modelId)}
                        className="p-3 rounded-lg bg-zinc-900/60 hover:bg-zinc-900 text-left transition-colors cursor-pointer group"
                      >
                        <span className="text-2xs font-mono text-zinc-400 block uppercase">Open-Weights</span>
                        <span className="text-zinc-200 font-semibold group-hover:text-emerald-400 transition-colors flex items-center gap-1 mt-0.5">
                          {nameOf(guide.localPick.modelId)}
                          <ArrowRight className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </span>
                        <p className="text-2xs text-emerald-400 mt-0.5">{model(guide.localPick.modelId)?.license}</p>
                        <span className="text-2xs text-zinc-400 block mt-1">{guide.localPick.tierAvailability}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-zinc-800 pt-3 text-2xs text-zinc-400 font-sans">
                <span className="font-bold text-zinc-300">NextVector Take: </span>
                {guide.proTip}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SUBSCRIPTION BUYER'S GUIDE MATRIX ($20-$30 vs $100-$200+) */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="Subscription Buyer's Guide"
          icon={<Sparkles className="w-4 h-4" />}
          title="Which Paid Plan Should You Buy?"
          description={`Side-by-side plans, checked on each vendor's pricing page on ${PLANS_CHECKED}. US prices; other countries can differ.`}
          actions={
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setSelectedSubTab('consumer')}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap ${
                  selectedSubTab === 'consumer'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                }`}
              >
                $20 – $30 Plans
              </button>
              <button
                onClick={() => setSelectedSubTab('pro')}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap ${
                  selectedSubTab === 'pro'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                }`}
              >
                $100 – $200+ Plans
              </button>
            </div>
          }
        />

        {/* $20 - $30 PLANS */}
        {selectedSubTab === 'consumer' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {/* Claude Pro */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-500/50 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow">Anthropic</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300">
                      $20 / mo
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">Claude Pro</h4>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                    <strong>Opus 5.5</strong>, <strong>Sonnet 5.5</strong> and <strong>Haiku 5.5</strong> on web,
                    desktop and mobile. $17/mo billed annually ($200/yr). Free tier ($0) includes Artifacts and Claude
                    Design/Slides/Docs.
                  </p>

                  <div className="p-3 rounded-lg bg-zinc-900/60 space-y-1.5 text-xs">
                    <div className="flex justify-between items-center text-emerald-300 font-semibold">
                      <span>{nameOf(OPUS)}</span>
                      <span className="text-2xs font-mono text-zinc-400 font-normal">{arenaText(OPUS)}</span>
                    </div>
                    <div className="flex justify-between items-center text-emerald-400 font-semibold">
                      <span>{nameOf(SONNET)}</span>
                      <span className="text-2xs font-mono text-zinc-400 font-normal">{arenaText(SONNET)}</span>
                    </div>
                    <div className="flex justify-between items-center text-zinc-300">
                      <span>Claude Haiku 5.5</span>
                      <span className="text-2xs text-zinc-400 font-normal">Fastest daily tier</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Claude Code, Claude Duet, Claude Science</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Claude Data + Sheets/Whiteboards (beta)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Claude in Chrome &amp; Microsoft 365</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-amber-950/25 text-2xs text-amber-300 leading-tight">
                    <strong>Note:</strong> {nameOf(FABLE)} (AA Intel {model(FABLE)?.aaIntelligence ?? '—'}, AA Eng{' '}
                    {model(FABLE)?.aaEngineering ?? '—'}) is paid with extra usage credits on Pro, or included in Max
                    ($100) &amp; Ultra ($200).
                  </div>
                </div>
                <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                  <strong className="text-emerald-300">Best for:</strong> Writers, researchers &amp; Claude Code users.
                </div>
              </div>

              {/* ChatGPT Plus */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-500/50 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow">OpenAI</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300">
                      $20 / mo
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">ChatGPT Plus</h4>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                    Advanced reasoning with <strong>GPT-6.3 Astra</strong>, <strong>GPT-6.2 Astra</strong>,{' '}
                    <strong>GPT-6.2 Sol</strong>, <strong>GPT-6.1 Sol/Terra</strong>, <strong>GPT-6</strong> and{' '}
                    <strong>GPT-5.6</strong>.
                  </p>

                  <div className="p-3 rounded-lg bg-zinc-900/60 space-y-1.5 text-xs">
                    {[ASTRA, GPT62SOL, TERRA].map((id, i) => (
                      <div
                        key={id}
                        className={`flex justify-between items-center ${i === 0 ? 'text-emerald-400 font-semibold' : 'text-zinc-300'}`}
                      >
                        <span>{nameOf(id)}</span>
                        <span className="text-2xs font-mono text-zinc-400 font-normal">{arenaText(id)}</span>
                      </div>
                    ))}
                    <div className="border-t border-zinc-800 pt-1 text-2xs text-zinc-400 flex justify-between">
                      <span>{nameOf(LUNA)}</span>
                      <span className="font-mono">{arenaText(LUNA)}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Dots proactive assistant &amp; agentic actions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Expanded Codex across desktop, web &amp; mobile</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Voice chats, image creation &amp; deep research</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-amber-950/25 text-2xs text-amber-300 leading-tight">
                    <strong>Lower tiers:</strong> Free ($0, unlimited GPT-6 text chats, limited uploads/voice/Codex)
                    and Go ($8/mo, higher limits &amp; longer memory, may include ads).
                  </div>
                </div>
                <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                  <strong className="text-emerald-300">Best for:</strong> All-round use, #1 Arena chat &amp; Codex.
                </div>
              </div>

              {/* Google AI Pro */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-500/50 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow">Google</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300">
                      $19.99 / mo
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">Google AI Pro</h4>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                    <strong>{nameOf(GEMINI_NEON)}</strong> and <strong>{nameOf(GEMINI_HYDROGEN)}</strong> with 4x Free
                    usage, plus 5 TB of Google storage ($199.99/yr).
                  </p>

                  <div className="p-3 rounded-lg bg-zinc-900/60 space-y-1.5 text-xs">
                    <div className="flex justify-between items-center text-emerald-400 font-semibold">
                      <span>{nameOf(GEMINI_NEON)}</span>
                      <span className="text-2xs font-mono text-zinc-400 font-normal">{arenaText(GEMINI_NEON)}</span>
                    </div>
                    <div className="flex justify-between items-center text-zinc-300">
                      <span>{nameOf(GEMINI_HYDROGEN)}</span>
                      <span className="text-2xs font-mono text-zinc-400 font-normal">
                        {arenaText(GEMINI_HYDROGEN)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Higher rate limits in Google Antigravity</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Gemini in Docs, Sheets, Drive, Slides, Gmail &amp; Vids</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>5 TB storage &amp; YouTube Premium Lite</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-emerald-950/25 text-2xs text-emerald-400 leading-tight">
                    <strong>Lower tiers:</strong> Free ($0, Gemini 4 Hydrogen, 15 GB) and Google AI Plus ($4.99/mo, 2x
                    Free usage, 400 GB, Gmail integration).
                  </div>
                </div>
                <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                  <strong className="text-emerald-300">Best for:</strong> Google Workspace &amp; Antigravity users.
                </div>
              </div>

              {/* Grok Premium (Grok Build / formerly Cursor) */}
              <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-500/50 transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="eyebrow">xAI • Formerly Cursor</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300">
                      $30 / mo
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-100 font-sans">Grok Premium (Grok Build)</h4>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                    Cursor&apos;s pricing page now redirects to Grok / Grok Build under The X Subscription. Premium gives
                    4x Plus usage for coding &amp; app hosting.
                  </p>

                  <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Grok Chat, Grok Build, Grok Bot &amp; video generation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Code &amp; app hosting via Origin</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Cloud agents &amp; automations (4x Plus usage)</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-amber-950/25 text-2xs text-amber-300 leading-tight">
                    <strong>Note:</strong> Free ($0) &amp; Plus ($8/mo: Grok Chat, Grok Build, Grok API access) also
                    available. Third-party models inside Grok Build are billed separately.
                  </div>
                </div>
                <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                  <strong className="text-emerald-300">Best for:</strong> Grok Build agents &amp; Origin app hosting.
                </div>
              </div>
            </div>

            <p className="text-2xs text-zinc-400">
              Also checked (vendor-listed): <strong>Perplexity</strong> offers Free ($0), Pro ($20/mo or $200/yr), and
              Max ($200/mo).
            </p>
          </div>
        )}

        {/* $100 - $200+ PLANS */}
        {selectedSubTab === 'pro' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {/* ChatGPT Pro */}
            <div className="rounded-2xl bg-zinc-950 border border-emerald-500/40 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-400 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">OpenAI</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold">
                    $100 / $200 / $500
                  </span>
                </div>
                <h4 className="text-lg font-bold text-zinc-100 font-sans">ChatGPT Pro</h4>
                <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                  Three usage tiers ($100, $200, or $500/mo) with frontier Pro models, live computer use and API
                  credits.
                </p>
                <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Skydive live computer use &amp; Ultrafast mode</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Maximum deep research, memory &amp; Codex sessions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Up to $500/mo in OpenAI API credits</span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                <strong className="text-emerald-300">Best for:</strong> Heavy ChatGPT users &amp; founders.
              </div>
            </div>

            {/* Claude Max & Ultra */}
            <div className="rounded-2xl bg-zinc-950 border border-emerald-500/40 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-400 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">Anthropic</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold">
                    $100 / $200
                  </span>
                </div>
                <h4 className="text-lg font-bold text-zinc-100 font-sans">Claude Max &amp; Ultra</h4>
                <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                  <strong>Max ($100/mo):</strong> 5x Pro usage every 5 hours &amp; week. <strong>Ultra ($200/mo)</strong>{' '}
                  (renamed from Max 20x): no 5-hour limit for verified accounts and 10x Pro weekly usage.
                </p>
                <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{nameOf(FABLE)} included (up to half of weekly limit)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>$100/mo API credits (Max) or $200/mo API credits (Ultra)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>All Pro apps: Claude Code, Duet, Science &amp; Data</span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                <strong className="text-emerald-300">Best for:</strong> Heavy Claude Code users &amp; researchers.
              </div>
            </div>

            {/* Google AI Ultra */}
            <div className="rounded-2xl bg-zinc-950 border border-emerald-500/40 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-400 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">Google</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold">
                    $99.99 / $199.99
                  </span>
                </div>
                <h4 className="text-lg font-bold text-zinc-100 font-sans">Google AI Ultra</h4>
                <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                  <strong>$99.99/mo</strong> (5x Pro limits, 20 TB) or <strong>$199.99/mo</strong> (20x Pro limits, 30
                  TB) with <strong>{nameOf(GEMINI_CARBON)}</strong> ({arenaText(GEMINI_CARBON)}).
                </p>
                <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Highest Google Antigravity access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Early access to Project Genie (Genie 4)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>20–30 TB storage &amp; YouTube Premium Family</span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                <strong className="text-emerald-300">Best for:</strong> Creators, Antigravity &amp; heavy Google users.
              </div>
            </div>

            {/* Top-Model API Keys */}
            <div className="rounded-2xl bg-zinc-950 border border-emerald-500/40 p-6 flex flex-col justify-between space-y-4 hover:border-emerald-400 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="eyebrow">Direct API</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold">
                    $100 – $200 Pool
                  </span>
                </div>
                <h4 className="text-lg font-bold text-zinc-100 font-sans">Top-Model API Keys</h4>
                <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                  Pay-per-use access to <strong>{nameOf(FABLE)}</strong> ({priceLine(FABLE)}) and{' '}
                  <strong>{nameOf(ASTRA)}</strong> ({priceLine(ASTRA)}).
                </p>
                <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      Top AA Intel ({model(FABLE)?.aaIntelligence ?? '—'}) &amp; #1 Arena ({arenaText(ASTRA)})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      Cached input: {cachedLine(FABLE)} ({nameOf(FABLE)}) / {cachedLine(ASTRA)} ({nameOf(ASTRA)})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>
                      Runs coding agents (Claude Code, Cline, Aider)
                      {model(ASTRA)?.pricing.note ? ` · ${nameOf(ASTRA)}: ${model(ASTRA)?.pricing.note}` : ''}
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                <strong className="text-emerald-300">Best for:</strong> Developers building agents &amp; automation.
              </div>
            </div>

            {/* Rented Cloud GPU */}
            <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-6 flex flex-col justify-between space-y-4 hover:border-zinc-700 transition-colors">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-mono font-bold text-zinc-400 uppercase">Self-Hosted Cloud</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-zinc-900 text-zinc-300 font-bold">
                    $250+ / mo
                  </span>
                </div>
                <h4 className="text-lg font-bold text-zinc-100 font-sans">Rented Cloud GPU</h4>
                <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                  One 24 GB cloud GPU (for example an RTX 4090 on RunPod at $0.34–$0.89/hr) running{' '}
                  <strong>{nameOf(QWEN_LOCAL)}</strong> all day with vLLM. Also compare <strong>Grok Super ($100)</strong>{' '}
                  and <strong>Grok Ultra ($200)</strong> for hosted Grok Build agents.
                </p>
                <div className="space-y-1.5 text-xs text-zinc-300 font-sans pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>Fixed monthly cost, no per-message fees</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>Your prompts stay on your own server</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>No AI company usage limits</span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-800 text-2xs text-zinc-400">
                <strong className="text-zinc-300">Best for:</strong> Strict privacy &amp; non-stop batch jobs.
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
