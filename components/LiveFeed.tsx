"use client";

import { useEffect, useMemo, useState } from "react";
import type { Message } from "@/lib/db";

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
    <>
      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">All messages</h2>
        <span className="flex items-center gap-1.5 text-xs text-zinc-500" aria-live="polite">
          <span className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-zinc-400"}`} />
          {connected ? "Live" : "Connecting…"}
        </span>
      </div>
      {messages.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-zinc-500 dark:border-zinc-700">
          No messages yet. Be the first to post!
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
          {messages.map((m) => (
            <li key={m.id} className="flex gap-3 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-700 dark:bg-sky-900 dark:text-sky-200">
                {m.author_name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold">{m.author_name}</span>
                  {m.user_id === currentUserId && <span className="text-xs text-sky-600">you</span>}
                  <time dateTime={m.created_at} className="text-xs text-zinc-500">
                    {formatTime(m.created_at)}
                  </time>
                </div>
                <p className="mt-1 whitespace-pre-wrap break-words">{m.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
