"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import PostCard from "./components/Card";
import BottomNav from "./components/BottomNavbar";
import { Plus } from "lucide-react";
import CreatePostModal from "./components/CreatePostModal";
import { fetchPosts, fetchWagersByUser } from "@/lib/backend";
import { toFeedPost } from "@/lib/format";
import { useOptimisticRoastWager } from "@/lib/optimistic-roastwager";

export default function Home() {
  const [showCreate, setShowCreate] = useState(false);
  const { address } = useAccount();
  const { optimisticVotes, pendingPosts } = useOptimisticRoastWager();

  const postsQuery = useQuery({
    queryKey: ["feed-posts"],
    queryFn: () => fetchPosts(20),
    refetchInterval: 30000,
    refetchOnWindowFocus: false,
    staleTime: 10000,
  });

  const wagersQuery = useQuery({
    queryKey: ["profile-wagers", address],
    queryFn: () => fetchWagersByUser(address!, 100),
    enabled: Boolean(address),
    refetchInterval: 30000,
    refetchOnWindowFocus: false,
    staleTime: 10000,
  });

  const feedPosts = useMemo(() => {
    const myVotes = new Map(
      (wagersQuery.data ?? []).map((wager) => [
        wager.postId,
        wager.side === "bull" ? "agree" : "disagree",
      ] as const),
    );

    const indexedPosts = (postsQuery.data ?? []).map((post) =>
      toFeedPost(post, optimisticVotes[post.id]?.choice ?? myVotes.get(post.id) ?? null),
    );

    const indexedKeys = new Set(
      indexedPosts.map((post) => `${post.address.toLowerCase()}::${post.content.trim()}`),
    );

    const pending = pendingPosts
      .filter((post) => !indexedKeys.has(`${post.address.toLowerCase()}::${post.content.trim()}`))
      .map((post) => ({ ...post, myVote: optimisticVotes[post.id]?.choice ?? post.myVote }));

    // Open markets first (soonest to close on top), then everything that has closed, newest first.
    const isOpen = (post: (typeof indexedPosts)[number]) => post.status === "active" && post.timeLeft !== "Ended";
    const open = indexedPosts.filter(isOpen).sort((a, b) => Number(a.endTime) - Number(b.endTime));
    const closed = indexedPosts.filter((post) => !isOpen(post));

    return [...pending, ...open, ...closed];
  }, [optimisticVotes, pendingPosts, postsQuery.data, wagersQuery.data]);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] pb-24 lg:h-full lg:min-h-0 lg:pb-4">
      <div className="lg:h-full lg:overflow-y-auto">
      <div className="mx-auto max-w-2xl px-4 py-5 lg:px-6 lg:py-8">
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold">Live takes</h1>
                <p className="text-sm text-[var(--text-muted)]">Back the side you believe. Markets run for 24 hours.</p>
              </div>
              <button
                onClick={() => setShowCreate(true)}
                className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110 lg:flex"
              >
                <Plus size={16} /> New take
              </button>
            </div>
            {postsQuery.isLoading && (
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 text-sm text-[var(--text-muted)]">
                Loading takes…
              </div>
            )}

            {postsQuery.isError && (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                Could not load the feed right now. Try again in a moment.
              </div>
            )}

            {!postsQuery.isLoading && !postsQuery.isError && feedPosts.length === 0 && (
              <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 text-sm text-[var(--text-muted)]">
                No takes yet. Post the first one.
              </div>
            )}

            <div className="flex flex-col gap-4">
              {feedPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </section>
      </div>
      </div>

      <BottomNav />

      <button
        onClick={() => setShowCreate(true)}
        aria-label="New take"
        className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary)] text-white shadow-lg shadow-[var(--primary)]/30 transition hover:brightness-110 active:scale-95 lg:hidden"
      >
        <Plus size={24} />
      </button>

      <CreatePostModal open={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  );
}
