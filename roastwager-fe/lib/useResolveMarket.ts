"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { BaseError } from "viem";
import { roastWagerAbi } from "./roastWagerAbi";
import { requireRoastWagerAddress } from "./contracts";
import { refreshRoastWagerQueries } from "./query-sync";

// The contract lets the owner or the post's creator call resolve() once a market has ended.
// There is no server-side auto-resolve on this deployment, so the creator settles their own market.
export function useResolveMarket(postId: string) {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const queryClient = useQueryClient();
  const { writeContractAsync } = useWriteContract();
  const [state, setState] = useState<"idle" | "signing" | "confirming" | "done">("idle");
  const [error, setError] = useState("");

  const resolve = async () => {
    if (!publicClient || !address) return;
    setError("");
    try {
      setState("signing");
      const hash = await writeContractAsync({
        address: requireRoastWagerAddress(),
        abi: roastWagerAbi,
        functionName: "resolve",
        args: [BigInt(postId)],
      });
      setState("confirming");
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Resolve transaction reverted");
      setState("done");
      await refreshRoastWagerQueries(queryClient, address);
    } catch (err) {
      setState("idle");
      setError(
        err instanceof BaseError
          ? err.shortMessage || err.message
          : err instanceof Error
            ? err.message
            : "Failed to settle market",
      );
    }
  };

  return { resolve, state, error };
}
