import type { Metadata } from "next";
import Link from "next/link";
import { fmtMonthDay } from "@/lib/format";
import { getAllPosts, getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Tags",
  description: "按主题浏览所有文章 — 五个标签覆盖完整写作范围。",
};

export const revalidate = 60;

// Limit per-tag inline list. Anything beyond falls into the "see more" link
// to /writing?tag=<id>; keeps the page scannable even after the corpus grows.
const PREVIEW_PER_TAG = 8;

export default async function TagsIndex() {
  const [allPosts, tags] = await Promise.all([
    getAllPosts({ status: "published" }),
    getAllTags(),
  ]);

  // Group posts by tagId, preserving the publishedAt-desc order from getAllPosts.
  const byTag = allPosts.reduce<Record<string, typeof allPosts>>((acc, p) => {
    (acc[p.tagId] = acc[p.tagId] ?? []).push(p);
    return acc;
  }, {});

  const totalWords = allPosts.reduce((s, p) => s + p.words, 0);

  return (
    <div className="page">
      <div className="page-eyebrow">
        {tags.length} topics · {allPosts.length} pieces ·{" "}
        {totalWords.toLocaleString()} words
      </div>
      <h1 className="page-title">Tags</h1>
      <p className="page-lede">
        按主题浏览。每个标签下展示最近的几篇，点开标题进文章，或点{" "}
        <span style={{ fontFamily: "var(--mono)" }}>see all →</span> 进入
        <code style={{ marginLeft: 4 }}>/writing?tag=…</code> 全集。
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          margin: "32px 0 48px",
          paddingBottom: 24,
          borderBottom: "1px solid var(--rule)",
        }}
      >
        {tags.map((t) => (
          <a
            key={t.id}
            href={`#tag-${t.id}`}
            className={`tag ${t.id}`}
            style={{
              padding: "5px 11px",
              fontSize: "0.75rem",
              textDecoration: "none",
            }}
          >
            #{t.label}
            <span style={{ marginLeft: 4, opacity: 0.6 }}>· {t.count}</span>
          </a>
        ))}
      </div>

      {tags.map((t) => {
        const list = byTag[t.id] ?? [];
        const preview = list.slice(0, PREVIEW_PER_TAG);
        const overflow = list.length - preview.length;
        return (
          <section
            key={t.id}
            id={`tag-${t.id}`}
            className="tag-section"
            style={{ marginBottom: 56 }}
          >
            <div className="writing-year-head" style={{ marginBottom: 16 }}>
              <span className={`tag ${t.id}`}>{t.label}</span>
              <div style={{ flex: 1, height: 1, background: "var(--rule)" }} />
              <span
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: "0.6875rem",
                  color: "var(--ink-4)",
                }}
              >
                {list.length} {list.length === 1 ? "piece" : "pieces"}
              </span>
            </div>

            {t.hint && (
              <p
                style={{
                  fontFamily: "var(--serif)",
                  fontSize: "0.9375rem",
                  color: "var(--ink-3)",
                  lineHeight: 1.55,
                  margin: "0 0 18px",
                }}
              >
                {t.hint}
              </p>
            )}

            {list.length === 0 ? (
              <p
                style={{
                  fontFamily: "var(--serif)",
                  color: "var(--ink-4)",
                  fontSize: "0.9375rem",
                  margin: "8px 0 0",
                }}
              >
                这个主题下还没有文章。
              </p>
            ) : (
              <>
                <ul
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "grid",
                    rowGap: 8,
                  }}
                >
                  {preview.map((p) => (
                    <li
                      key={p.slug}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "70px 1fr auto",
                        gap: 16,
                        alignItems: "baseline",
                        padding: "8px 0",
                        borderBottom: "1px dashed var(--rule)",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--mono)",
                          fontSize: "0.6875rem",
                          color: "var(--ink-4)",
                        }}
                      >
                        {p.publishedAt ? fmtMonthDay(p.publishedAt) : ""}
                      </span>
                      <Link
                        href={`/writing/${p.slug}`}
                        style={{
                          fontFamily: "var(--serif)",
                          fontSize: "1.0625rem",
                          color: "var(--ink)",
                          textDecoration: "none",
                          lineHeight: 1.4,
                        }}
                      >
                        {p.pinned && (
                          <span
                            style={{ color: "var(--accent)", marginRight: 6 }}
                          >
                            ★
                          </span>
                        )}
                        {p.title}
                      </Link>
                      <span
                        style={{
                          fontFamily: "var(--mono)",
                          fontSize: "0.6875rem",
                          color: "var(--ink-4)",
                        }}
                      >
                        {p.readTime} min
                      </span>
                    </li>
                  ))}
                </ul>
                {overflow > 0 && (
                  <Link
                    href={`/writing?tag=${t.id}`}
                    style={{
                      display: "inline-block",
                      marginTop: 14,
                      fontFamily: "var(--mono)",
                      fontSize: "0.75rem",
                      color: "var(--ink-3)",
                      textDecoration: "none",
                      borderBottom: "1px dashed var(--rule)",
                    }}
                  >
                    see all {list.length} in {t.label} →
                  </Link>
                )}
              </>
            )}
          </section>
        );
      })}

      {tags.length === 0 && (
        <p
          style={{
            padding: "40px 0",
            fontFamily: "var(--serif)",
            color: "var(--ink-4)",
            textAlign: "center",
          }}
        >
          还没有任何标签。
        </p>
      )}
    </div>
  );
}
