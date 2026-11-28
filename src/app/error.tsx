"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background text-center space-y-4">
      <h2 className="text-2xl font-black text-primary uppercase tracking-tight">
        Hitilafu Imetokea
      </h2>
      <p className="text-xs font-bold text-primary/70 uppercase max-w-md">
        Samahani, tatizo la kiufundi limejitokeza. Tafadhali jaribu tena.
      </p>
      <Button
        onClick={() => reset()}
        className="bg-primary text-white font-black uppercase text-xs rounded-xl px-6 h-12"
      >
        Jaribu Tena
      </Button>
    </div>
  );
}
