"use client";

import { useSite, useUi } from "@/components/site/Providers";

export default function YoutubeButton({
  id,
  title,
  className,
  children,
}: {
  id: string;
  title?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const { open } = useUi();
  const { dict } = useSite();
  return (
    <button type="button" className={className} aria-label={title ?? dict.common.play} onClick={() => open({ kind: "youtube", id, title })}>
      {children}
    </button>
  );
}
