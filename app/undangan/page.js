"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Balloons from "@/components/Balloons";
import SpreadText from "@/components/SpreadText";
import { TARGET } from "@/data/birthday";
import { useBackgroundMusic } from "@/lib/useBackgroundMusic";

// Atur volume lagu di halaman undangan (1 = 100%, 1.8 = 180%).
const VOLUME = 1.8;

const headerInit = { opacity: 0, y: 20 };
const headerShow = { opacity: 1, y: 0 };
const headerTrans = { duration: 0.6, ease: "easeOut" };

const cardInit = { opacity: 0, y: 28, scale: 0.96 };
const cardShow = { opacity: 1, y: 0, scale: 1 };
const cardTrans = { delay: 0.15, duration: 0.7, ease: "easeOut" };

const btnHover = { scale: 1.05 };
const btnTap = { scale: 0.95 };

function burstConfetti() {
  if (typeof window === "undefined") return;
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "70",
  });
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const colors = ["#ff6f91", "#7c5cff", "#ffd166", "#06d6a0", "#ff9a9e", "#ffffff"];
  const pieces = [];
  for (let i = 0; i < 120; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.4,
      r: 6 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: -2.5 + Math.random() * 5,
      vy: 2.5 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      vrot: -0.25 + Math.random() * 0.5,
    });
  }
  let frame = 0;
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6);
      ctx.restore();
    }
    frame += 1;
    if (frame < 200) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  }
  tick();
}

export default function UndanganPage() {
  const [allowed, setAllowed] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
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

  const handleConfirm = useCallback(() => {
    setConfirmed(true);
    burstConfetti();
  }, []);

  if (!allowed) return null;

  return (
    <main className="relative mx-auto flex min-h-screen max-w-2xl flex-col items-center px-6 py-12 pb-24 text-center">
      {/* Ganti src di bawah ini jika ingin memakai file lagu khusus undangan */}
      <audio ref={audioRef} src="/music/greeting.mp3" loop preload="auto" />
      <Balloons />

      <motion.header
        initial={headerInit}
        animate={headerShow}
        transition={headerTrans}
        className="relative z-10 mb-8"
      >
        <Link
          href="/memories"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-rose transition hover:gap-2"
        >
          ← Kembali ke Memories
        </Link>

        <div className="mb-3 text-5xl">🎁</div>
        <h1 className="font-display text-4xl text-rose sm:text-5xl">
          <SpreadText text="Satu Kejutan Terakhir" />
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 sm:text-base">
          Ada undangan spesial buat kamu nih, dibaca baik-baik ya! ✨
        </p>
      </motion.header>

      <motion.section
        initial={cardInit}
        animate={cardShow}
        transition={cardTrans}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] bg-white/80 p-4 shadow-xl shadow-rose/15 ring-1 ring-rose/15 backdrop-blur sm:p-5"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/photos/undangan.jpg"
          alt="Undangan Special Celebration at Cafe Tutur"
          className="h-auto w-full rounded-[1.4rem] object-contain shadow-md"
        />

        <div className="mt-5 px-2 pb-2">
          {confirmed ? (
            <motion.p
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl bg-rose/10 px-5 py-4 text-base font-semibold text-rose"
            >
              Yeay! Sampai ketemu hari Sabtu jam 4, jangan lupa baju putihnya ya sayangg! 🥰🤍
            </motion.p>
          ) : (
            <motion.button
              whileHover={btnHover}
              whileTap={btnTap}
              onClick={handleConfirm}
              className="w-full rounded-full bg-gradient-to-r from-rose to-grape px-8 py-4 text-base font-semibold text-white shadow-lg shadow-rose/30 transition"
            >
              Aku Siap Datang! 🤍🎉
            </motion.button>
          )}
        </div>
      </motion.section>

      <div className="relative z-10 mt-10 flex flex-wrap items-center justify-center gap-4">
        <motion.div whileHover={btnHover} whileTap={btnTap}>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-semibold text-rose shadow ring-1 ring-rose/20 transition"
          >
            ← Kembali ke Awal
          </Link>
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
