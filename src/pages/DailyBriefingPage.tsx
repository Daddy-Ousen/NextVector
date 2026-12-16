import React from 'react';
import { MOCK_DAILY_BRIEFING } from '../data/mockData';
import { SEOHead } from '../components/common/SEOHead';
import { Sparkles, Printer, ShieldCheck, Mail, ArrowRight } from 'lucide-react';
import { NextVectorLogo } from '../components/common/NextVectorLogo';

interface DailyBriefingPageProps {
  onSelectArticle: (slug: string) => void;
}

function toBriefingIsoDate(dateLabel: string): string {
  const parsed = new Date(dateLabel);
  if (Number.isNaN(parsed.getTime())) {
    return '2026-12-16T06:00:00Z';
  }
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T06:00:00Z`;
}

export const DailyBriefingPage: React.FC<DailyBriefingPageProps> = ({ onSelectArticle }) => {
  const briefing = MOCK_DAILY_BRIEFING;

  const handlePrint = () => {
    window.print();
  };

  const briefingSchema = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: `NextVector Daily Intelligence Briefing: ${briefing.date}`,
    description: briefing.summary,
    datePublished: toBriefingIsoDate(briefing.date),
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: 'NextVector',
      url: 'https://nextvector.rhasan.online',
    },
    author: {
      '@type': 'Person',
      name: 'Robiul Hasan',
      url: 'https://rhasan.online',
    },
  };

  return (
    <div className="max-w-3xl mx-auto space-y-10 pb-20">
      <SEOHead
        title={`Daily AI Briefing (${briefing.date}) — Latest AI Info | NextVector`}
        description={`Executive 3-minute intelligence briefing: ${briefing.summary.slice(0, 160)}...`}
        canonicalPath="/briefing"
        schemaData={briefingSchema}
        tags={['daily AI briefing', 'latest AI info', 'AI news today', 'frontier models briefing']}
      />
      {/* Header */}
      <div className="border-b border-zinc-800 pb-6 pt-2">
        <div className="flex items-center justify-between gap-2 sm:gap-4 mb-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <NextVectorLogo size={22} withContainer={true} showWordmark={false} />
            <div className="eyebrow flex items-center gap-1.5 sm:gap-2 truncate">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">The Morning Vector • Executive Edition</span>
              <span className="sm:hidden">The Morning Vector</span>
            </div>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 transition-colors shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print Scan</span>
            <span className="sm:hidden">Print</span>
          </button>
        </div>

        <h1 className="heading-page">
          Daily Intelligence Briefing
        </h1>
        <div className="text-sm text-zinc-400 mt-2">
          {briefing.date} • Estimated Read Time: 3 minutes
        </div>

        {/* Executive Summary Block */}
        <p className="mt-6 pl-4 border-l-2 border-emerald-500 text-zinc-200 text-base leading-relaxed">
          {briefing.summary}
        </p>
      </div>

      {/* Structured Briefing Items */}
      <div className="space-y-8">
        {briefing.items.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-2xl bg-zinc-950 border border-zinc-800/90 p-6 md:p-8 space-y-4 hover:border-zinc-700 transition-colors shadow-lg"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-zinc-400">0{idx + 1}.</span>
                <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 uppercase text-zinc-300">
                  {item.category}
                </span>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold ${
                  item.urgency === 'Critical Signal'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-zinc-900 text-zinc-300 border border-zinc-700'
                }`}
              >
                {item.urgency}
              </span>
            </div>

            <h3 className="text-xl font-bold text-zinc-100 font-sans leading-snug">
              {item.headline}
            </h3>

            <div className="space-y-3 text-sm font-sans">
              <div>
                <strong className="text-zinc-200 block text-xs font-mono uppercase text-zinc-400 mb-1">
                  The Development:
                </strong>
                <p className="text-zinc-300 leading-relaxed">{item.summary}</p>
              </div>

              <div className="p-3.5 bg-zinc-900/60 rounded-lg border border-zinc-800/80">
                <strong className="eyebrow block mb-1">
                  Why It Matters:
                </strong>
                <p className="text-zinc-200 leading-relaxed text-xs md:text-sm">
                  {item.whyItMatters}
                </p>
              </div>
            </div>

            {item.articleSlug && (
              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => onSelectArticle(item.articleSlug!)}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1 hover:underline"
                >
                  <span>Read the full story</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Direct Newsletter Delivery Subscription Box */}
      <div className="rounded-2xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 border border-emerald-500/30 p-8 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
          <div className="flex items-center gap-3">
            <NextVectorLogo size={28} withContainer={true} showWordmark={false} />
            <div>
              <div className="eyebrow flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" />
                <span>The Morning Vector</span>
              </div>
              <h4 className="text-lg font-bold text-zinc-100 font-sans mt-0.5">
                Get Tomorrow's Briefing Delivered to Your Inbox
              </h4>
            </div>
          </div>
          <span className="text-2xs font-mono uppercase px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold shrink-0">
            Published Every Weekday
          </span>
        </div>

        <p className="text-xs md:text-sm text-zinc-300 font-sans leading-relaxed">
          A short AI and technology briefing for researchers, engineers, and tech leaders. Free on Substack.
        </p>

        <div className="mt-5">
          <div className="rounded-2xl overflow-hidden bg-white shadow-xl border border-zinc-700/60 max-w-xl">
            <iframe
              src="https://nextvectorr.substack.com/embed"
              width="100%"
              height="155"
              style={{ border: 'none', background: 'white', display: 'block' }}
              frameBorder="0"
              scrolling="no"
              title="Subscribe to The Morning Vector on Substack"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-400 mt-3 px-1 max-w-xl">
            <span className="flex items-center gap-1.5 text-zinc-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Official Substack Verification & Instant Dispatch
            </span>
            <a
              href="https://nextvectorr.substack.com/archive"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 underline"
            >
              Past Editions Archive ↗
            </a>
          </div>
        </div>
      </div>

      {/* Verification footer */}
      <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-center space-y-2 text-xs text-zinc-400">
        <div className="flex items-center justify-center gap-1.5 text-zinc-400 font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Curated by NextVector Editorial Board</span>
        </div>
        <p>
          Each item has been verified against primary technical source papers, engineering logs, or hardware patents.
        </p>
      </div>
    </div>
  );
};
