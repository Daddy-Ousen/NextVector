import React from 'react';
import { SubscriptionGuide, PLANS_CHECKED } from '../components/models/SubscriptionGuide';
import { SEOHead } from '../components/common/SEOHead';
import { Sparkles, ShieldCheck, ArrowRight, DollarSign } from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';
import { GUIDE_PICKS } from '../data/showdownsData';

interface SubscriptionsPageProps {
  onSelectModel: (modelId: string) => void;
  onNavigate: (path: string) => void;
}

const topArena = GUIDE_PICKS.find((p) => p.id === 'top-arena');
const topAA = GUIDE_PICKS.find((p) => p.id === 'aa-intelligence');
const topEng = GUIDE_PICKS.find((p) => p.id === 'aa-engineering');

export const SubscriptionsPage: React.FC<SubscriptionsPageProps> = ({
  onSelectModel,
  onNavigate,
}) => {
  // Plan facts copied from vendor pricing pages on PLANS_CHECKED (see SubscriptionGuide.tsx header)
  const subscriptionFaqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is the best AI subscription to get in 2026?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `For most people, ChatGPT Plus ($20/mo), Claude Pro ($20/mo) or Google AI Pro ($19.99/mo). ChatGPT Plus includes ${topArena?.modelName ?? 'GPT-6.3 Astra'} (${topArena?.metric ?? 'Arena #1'}), GPT-6.2 Astra, GPT-6.2 Sol, GPT-6.1 Sol/Terra, GPT-6 and GPT-5.6, plus Dots, Codex, voice chats and image creation. Claude Pro includes Opus 5.5, Sonnet 5.5, Haiku 5.5, Claude Code, Claude Duet, Claude Science and Claude Data, with ${topAA?.modelName ?? 'Claude Fable 5.2'} available via extra usage credits or included in Claude Max ($100/mo) and Claude Ultra ($200/mo). Google AI Pro includes Gemini 4 Neon and Gemini 4 Hydrogen, higher Antigravity limits, Workspace integration and 5 TB of storage. Plans checked ${PLANS_CHECKED}.`,
        },
      },
      {
        '@type': 'Question',
        name: 'Is Claude Pro or ChatGPT Plus better for coding?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Claude Pro ($20/mo) includes Opus 5.5, Sonnet 5.5, Haiku 5.5 and Claude Code, while Anthropic's ${topEng?.modelName ?? 'Claude Fable 5.2'} leads the Artificial Analysis Engineering Index (${topEng?.metric.replace('AA Engineering Index ', '') ?? '73'}) and is available via extra usage credits on Pro or included in Claude Max ($100/mo) and Claude Ultra ($200/mo). ChatGPT Plus ($20/mo) includes ${topArena?.modelName ?? 'GPT-6.3 Astra'} (${topArena?.metric ?? 'Arena #1'}) and expanded Codex across desktop, web and mobile. For a dedicated coding workspace, Grok Premium ($30/mo) covers Grok Build (formerly Cursor).`,
        },
      },
      {
        '@type': 'Question',
        name: 'Is the ChatGPT Pro subscription worth it?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'ChatGPT Pro comes in three tiers: $100, $200 and $500 per month. It adds frontier Pro models, Skydive live computer use, Ultrafast mode, maximum deep research and memory, and up to $500/mo in API credits. It is worth it only if you hit Plus limits every day; most people get more from a $20 plan plus pay-per-use API credits.',
        },
      },
      {
        '@type': 'Question',
        name: 'What is the best AI setup for a $100/month budget?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'For developers: Grok Premium ($30/mo for Grok Build, formerly Cursor) or Claude Pro ($20/mo) plus $70–$80 of API credits (a cheap model such as DeepSeek for bulk work, and Claude Fable 5.2 or GPT-6.3 Astra for hard problems). For everyone else: one $100 plan from the lab you use most (Claude Max $100/mo, ChatGPT Pro $100/mo, Google AI Ultra $99.99/mo or Grok Super $100/mo).',
        },
      },
    ],
  };

  return (
    <div className="space-y-10 pb-24">
      <SEOHead
        title="Best AI Subscriptions to Get (2026 Buyer's Guide) — ChatGPT Plus vs Claude Pro | NextVector"
        description={`Plain-English 2026 AI subscription buyer's guide. Compare ChatGPT Plus ($20), Claude Pro ($20), Google AI Pro ($19.99), Grok Premium ($30, formerly Cursor) and the $100–$200 plans. Prices checked on vendor pages ${PLANS_CHECKED}.`}
        canonicalPath="/subscriptions"
        schemaData={subscriptionFaqSchema}
        tags={[
          'Best AI Subscription',
          'Best AI Subscription to Get',
          'ChatGPT Plus vs Claude Pro',
          'AI Plans Comparison',
          'ChatGPT Pro',
          'Claude Ultra',
          'Google AI Pro',
          'Grok Build',
          'AI Buyer Guide 2026',
        ]}
      />

      <PageHeader
        eyebrow={<>2026 AI Buyer&apos;s Guide</>}
        icon={<Sparkles className="w-4 h-4" />}
        title={
          <>
            Best AI Subscriptions to Get in 2026 <span className="text-zinc-400">— ChatGPT Plus vs Claude Pro</span>
          </>
        }
        description="A plain breakdown of the $20–$30/mo plans, $100/mo power-user setups, and $100–$200+ top tiers. Zero vendor commissions."
      />

      <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 text-zinc-300">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Independent. NextVector receives no affiliate commissions or vendor payments.</span>
        </div>
        <button
          onClick={() => onNavigate('/compare/claude-vs-chatgpt')}
          className="tap text-emerald-400 hover:underline inline-flex items-center gap-1 shrink-0 font-bold cursor-pointer"
        >
          <span>View Claude vs ChatGPT Showdown</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-5 rounded-2xl bg-zinc-950 border border-emerald-500/30 text-xs space-y-2">
        <div className="eyebrow flex items-center gap-2">
          <DollarSign className="w-4 h-4" />
          <span>Short Answer: Which $20 Plan?</span>
        </div>
        <p className="text-zinc-300 leading-relaxed font-sans text-sm">
          Choose <strong>ChatGPT Plus ($20/mo)</strong> if you want OpenAI&apos;s{' '}
          {topArena?.modelName ?? 'GPT-6.3 Astra'} ({topArena?.metric ?? 'Arena #1'}), Dots, expanded Codex, voice
          chats and image creation. Choose <strong>Claude Pro ($20/mo)</strong> if you write, research or code with
          Opus 5.5, Sonnet 5.5, Haiku 5.5 and Claude Code ({topAA?.modelName ?? 'Claude Fable 5.2'}, #1 on Artificial
          Analysis Intelligence &amp; Engineering, uses extra credits on Pro or comes in Claude Max $100/mo and Claude
          Ultra $200/mo). Choose <strong>Google AI Pro ($19.99/mo)</strong> if you live in Gmail, Docs and Drive — it
          includes Gemini 4 Neon and Gemini 4 Hydrogen, higher Antigravity limits and 5 TB of storage. Want Grok Build
          (formerly Cursor)? That is on Grok Plus ($8/mo) or <strong>Grok Premium ($30/mo)</strong>. With $100 to
          spend, see the budget planner below.
        </p>
      </div>

      <SubscriptionGuide onSelectModel={onSelectModel} />
    </div>
  );
};
