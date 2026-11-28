"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Film } from "lucide-react";
import { WeddingVideo } from "@/types/wedding";
import { extractYouTubeVideoId } from "@/lib/utils";

interface YouTubeEmbedProps {
  video: WeddingVideo;
  onPlay?: () => void;
  showHeader?: boolean;
  isActivated?: boolean;
  onActivate?: () => void;
}

/**
 * Responsive 16:9 YouTube embed with a click-to-play facade.
 * Defers loading YouTube scripts until tapped and notifies the parent
 * so background music and auto-scroll can pause cleanly.
 */
export const YouTubeEmbed: React.FC<YouTubeEmbedProps> = ({
  video,
  onPlay,
  showHeader = true,
  isActivated: controlledActivated,
  onActivate,
}) => {
  const [internalActivated, setInternalActivated] = useState(false);
  const isActivated =
    controlledActivated !== undefined ? controlledActivated : internalActivated;
  const onPlayRef = useRef(onPlay);

  useEffect(() => {
    onPlayRef.current = onPlay;
  }, [onPlay]);

  const videoId = extractYouTubeVideoId(video.youtubeUrl);

  useEffect(() => {
    if (!isActivated || !videoId) return;

    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== "https://www.youtube-nocookie.com" &&
        event.origin !== "https://www.youtube.com"
      ) {
        return;
      }

      try {
        const payload =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (payload?.info?.playerState === 1) {
          onPlayRef.current?.();
        }
      } catch {
        // Ignore non-JSON postMessage payloads from other scripts
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isActivated, videoId]);

  if (!videoId) return null;

  const title = video.title || "Video Cưới";
  const subtitle = video.subtitle || "Khoảnh Khắc Hạnh Phúc";
  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`;

  const handleActivate = () => {
    onPlayRef.current?.();
    if (onActivate) {
      onActivate();
    } else {
      setInternalActivated(true);
    }
  };

  return (
    <div className="text-left">
      {showHeader && (
        <div className="flex items-center justify-between px-1 mb-2">
          <div className="flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-accent" />
            <span className="text-[11px] uppercase font-sans tracking-[0.2em] text-accent font-semibold">
              {title}
            </span>
          </div>
          <span className="text-[11px] font-sans text-textMuted">
            {subtitle}
          </span>
        </div>
      )}

      <div className="relative w-full aspect-video overflow-hidden rounded-2xl bg-black border border-borderLight shadow-sm">
        {isActivated ? (
          <iframe
            src={embedUrl}
            title={`${title} - ${subtitle}`}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={handleActivate}
            aria-label={`Phát ${title}: ${subtitle}`}
            className="group relative w-full h-full block cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailUrl}
              alt={`${title} - ${subtitle}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/15 transition-opacity duration-300 group-hover:from-black/60" />

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="relative flex items-center justify-center w-14 h-14 rounded-full bg-accent/90 text-white shadow-[0_0_25px_rgba(140,20,37,0.55)] ring-2 ring-accentGold/70 transition-all duration-300 group-hover:scale-110 group-hover:bg-accent">
                <Play className="w-6 h-6 fill-white translate-x-0.5" />
              </span>
            </div>

            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-start text-white pointer-events-none">
              <span className="text-[11px] font-sans tracking-wide text-white/90">
                Chạm để phát video
              </span>
            </div>
          </button>
        )}
      </div>
    </div>
  );
};
