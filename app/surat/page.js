"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Balloons from "@/components/Balloons";
import SpreadText from "@/components/SpreadText";
import { TARGET } from "@/data/birthday";
import { letter } from "@/data/letter";
import { useBackgroundMusic } from "@/lib/useBackgroundMusic";

// Atur volume lagu latar halaman surat (1 = 100%, 1.8 = 180%).
const VOLUME = 1.8;

const headerInit = { opacity: 0, y: 20 };
const headerShow = { opacity: 1, y: 0 };
const headerTrans = { duration: 0.6, ease: "easeOut" };

const cardInit = { opacity: 0, y: 28, scale: 0.97 };
const cardShow = { opacity: 1, y: 0, scale: 1 };
const cardTrans = { delay: 0.15, duration: 0.7, ease: "easeOut" };

const btnHover = { scale: 1.05 };
const btnTap = { scale: 0.96 };

export default function SuratPage() {
  const [allowed, setAllowed] = useState(false);
  const router = useRouter();
  const { audioRef, playing, toggleMusic } = useBackgroundMusic(allowed, VOLUME);

  // Kunci halaman: jika belum waktunya, arahkan kembali ke halaman utama (hitung mundur).
  useEffect(() => {
    if (Date.now() < TARGET.getTime()) {
      router.replace("/");
    } else {
      setAllowed(true);
    }
  }, [router]);

  if (!allowed) return null;

  return (
    <main className="relative mx-auto flex min-h-screen max-w-2xl flex-col px-6 py-12">
      <audio ref={audioRef} src={letter.music} loop preload="auto" />
      <Balloons />

      <motion.div
        initial={headerInit}
        animate={headerShow}
        transition={headerTrans}
        className="relative z-10 mb-8 text-center"
      >
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-rose transition hover:gap-2"
        >
          ← Kembali
        </Link>

        <div className="mb-3 text-5xl">💌</div>
        <h1 className="font-display text-4xl text-rose sm:text-5xl">
          <SpreadText text={letter.title} />
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 sm:text-base">
          {letter.subtitle}
        </p>
      </motion.div>

      <motion.article
        initial={cardInit}
        animate={cardShow}
        transition={cardTrans}
        className="relative z-10 rounded-[2rem] bg-white/80 p-7 shadow-xl shadow-rose/10 ring-1 ring-rose/10 backdrop-blur sm:p-10"
      >
        <p className="font-display text-2xl text-rose sm:text-3xl">
          {letter.greeting}
        </p>

        <div className="mt-6 space-y-5 text-base leading-relaxed text-slate-700 sm:text-lg">
          {letter.paragraphs.map((text, i) => (
            <p key={i}>{text}</p>
          ))}
        </div>

        <div className="mt-10 border-t border-rose/15 pt-6 text-right">
          <p className="text-sm text-slate-500">{letter.closing}</p>
          <p className="mt-1 font-display text-2xl text-rose sm:text-3xl">
            {letter.sender}
          </p>
        </div>
      </motion.article>

      <div className="relative z-10 mt-10 flex flex-wrap items-center justify-center gap-4">
        <motion.div whileHover={btnHover} whileTap={btnTap}>
          <Link
            href="/memories"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose to-grape px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-rose/30 transition"
          >
            Yuk lanjut          </Link>
        </motion.div>
      </div>

      <button
        data-music-toggle="true"
        onClick={toggleMusic}
        aria-label="Putar atau jeda musik"
        className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-xl shadow-lg backdrop-blur transition hover:scale-105"
      >
        {playing ? "🔊" : "🔇"}
      </button>
    </main>
  );
}
