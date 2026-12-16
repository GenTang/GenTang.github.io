"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { absoluteSiteUrl } from "@/app/lib/siteMetadata";
import { sitePath } from "@/app/lib/sitePath";
import styles from "./ReadWithAI.module.css";

// React switches from the server snapshot to the client snapshot after hydration.
const subscribe = () => () => {};

type ReadWithAIProps = {
  lang: "zh" | "en";
  title: string;
  href: string;
  index?: boolean;
};

export function ReadWithAI({ lang, title, href, index = false }: ReadWithAIProps) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const preview = useRef<HTMLTextAreaElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const [goal, setGoal] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  useEffect(() => {
    if (feedback) status.current?.scrollIntoView({ block: "nearest" });
  }, [feedback]);

  const zh = lang === "zh";
  const label = zh ? "让 AI 帮我读" : "Read with AI";
  const markdown = `${href.replace(/\/$/, "")}/index.md`;
  const task = index
    ? (zh ? "请从目录里选一篇文章或一节书稿，读完后用例子讲清要点。" : "Choose one relevant essay or section from this index. Read it and explain the main idea with an example.")
    : (zh ? "请读这页原文，用一个例子讲清要点。" : "Read this page and explain the main idea with an example.");
  const prompt = open ? [
    task,
    goal.trim() && `${zh ? "请围绕这个问题或目标来讲。" : "Focus on this question or goal."}\n${goal.trim()}`,
    zh
      ? "请区分理论推导和实验结果，说明结论的适用范围。注明作者唐亘并附上原文链接。除非我另有要求，请只讲解代码，不要运行。如果打不开原文，请让我粘贴相关段落。"
      : "Distinguish theory from experimental results and explain any limits. Cite Gen Tang and link to the source. Explain code without running it unless I ask. If you can’t access the text, ask me to paste the relevant passage.",
    `${title}\n${absoluteSiteUrl(href)}\nMarkdown · ${absoluteSiteUrl(markdown)}`,
  ].filter(Boolean).join("\n\n") : "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      if (preview.current?.value === prompt && dialog.current?.open) {
        setFeedback(zh ? "已复制，请粘贴到你的 AI 对话中。" : "Copied. Paste it into your AI chat.");
      }
    } catch {
      if (preview.current?.value !== prompt || !dialog.current?.open) return;
      preview.current.focus();
      preview.current.select();
      setFeedback(zh ? "复制失败，请手动复制上方提示词。" : "Copy failed. Copy the prompt above manually.");
    }
  }

  return (
    <>
      <button
        type="button"
        className={`secondary-link ${styles.trigger}`}
        disabled={!ready}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {label}
      </button>
      {open && (
        <dialog
          ref={dialog}
          className={styles.dialog}
          aria-labelledby={titleId}
          onClose={() => {
            setOpen(false);
            setGoal("");
            setFeedback("");
          }}
        >
          <div className={styles.row}>
            <strong id={titleId}>{label}</strong>
            <button
              className={styles.close}
              type="button"
              aria-label={zh ? "关闭" : "Close"}
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <div>{zh
            ? "复制提示词，粘贴到你常用的 AI 对话中。本站不会发送你的问题。"
            : "Copy the prompt into your AI chat. This site won’t send your question."}</div>
          <label>
            {zh ? "问题或阅读目标（可选）" : "Question or reading goal (optional)"}
            <textarea
              rows={2}
              value={goal}
              autoComplete="off"
              spellCheck={false}
              placeholder={zh ? "我只学过高中数学，能举个简单的例子吗？" : "Can you explain this using high school math?"}
              onChange={(event) => {
                setGoal(event.target.value);
                setFeedback("");
              }}
            />
          </label>
          <label>
            {zh ? "提示词预览" : "Prompt preview"}
            <textarea ref={preview} rows={9} value={prompt} readOnly />
          </label>
          <div className={styles.row}>
            <button type="button" className="primary-link" onClick={copy}>{zh ? "复制提示词" : "Copy prompt"}</button>
            <a
              href={process.env.NODE_ENV === "development" ? absoluteSiteUrl(markdown) : sitePath(markdown)}
              target="_blank"
              rel="noreferrer"
            >
              {zh ? "查看 Markdown" : "View Markdown"} ↗
            </a>
          </div>
          <div ref={status} className={styles.feedback} role="status">{feedback}</div>
        </dialog>
      )}
    </>
  );
}
