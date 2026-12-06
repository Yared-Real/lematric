"use client";

import { cn } from "@/lib/utils";
import { Play, Video } from "lucide-react";
import { useState } from "react";

export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        const id = parsed.searchParams.get("v");
        return id && /^[a-zA-Z0-9_-]{6,15}$/.test(id) ? id : null;
      }

      const segments = parsed.pathname.split("/").filter(Boolean);
      if (
        (segments[0] === "embed" || segments[0] === "shorts") &&
        segments[1] &&
        /^[a-zA-Z0-9_-]{6,15}$/.test(segments[1])
      ) {
        return segments[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

type VideoEmbedProps = {
  url: string | null | undefined;
  title?: string;
  className?: string;
};

export function VideoEmbed({
  url,
  title = "Explanation video",
  className,
}: VideoEmbedProps) {
  const [loaded, setLoaded] = useState(false);
  const videoId = url ? extractYouTubeId(url) : null;

  if (!url?.trim()) return null;

  if (!videoId) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-lg border border-divider bg-study-paper px-3.5 py-2.5 text-sm text-muted-text",
          className,
        )}
      >
        <Video aria-hidden="true" className="size-4 shrink-0 text-soft-moss" />
        <span className="truncate">Invalid or unsupported video URL: {url}</span>
      </div>
    );
  }

  if (!loaded) {
    return (
      <button
        type="button"
        onClick={() => setLoaded(true)}
        className={cn(
          "group flex w-full items-center justify-between gap-3 rounded-xl border border-divider bg-study-paper px-4 py-3 text-left transition-colors hover:border-soft-moss hover:bg-study-paper/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-soft-moss",
          className,
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-exam-ink text-step-lime transition-transform group-hover:scale-105">
            <Play aria-hidden="true" className="size-4 fill-current" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-exam-ink">
              Watch video walkthrough
            </p>
            <p className="truncate text-xs text-muted-text">
              Click to load YouTube embed (saves data until played)
            </p>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-divider bg-exam-ink",
        className,
      )}
    >
      <div className="aspect-video w-full">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
}
