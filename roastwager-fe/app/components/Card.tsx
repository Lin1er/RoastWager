"use client";

import WagerModal from "./WagerModal";
import { Check, Clock, Gavel, Share2, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { formatDateTime, formatMon, parseMonAmount, shortenAddress } from "@/lib/format";
import { useStakeToken } from "@/lib/useStakeToken";
import { useBetPreferences } from "@/lib/bet-preferences";
import { useResolveMarket } from "@/lib/useResolveMarket";
import type { FeedPost } from "@/lib/types";

// Two hues derived from the address, so each creator gets a stable avatar.
function avatarGradient(address: string) {
  const hex = (address || "0x0").replace(/^0x/i, "").padEnd(12, "0");
  const a = parseInt(hex.slice(0, 6), 16) % 360;
  const b = parseInt(hex.slice(6, 12), 16) % 360;
  return `linear-gradient(135deg, hsl(${a} 70% 55%), hsl(${b} 70% 40%))`;
}

function getSafeImageUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.toString();
  } catch {
    return null;
  }
  return null;
}

function StatusChip({ post, ended }: { post: FeedPost; ended: boolean }) {
  if (post.isPending) {
    return <span className="rounded-full bg-[var(--bg-elev)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)]">Publishing…</span>;
  }
  if (post.status === "refunded") {
    return <span className="rounded-full bg-[var(--bg-elev)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)]">Refunded</span>;
  }
  if (post.status === "settled") {
    const agreeWon = post.winningSide === 1;
    return (
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${agreeWon ? "bg-[var(--bull)]/15 text-[var(--bull)]" : "bg-[var(--bear)]/15 text-[var(--bear)]"}`}>
        {agreeWon ? "Agree won" : "Nah won"}
      </span>
    );
  }
  if (ended) {
    return <span className="rounded-full bg-[var(--gold)]/15 px-2.5 py-1 text-[11px] font-semibold text-[var(--gold)]">Closed</span>;
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bull)]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--bull)]">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--bull)]" />
      <Clock size={12} />
      {post.timeLeft} left
    </span>
  );
}

function PoolBar({ post, decimals, symbol }: { post: FeedPost; decimals: number; symbol: string }) {
  const agree = parseMonAmount(post.bullPool, decimals);
  const nah = parseMonAmount(post.bearPool, decimals);
  const total = agree + nah;
  const agreePct = total > 0 ? (agree / total) * 100 : 50;

  return (
    <div className="mb-3 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-main)] p-3 text-xs">
      <div className="mb-2 flex h-2 overflow-hidden rounded-full bg-[var(--border-soft)]">
        <div className="bg-[var(--bull)]" style={{ width: `${total > 0 ? agreePct : 0}%` }} />
        <div className="bg-[var(--bear)]" style={{ width: `${total > 0 ? 100 - agreePct : 0}%` }} />
      </div>
      <div className="flex items-center justify-between gap-2 text-[var(--text-muted)]">
        <span>
          <span className="block font-semibold text-[var(--bull)]">Agree</span>
          {formatMon(post.bullPool ?? "0", decimals, symbol)} · {post.bullCount ?? 0} {(post.bullCount ?? 0) === 1 ? "wager" : "wagers"}
        </span>
        <span className="text-right">
          <span className="block font-semibold text-[var(--bear)]">Nah</span>
          {formatMon(post.bearPool ?? "0", decimals, symbol)} · {post.bearCount ?? 0} {(post.bearCount ?? 0) === 1 ? "wager" : "wagers"}
        </span>
      </div>
    </div>
  );
}

export default function PostCard({
  post,
  isInExplorer = false,
  isDetail = false,
}: {
  post: FeedPost;
  isInExplorer?: boolean;
  isDetail?: boolean;
}) {
  const [showModal, setShowModal] = useState<"agree" | "disagree" | null>(null);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const [isImagePreviewOpen, setIsImagePreviewOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { address } = useAccount();
  const { symbol, decimals } = useStakeToken();
  const { defaultAmount } = useBetPreferences();
  const { resolve, state: resolveState, error: resolveError } = useResolveMarket(post.id);

  const ended = post.status === "active" && post.timeLeft === "Ended" && !post.isPending;
  const isCreator = Boolean(address && post.address && address.toLowerCase() === post.address.toLowerCase());
  const showPools = post.status !== "active";
  const safeImageUrl = useMemo(() => getSafeImageUrl(post.imageUrl), [post.imageUrl]);
  const canShowImage = Boolean(safeImageUrl && safeImageUrl !== failedImageUrl);

  const handleShare = async () => {
    const url = `${window.location.origin}/post/${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "RoastWager", text: post.content, url });
      } catch {
        // The user closed the share sheet.
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <article className="w-full rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 transition hover:border-[var(--primary)]/40 sm:p-5">
        <header className="mb-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="h-9 w-9 shrink-0 rounded-full" style={{ background: avatarGradient(post.address) }} aria-hidden />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate font-mono text-xs font-semibold text-[var(--text-main)]">{shortenAddress(post.address)}</p>
                {typeof post.level === "number" && (
                  <span className="rounded-full bg-[var(--primary)]/15 px-1.5 py-0.5 text-[10px] font-bold text-[var(--primary-soft)]">Lv {post.level}</span>
                )}
                {isCreator && <span className="rounded-full bg-[var(--bg-elev)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">You</span>}
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                {post.isPending ? "Just now" : `Posted ${formatDateTime(post.createdAt)}`}
              </p>
            </div>
          </div>
          <StatusChip post={post} ended={ended} />
        </header>

        <Link href={`/post/${post.id}`} className="block">
          <p className="mb-3 whitespace-pre-line text-[15px] leading-relaxed text-[var(--text-main)]">{post.content}</p>
        </Link>

        {!isInExplorer && canShowImage && safeImageUrl && (
          <button
            type="button"
            onClick={() => setIsImagePreviewOpen(true)}
            className="mb-3 block w-full overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--bg-main)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- IPFS gateway URLs vary per upload */}
            <img
              src={safeImageUrl}
              alt="Image attached to this take"
              loading="lazy"
              onError={() => setFailedImageUrl(safeImageUrl)}
              className="max-h-[28rem] w-full object-contain lg:max-h-[22rem]"
            />
          </button>
        )}

        {showPools && <PoolBar post={post} decimals={decimals} symbol={symbol} />}

        {!isInExplorer && post.status === "active" && !ended && !post.isPending && !post.myVote && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShowModal("agree")}
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--bull)]/30 bg-[var(--bull)]/10 py-2.5 text-sm font-bold text-[var(--bull)] transition hover:bg-[var(--bull)]/20 active:scale-[0.98]"
              >
                <ThumbsUp size={16} /> Agree
              </button>
              <button
                onClick={() => setShowModal("disagree")}
                className="flex items-center justify-center gap-2 rounded-xl border border-[var(--bear)]/30 bg-[var(--bear)]/10 py-2.5 text-sm font-bold text-[var(--bear)] transition hover:bg-[var(--bear)]/20 active:scale-[0.98]"
              >
                <ThumbsDown size={16} /> Nah
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">Pools stay hidden until the market closes. The bigger side wins.</p>
          </>
        )}

        {!isInExplorer && post.status === "active" && post.myVote && (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/10 px-3 py-2 text-xs font-semibold text-[var(--primary-soft)]">
            <Check size={14} /> You backed {post.myVote === "agree" ? "Agree" : "Nah"}
          </div>
        )}

        {!isInExplorer && post.isPending && (
          <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--bg-main)] px-3 py-2 text-center text-xs text-[var(--text-muted)]">
            Confirmed on-chain. It shows up in the feed in a few seconds.
          </div>
        )}

        {!isInExplorer && ended && (
          isCreator ? (
            <div className="space-y-2">
              <button
                onClick={resolve}
                disabled={resolveState !== "idle"}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60"
              >
                <Gavel size={16} />
                {resolveState === "signing"
                  ? "Confirm in your wallet…"
                  : resolveState === "confirming"
                    ? "Settling…"
                    : resolveState === "done"
                      ? "Settled"
                      : "Settle this market"}
              </button>
              {resolveError && <p className="text-center text-xs text-[var(--bear)]">{resolveError}</p>}
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--gold)]/25 bg-[var(--gold)]/5 px-3 py-2 text-center text-xs text-[var(--gold)]">
              Market closed. Waiting for the creator to settle it.
            </div>
          )
        )}

        <footer className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
          {isDetail ? (
            <span>Market #{post.id}</span>
          ) : (
            <Link href={`/post/${post.id}`} className="font-semibold text-[var(--primary-soft)] hover:underline">
              View market
            </Link>
          )}
          <button onClick={handleShare} className="flex items-center gap-1 transition hover:text-[var(--text-main)]">
            {copied ? <Check size={14} /> : <Share2 size={14} />}
            {copied ? "Link copied" : "Share"}
          </button>
        </footer>
      </article>

      <WagerModal
        key={`${post.id}:${defaultAmount}`}
        open={!!showModal}
        type={showModal}
        onClose={() => setShowModal(null)}
        content={post.content}
        postId={post.id}
        initialAmount={defaultAmount}
      />

      {isImagePreviewOpen && safeImageUrl && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setIsImagePreviewOpen(false)}
        >
          <button
            type="button"
            onClick={() => setIsImagePreviewOpen(false)}
            aria-label="Close image"
            className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white"
          >
            <X size={18} />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element -- IPFS gateway URLs vary per upload */}
          <img src={safeImageUrl} alt="Full-size image attached to this take" className="max-h-[92vh] w-auto max-w-[92vw] rounded-xl object-contain" />
        </div>
      )}
    </>
  );
}
