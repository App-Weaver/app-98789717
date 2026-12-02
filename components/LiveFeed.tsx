"use client";

import { useEffect, useMemo, useState } from "react";
import type { Message } from "@/lib/db";
import Avatar from "./Avatar";

function formatTime(value: string) {
  return (
    new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(
      new Date(value),
    ) + " UTC"
  );
}

export default function LiveFeed({ initial, currentUserId }: { initial: Message[]; currentUserId: string }) {
  const [live, setLive] = useState<Message[]>([]);
  const [connected, setConnected] = useState(false);

  const [startAfter] = useState(() => initial[0]?.id ?? "0");

  useEffect(() => {
    const source = new EventSource(`/api/messages/stream?after=${startAfter}`);
    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(source.readyState === EventSource.OPEN);
    source.addEventListener("message", (event) => {
      const message = JSON.parse((event as MessageEvent<string>).data) as Message;
      setLive((prev) => (prev.some((m) => m.id === message.id) ? prev : [message, ...prev]));
    });
    return () => source.close();
  }, [startAfter]);

  const messages = useMemo(() => {
    const byId = new Map<string, Message>();
    for (const m of [...live, ...initial]) byId.set(m.id, m);
    return [...byId.values()].sort((a, b) => b.id.length - a.id.length || b.id.localeCompare(a.id));
  }, [live, initial]);

  return (
    <section className="mt-12">
      <div className="mb-5 flex items-center gap-4">
        <h2 className="deco-label whitespace-nowrap">All messages</h2>
        <div className="h-px flex-1 bg-gradient-to-r from-gold to-transparent" />
        <span className="flex items-center gap-2 text-xs tracking-[0.2em] text-gold uppercase" aria-live="polite">
          <span className={`h-2 w-2 rotate-45 ${connected ? "bg-jade shadow-[0_0_8px_#2f6b5e]" : "bg-gold-dark"}`} />
          {connected ? "Live" : "Connecting…"}
        </span>
      </div>
      {messages.length === 0 ? (
        <p className="border border-dashed border-gold/50 p-10 text-center font-display text-xl tracking-widest text-gold">
          No messages yet. Be the first to post!
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {messages.map((m) => (
            <li key={m.id} className="flex gap-4 border-l-2 border-gold bg-ink-2/80 p-5 shadow-[inset_0_0_0_1px_rgba(212,175,95,0.2)]">
              <Avatar name={m.author_name} src={m.avatar_url} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-semibold tracking-wide text-gold-light">{m.author_name}</span>
                  {m.user_id === currentUserId && (
                    <span className="border border-gold/60 px-1.5 text-[0.6rem] tracking-[0.2em] text-gold uppercase">You</span>
                  )}
                  <time dateTime={m.created_at} className="text-xs tracking-wider text-cream/50">
                    {formatTime(m.created_at)}
                  </time>
                </div>
                <p className="mt-2 leading-relaxed whitespace-pre-wrap break-words text-cream/90">{m.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
