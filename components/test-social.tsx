"use client";

import { Eye, ThumbsDown, ThumbsUp } from "lucide-react";
import type { Test } from "@/lib/types";
import { formatNumber } from "@/lib/utils";
import { useApp } from "./providers";

export function TestSocial({ test }: { test: Test }) {
  const { mounted, getViewCount, getTestReactionCounts } = useApp();
  const local = getTestReactionCounts(test.id);
  const views = getViewCount(test.id, test.views ?? 0);
  const likes = (test.likes ?? 0) + local.likes;
  const dislikes = (test.dislikes ?? 0) + local.dislikes;

  return (
    <div className="test-social" aria-label="Просмотры и оценки отчёта">
      <span title="Просмотры">
        <Eye size={12} /> {mounted ? formatNumber(views) : test.views ?? 0}
      </span>
      <span title="Лайки" style={{ color: "#52d68a" }}>
        <ThumbsUp size={12} /> {formatNumber(likes)}
      </span>
      <span title="Дизлайки" style={{ color: "#ff8a8a" }}>
        <ThumbsDown size={12} /> {formatNumber(dislikes)}
      </span>
    </div>
  );
}
