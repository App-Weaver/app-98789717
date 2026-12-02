"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { updateProfileAction, type ProfileState } from "@/app/profile/actions";
import Avatar from "./Avatar";

const AVATAR_PX = 256;

async function resizeImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_PX;
  canvas.height = AVATAR_PX;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_PX,
    AVATAR_PX,
  );
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode image"))), "image/jpeg", 0.85),
  );
}

const input = "deco-input";

export default function ProfileForm({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(updateProfileAction, {});
  const [displayName, setDisplayName] = useState(name);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [remove, setRemove] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFileError("Please choose an image file.");
      return;
    }
    try {
      const resized = await resizeImage(file);
      setBlob(resized);
      setPreview(URL.createObjectURL(resized));
      setRemove(false);
    } catch {
      setFileError("Could not read that image. Try a JPEG or PNG.");
    }
  }

  function submit(formData: FormData) {
    if (blob) formData.set("avatar", blob, "avatar.jpg");
    if (remove) formData.set("removeAvatar", "1");
    formAction(formData);
  }

  const shownAvatar = remove ? null : (preview ?? avatarUrl);

  return (
    <form action={submit} className="flex flex-col gap-6">
      <div className="flex items-center gap-5">
        <Avatar name={displayName || name} src={shownAvatar} size="lg" />
        <div className="flex flex-col gap-2">
          <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" id="avatar-input" />
          <label
            htmlFor="avatar-input"
            className="deco-btn-outline"
          >
            {shownAvatar ? "Change picture" : "Add picture"}
          </label>
          {shownAvatar && (
            <button
              type="button"
              onClick={() => {
                setBlob(null);
                setPreview(null);
                setRemove(Boolean(avatarUrl));
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="text-xs tracking-[0.2em] text-ruby uppercase hover:underline"
            >
              Remove picture
            </button>
          )}
        </div>
      </div>
      {fileError && <p role="alert" className="deco-alert">{fileError}</p>}

      <label className="deco-label flex flex-col gap-2">
        Display name
        <input
          name="name"
          type="text"
          required
          maxLength={50}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className={input}
        />
      </label>

      {state.error && (
        <p role="alert" className="deco-alert">
          {state.error}
        </p>
      )}
      {state.saved && !state.error && !pending && (
        <p role="status" className="deco-success">
          Profile saved.
        </p>
      )}

      <div className="flex items-center justify-between">
        <Link href="/feed" className="deco-link text-sm">
          ← Back to feed
        </Link>
        <button
          type="submit"
          disabled={pending || displayName.trim().length === 0}
          className="deco-btn"
        >
          {pending ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
