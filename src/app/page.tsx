"use client";

import { db } from "@/lib/db";
import type { AppSchema } from "@/instant.schema";
import { id, InstaQLEntity } from "@instantdb/react";
import { useMemo } from "react";

type JamEmoji = InstaQLEntity<AppSchema, "emojis">;

const room = db.room("emojijam");

const EMOJIS = ["🔥", "✨", "😂", "💀", "🎉"]; // 5-click palette

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function dropEmoji(emoji: string) {
  const x = rand(5, 95);
  const y = rand(8, 92);
  const r = rand(-25, 25);
  const s = rand(0.85, 1.45);

  db.transact(
    db.tx.emojis[id()].create({
      emoji,
      x,
      y,
      r,
      s,
      createdAt: Date.now(),
    }),
  );
}

function EmojiChip({ emoji }: { emoji: string }) {
  return (
    <button
      onClick={() => dropEmoji(emoji)}
      className="group relative flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-2xl shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/10 active:translate-y-0"
      aria-label={`Drop ${emoji}`}
    >
      <span className="transition group-hover:scale-110">{emoji}</span>
    </button>
  );
}

function EmojiDot({ e }: { e: JamEmoji }) {
  return (
    <div
      className="absolute select-none"
      style={{
        left: `${e.x}%`,
        top: `${e.y}%`,
        transform: `translate(-50%, -50%) rotate(${e.r}deg) scale(${e.s})`,
        filter: "drop-shadow(0 12px 18px rgba(0,0,0,.28))",
      }}
      title={new Date(e.createdAt).toLocaleTimeString()}
    >
      <div className="animate-pop text-[56px] leading-none">{e.emoji}</div>
    </div>
  );
}

export default function Page() {
  const { isLoading, error, data } = db.useQuery({
    emojis: {
      $: { order: { createdAt: "desc" }, limit: 500 },
    },
  });

  const { peers } = db.rooms.usePresence(room);
  const numUsers = 1 + Object.keys(peers).length;

  const emojis = useMemo(() => {
    const list = data?.emojis ?? [];
    // Render oldest first so new ones appear on top visually.
    return [...list].reverse();
  }, [data?.emojis]);

  if (isLoading) return null;
  if (error)
    return (
      <div className="p-6 text-red-300">
        Error loading Emojijam: <span className="font-mono">{error.message}</span>
      </div>
    );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070711] text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 opacity-80">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="absolute right-0 top-10 h-96 w-96 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-[28rem] w-[28rem] rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      {/* HUD */}
      <div className="relative mx-auto flex max-w-5xl flex-col gap-4 px-6 pb-10 pt-8">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Live • {numUsers} jamming
            </div>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              emojijam
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/70">
              Click an emoji. Everyone sees it. The screen fills up. (Chaotic good.)
            </p>
          </div>

          <div className="flex items-center gap-2">
            {EMOJIS.map((e) => (
              <EmojiChip key={e} emoji={e} />
            ))}
          </div>
        </div>

        <div className="relative h-[70vh] w-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.08),transparent_50%),radial-gradient(circle_at_80%_60%,rgba(255,255,255,0.06),transparent_55%)]" />

          {/* Prompt */}
          {emojis.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="rounded-2xl border border-white/10 bg-black/30 px-5 py-4 text-center backdrop-blur">
                <div className="text-lg font-medium">Start the jam</div>
                <div className="mt-1 text-sm text-white/70">
                  Smash an emoji button up top.
                </div>
              </div>
            </div>
          ) : null}

          {/* Emojis */}
          <div className="absolute inset-0">
            {emojis.map((e) => (
              <EmojiDot key={e.id} e={e} />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-white/60">
          <div>
            Tip: open this on your phone too. The more clicks, the more chaos.
          </div>
          <div className="font-mono">{emojis.length} emojis on screen</div>
        </div>
      </div>

      {/* Tiny CSS for pop animation */}
      <style jsx global>{`
        @keyframes pop {
          0% {
            transform: scale(0.6);
            opacity: 0;
          }
          60% {
            transform: scale(1.08);
            opacity: 1;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-pop {
          animation: pop 220ms ease-out;
        }
      `}</style>
    </div>
  );
}
