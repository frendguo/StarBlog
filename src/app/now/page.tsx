import type { Metadata } from "next";
import { SectionTabs } from "@/components/SectionTabs";
import { fmtDate } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { getPostBySlug } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Now",
  description: "我现在正在做什么、想什么、读什么。",
};

export const revalidate = 60;

export default async function NowPage() {
  // The "now" post body is optional so the page never 404s.
  const post = await getPostBySlug("now");
  const published = post && post.status === "published" ? post : null;
  const html = published ? await renderMarkdown(published.body) : null;

  return (
    <div className="page">
      <SectionTabs />
      <div className="page-eyebrow">
        {published ? `Updated ${fmtDate(published.updatedAt)} · /now` : "/now"}
      </div>
      <div className="now-summary-card">
        <div className="now-summary-dot" />
        <div>
          <div className="now-summary-title">最近在做</div>
          <p className="now-summary-copy">短日志优先，不堆时间线。把近期在写、在读、在构建的东西放在这里。</p>
        </div>
      </div>
      {html && (
        <article
          className="prose"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  );
}
