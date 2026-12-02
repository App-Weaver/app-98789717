"use client";

import { useActionState, useState } from "react";
import { postMessageAction, type PostState } from "@/app/feed/actions";

export default function PostForm() {
  const [state, formAction, pending] = useActionState<PostState, FormData>(postMessageAction, {});

  return (
    <form action={formAction} className="deco-panel p-6">
      <p className="deco-label mb-3">Compose a dispatch</p>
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
        className="deco-input resize-none text-lg"
      />
      {error && <p role="alert" className="deco-alert mt-3">{error}</p>}
      <div className="mt-4 flex items-center justify-end gap-4">
        <span className={`text-sm tracking-widest ${remaining < 20 ? "text-ruby" : "text-gold/70"}`}>{remaining}</span>
        <button
          type="submit"
          disabled={pending || text.trim().length === 0}
          className="deco-btn"
        >
          {pending ? "Posting…" : "Post"}
        </button>
      </div>
    </>
  );
}
