"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";

type Post = {
  id: string;
  creator: string;
  content: string;
  endTime: string;
  status: "active" | "settled" | "refunded";
  winningSide: number | null;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://api-roastwager.jameshub.fun";

function short(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function statusOf(post: Post) {
  if (post.status === "settled") return { label: post.winningSide === 1 ? "Agree won" : "Nah won", tone: post.winningSide === 1 ? "text-[var(--bull)]" : "text-[var(--bear)]" };
  if (post.status === "refunded") return { label: "Refunded", tone: "text-[var(--text-muted)]" };
  const left = Number(post.endTime) * 1000 - Date.now();
  if (left <= 0) return { label: "Closed", tone: "text-[var(--gold)]" };
  const h = Math.floor(left / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  return { label: h > 0 ? `${h}h ${m}m left` : `${m}m left`, tone: "text-[var(--bull)]" };
}

// Real takes from the RoastWager backend (indexed from the Monad testnet contract).
export default function LiveTakes({ appUrl }: { appUrl: string }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/api/posts?limit=20`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((body: { data?: Post[] }) => {
        const all = body.data ?? [];
        const open = all.filter((p) => p.status === "active" && Number(p.endTime) * 1000 > Date.now());
        const rest = all.filter((p) => !open.includes(p) && p.content.length > 20);
        setPosts([...open, ...rest].slice(0, 3));
      })
      .catch((err) => {
        if (err?.name !== "AbortError") setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <div className="rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-card)]/90 p-4 shadow-2xl backdrop-blur">
      <div className="mb-3 flex items-center justify-between px-1">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--bull)]" /> From the contract
        </p>
        <a href={appUrl} className="flex items-center gap-1 text-xs font-semibold text-[var(--primary-soft)] hover:underline">
          See all <ArrowUpRight size={14} />
        </a>
      </div>

      <div className="space-y-3">
        {posts === null && !failed &&
          [0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/5" />)}

        {failed && (
          <p className="rounded-2xl bg-white/5 p-5 text-sm text-[var(--text-muted)]">
            The feed is taking a break. Open the app to see live takes.
          </p>
        )}

        {posts?.map((post) => {
          const s = statusOf(post);
          return (
            <a key={post.id} href={`${appUrl}/post/${post.id}`} className="block rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-main)] p-4 transition hover:border-[var(--primary)]/50">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-mono text-[var(--text-muted)]">{short(post.creator)}</span>
                <span className={`font-semibold ${s.tone}`}>{s.label}</span>
              </div>
              <p className="line-clamp-3 text-[15px] leading-relaxed">{post.content}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold">
                <span className="rounded-lg bg-[var(--bull)]/10 py-1.5 text-center text-[var(--bull)]">Agree</span>
                <span className="rounded-lg bg-[var(--bear)]/10 py-1.5 text-center text-[var(--bear)]">Nah</span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
