import { getCurrentUser } from "@/lib/auth/server";
import { latestMessageId, listMessagesAfter } from "@/lib/db";

export const maxDuration = 60;

const POLL_MS = 2000;
const STREAM_MS = 45_000;

function parseId(value: string | null) {
  return value && /^\d{1,18}$/.test(value) ? value : null;
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const url = new URL(request.url);
  let lastId =
    parseId(request.headers.get("last-event-id")) ??
    parseId(url.searchParams.get("after")) ??
    (await latestMessageId());

  const encoder = new TextEncoder();
  const signal = request.signal;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (chunk: string) => controller.enqueue(encoder.encode(chunk));
      const deadline = Date.now() + STREAM_MS;
      send("retry: 1000\n\n");

      try {
        while (!signal.aborted && Date.now() < deadline) {
          const messages = await listMessagesAfter(lastId);
          for (const m of messages) {
            send(`id: ${m.id}\nevent: message\ndata: ${JSON.stringify(m)}\n\n`);
            lastId = m.id;
          }
          if (messages.length === 0) send(": ping\n\n");
          await new Promise((resolve) => setTimeout(resolve, POLL_MS));
        }
      } catch (err) {
        if (!signal.aborted) console.error("[messages/stream]", err);
      } finally {
        try {
          controller.close();
        } catch {}
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
