"use client";

/**
 * MomentumBanner
 * 提示“下一组即将开始…”
 */

import { memo } from "react";

interface MomentumBannerProps {
  visible: boolean;
}

export const MomentumBanner = memo(function MomentumBanner({ visible }: MomentumBannerProps) {
  if (!visible) return null;

  return (
    <div className="flex items-center justify-center py-2 bg-[var(--rvl-accent)] bg-opacity-10 rounded-lg">
      <span className="text-sm text-[var(--rvl-accent)] font-medium">
        下一组即将开始…
      </span>
    </div>
  );
});
