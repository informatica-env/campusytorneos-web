"use client";

import ModalShell from "./ModalShell";

export default function YoutubeModal({
  video,
  onClose,
}: {
  video: { id: string; title?: string } | null;
  onClose: () => void;
}) {
  return (
    <ModalShell open={!!video} onClose={onClose} title={video?.title ?? "Vídeo"} className="w-[min(96vw,1200px)] p-3 sm:p-4">
      {video && (
        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
          <iframe
            className="size-full"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0`}
            title={video.title ?? "YouTube"}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      )}
    </ModalShell>
  );
}
