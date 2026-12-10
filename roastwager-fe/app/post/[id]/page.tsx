"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { fetchPost } from "@/lib/backend";
import { toFeedPost } from "@/lib/format";
import PostCard from "@/app/components/Card";
import BottomNav from "@/app/components/BottomNavbar";

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const postId = params.id;

  const postQuery = useQuery({
    queryKey: ["post", postId],
    queryFn: () => fetchPost(postId),
    enabled: Boolean(postId),
    refetchInterval: 4000,
  });

  const post = useMemo(() => (postQuery.data ? toFeedPost(postQuery.data) : null), [postQuery.data]);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] pb-24 lg:pb-10">
      <div className="mx-auto max-w-2xl px-4 py-5 lg:px-6 lg:py-8">
        <Link href="/" className="mb-4 inline-flex items-center gap-1 text-sm text-[var(--text-muted)] transition hover:text-[var(--text-main)]">
          <ArrowLeft size={16} /> All takes
        </Link>
        <div>
          {post ? (
            <PostCard post={post} isDetail />
          ) : (
            <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-card)] p-4 text-sm text-[var(--text-muted)]">
              {postQuery.isLoading ? "Loading market…" : "This market does not exist, or it is still being indexed."}
            </div>
          )}
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
