import Image from "next/image";
import { ArrowRight, Clock, Coins, Code, Gavel, Scale, ThumbsDown, ThumbsUp, Trophy } from "lucide-react";
import LiveTakes from "../components/LiveTakes";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://app-roast-wager.vercel.app";
const GITHUB_URL = "https://github.com/Lin1er/RoastWager";
const CONTRACT = "0x09AcB861808f014673dAED424c1ACa4a9462559E";
const EXPLORER_URL = `https://testnet.monadvision.com/address/${CONTRACT}`;

const steps = [
  {
    icon: Gavel,
    title: "Post a take",
    desc: "Write the opinion you would defend at dinner. It becomes a market that stays open for 24 hours.",
  },
  {
    icon: Coins,
    title: "Back a side",
    desc: "Stake USDC on Agree or Nah. Pool sizes stay hidden in the app until the market closes, so you vote your view, not the crowd's.",
  },
  {
    icon: Trophy,
    title: "Bigger side wins",
    desc: "When it closes, the side with more USDC behind it wins. Winners get their stake back plus a share of the other side's pool.",
  },
];

const rules = [
  { icon: Clock, label: "Market length", value: "24 hours" },
  { icon: Scale, label: "Who wins", value: "The side with more USDC staked" },
  { icon: Coins, label: "Payout", value: "Your stake + your share of the losing pool. No fees." },
  { icon: ThumbsDown, label: "Refunds", value: "Everyone if one side is empty or both pools tie" },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(60%_50%_at_50%_0%,rgba(110,84,255,0.35),transparent_70%),radial-gradient(30%_30%_at_85%_20%,rgba(216,179,106,0.12),transparent_70%)]"
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 md:px-8">
        <header className="flex items-center justify-between py-5">
          <a href="#" className="flex items-center gap-2.5">
            <Image src="/favicon/android-chrome-192x192.png" alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
            <span className="font-display text-lg font-bold tracking-tight">RoastWager</span>
          </a>
          <nav className="flex items-center gap-2 text-sm">
            <a href="#how" className="hidden rounded-lg px-3 py-2 text-[var(--text-muted)] transition hover:text-white sm:block">
              How it works
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hidden rounded-lg px-3 py-2 text-[var(--text-muted)] transition hover:text-white sm:block">
              GitHub
            </a>
            <a href={APP_URL} className="rounded-xl bg-white px-4 py-2 font-semibold text-black transition hover:bg-white/90">
              Open app
            </a>
          </nav>
        </header>

        <section className="grid items-center gap-12 pb-20 pt-10 md:pt-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="mb-6 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-[var(--gold)]/30 bg-[var(--gold)]/10 px-3 py-1 font-semibold text-[var(--gold)]">
                Winner · Monad Blitz 1
              </span>
              <span className="rounded-full border border-[var(--border-soft)] bg-white/5 px-3 py-1 text-[var(--text-muted)]">Live on Monad testnet</span>
            </div>
            <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Put money on your <span className="text-[var(--primary-soft)]">hot takes.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--text-muted)]">
              Post an opinion. People stake USDC on <span className="font-semibold text-[var(--bull)]">Agree</span> or{" "}
              <span className="font-semibold text-[var(--bear)]">Nah</span>. After 24 hours the side with more money behind it wins the other
              side&apos;s pool. Settled by a smart contract, not by us.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={APP_URL}
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-6 py-3.5 font-semibold text-white shadow-lg shadow-[var(--primary)]/30 transition hover:brightness-110"
              >
                Open the app <ArrowRight size={18} className="transition group-hover:translate-x-0.5" />
              </a>
              <a
                href="#how"
                className="inline-flex items-center justify-center rounded-xl border border-[var(--border-soft)] bg-white/5 px-6 py-3.5 font-semibold transition hover:bg-white/10"
              >
                How it works
              </a>
            </div>
          </div>

          <div className="relative">
            <div aria-hidden className="absolute -inset-6 rounded-[2rem] bg-[var(--primary)]/10 blur-2xl" />
            <div className="relative">
              <LiveTakes appUrl={APP_URL} />
            </div>
          </div>
        </section>

        <section id="how" className="scroll-mt-8 border-t border-[var(--border-soft)] py-20">
          <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">How it works</h2>
          <p className="mt-3 max-w-2xl text-[var(--text-muted)]">Three steps, one contract. Connect a wallet on Monad testnet and grab test USDC to play.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <article key={step.title} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--primary)]/15">
                      <Icon size={22} className="text-[var(--primary-soft)]" />
                    </div>
                    <span className="font-display text-sm font-bold text-[var(--text-muted)]">0{i + 1}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{step.desc}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="grid gap-10 border-t border-[var(--border-soft)] py-20 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">The rules are in the contract</h2>
            <p className="mt-3 max-w-md text-[var(--text-muted)]">
              Stakes sit in the RoastWager contract until a market settles. Nobody can move them anywhere except back to the people who
              staked.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <a href={EXPLORER_URL} target="_blank" rel="noreferrer" className="rounded-xl border border-[var(--border-soft)] bg-white/5 px-4 py-2.5 font-semibold transition hover:bg-white/10">
                View contract
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-white/5 px-4 py-2.5 font-semibold transition hover:bg-white/10">
                <Code size={16} /> Read the code
              </a>
            </div>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2">
            {rules.map((rule) => {
              const Icon = rule.icon;
              return (
                <div key={rule.label} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-5">
                  <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    <Icon size={14} /> {rule.label}
                  </dt>
                  <dd className="mt-2 font-semibold leading-snug">{rule.value}</dd>
                </div>
              );
            })}
          </dl>
        </section>

        <section className="mb-20 overflow-hidden rounded-3xl border border-[var(--primary)]/30 bg-[radial-gradient(80%_120%_at_0%_0%,rgba(110,84,255,0.35),transparent_60%),var(--bg-card)] p-8 md:p-12">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight">Got a take you would bet on?</h2>
              <p className="mt-2 text-[var(--text-muted)]">Post it and see who puts money against you.</p>
            </div>
            <a href={APP_URL} className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-black transition hover:bg-white/90">
              <ThumbsUp size={18} /> Post a take
            </a>
          </div>
        </section>

        <footer className="flex flex-col gap-4 border-t border-[var(--border-soft)] py-8 text-sm text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>RoastWager · built at Monad Blitz 1</p>
          <div className="flex gap-5">
            <a href={APP_URL} className="hover:text-white">App</a>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a>
            <a href={EXPLORER_URL} target="_blank" rel="noreferrer" className="hover:text-white">Contract</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
