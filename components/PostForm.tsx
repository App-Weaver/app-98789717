"use client";

import { useActionState, useState } from "react";
import { postMessageAction, type PostState } from "@/app/feed/actions";

export default function PostForm() {
  const [state, formAction, pending] = useActionState<PostState, FormData>(postMessageAction, {});

  return (
    <form action={formAction} className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <Composer key={state.ok ?? 0} pending={pending} error={state.error} />
    </form>
  );
}

function Composer({ pending, error }: { pending: boolean; error?: string }) {
  const [text, setText] = useState("");
  const remaining = 280 - text.length;

  return (
    <>
      <textarea
        name="body"
        required
        maxLength={280}
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What's happening?"
        className="w-full resize-none bg-transparent text-lg outline-none placeholder:text-zinc-400"
      />
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      <div className="mt-2 flex items-center justify-end gap-3">
        <span className={`text-sm ${remaining < 20 ? "text-amber-600" : "text-zinc-500"}`}>{remaining}</span>
        <button
          type="submit"
          disabled={pending || text.trim().length === 0}
          className="rounded-full bg-sky-600 px-5 py-2 font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
        >
          {pending ? "Posting…" : "Post"}
        </button>
      </div>
    </>
  );
}
