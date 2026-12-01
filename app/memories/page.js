"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { useRouter } from "next/navigation";
import Balloons from "@/components/Balloons";
import SpreadText from "@/components/SpreadText";
import { memories } from "@/data/memories";
import { TARGET } from "@/data/birthday";
import { useBackgroundMusic } from "@/lib/useBackgroundMusic";

// Atur volume lagu Memories (1 = 100%, 2 = 200%, 3 = 300%).
const VOLUME = 3;

const viewOnce = { once: true, amount: 0.2 };
const headerInit = { opacity: 0, y: 24 };
const headerShow = { opacity: 1, y: 0 };
const headerTrans = { duration: 0.65, ease: "easeOut" };

const cardInit = { opacity: 0, y: 48 };
const cardShow = { opacity: 1, y: 0 };
const cardTrans = { duration: 0.65, ease: "easeOut" };

const photoInit = { opacity: 0, scale: 1.08 };
const photoShow = { opacity: 1, scale: 1 };
const photoTrans = { duration: 0.75, ease: "easeOut" };

const dateInit = { opacity: 0, y: 12 };
const dateShow = { opacity: 1, y: 0 };
const dateTrans = { delay: 0.12, duration: 0.45, ease: "easeOut" };

const titleInit = { opacity: 0, y: 16 };
const titleShow = { opacity: 1, y: 0 };
const titleTrans = { delay: 0.22, duration: 0.5, ease: "easeOut" };

const capInit = { opacity: 0, y: 18 };
const capShow = { opacity: 1, y: 0 };
const capTrans = { delay: 0.32, duration: 0.55, ease: "easeOut" };

const bounceAnim = { y: [0, 8, 0] };
const bounceTrans = { duration: 1.8, repeat: Infinity, ease: "easeInOut" };

const btnHover = { scale: 1.05 };
const btnTap = { scale: 0.96 };

export default function MemoriesPage() {
  const [allowed, setAllowed] = useState(false);
  const router = useRouter();
  const { audioRef, playing, toggleMusic } = useBackgroundMusic(allowed, VOLUME);
  const { scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  // Kunci halaman: kalau belum waktunya, lempar balik ke halaman utama (hitung mundur).
  useEffect(() => {
    if (Date.now() < TARGET.getTime()) {
      router.replace("/");
    } else {
      setAllowed(true);
    }
  }, [router]);

  // Selama pengecekan / saat belum waktunya, jangan tampilkan apa pun.
  if (!allowed) return null;

  return (
    <main className="relative mx-auto min-h-screen max-w-4xl overflow-hidden px-6 py-12 pb-24">
      <audio ref={audioRef} src="/music/memories.mp3" loop preload="auto" />
      <Balloons />

      {/* Progress bar tipis di atas layar mengikuti posisi scroll */}
      <motion.div
        style={{ scaleX: progressX, transformOrigin: "0% 50%" }}
        className="fixed left-0 right-0 top-0 z-50 h-1 bg-gradient-to-r from-rose via-pink-500 to-grape"
      />

      <motion.header
        initial={headerInit}
        animate={headerShow}
        transition={headerTrans}
        className="relative z-10 mb-14 text-center"
      >
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-rose transition hover:gap-2"
        >
          ← Kembali
        </Link>

        <h1 className="font-display text-5xl text-rose sm:text-6xl">
          <SpreadText text="Memories" />
        </h1>
        <p className="mx-auto mt-3 max-w-md text-slate-600">
          Setiap kenangan punya ceritanya sendiri. Gulir ke bawah pelan-pelan, ya. 💕
        </p>

        <motion.div
          animate={bounceAnim}
          transition={bounceTrans}
          className="mt-6 text-2xl text-rose/70"
          aria-hidden="true"
        >
          ↓
        </motion.div>
      </motion.header>

      <section className="relative z-10 space-y-12 sm:space-y-16">
        {memories.map((m, i) => {
          const reversed = i % 2 === 1;
          const stepNumber = String(i + 1).padStart(2, "0");
          const isVideo = /\.(mp4|webm|mov)$/i.test(m.src);

          return (
            <motion.figure
              key={m.src + i}
              initial={cardInit}
              whileInView={cardShow}
              viewport={viewOnce}
              transition={cardTrans}
              className={`flex flex-col overflow-hidden rounded-[2rem] bg-white/75 shadow-xl shadow-rose/10 ring-1 ring-rose/10 backdrop-blur md:items-center ${reversed ? "md:flex-row-reverse" : "md:flex-row"
                }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden md:w-1/2">
                {isVideo ? (
                  <motion.video
                    src={m.src}
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    preload="metadata"
                    initial={photoInit}
                    whileInView={photoShow}
                    viewport={viewOnce}
                    transition={photoTrans}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <motion.img
                    src={m.src}
                    alt={m.title}
                    initial={photoInit}
                    whileInView={photoShow}
                    viewport={viewOnce}
                    transition={photoTrans}
                    className="h-full w-full object-cover"
                  />
                )}
                <span className="absolute left-4 top-4 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold tracking-wider text-rose shadow backdrop-blur">
                  #{stepNumber}
                </span>
              </div>

              <figcaption className="flex w-full flex-col justify-center px-7 py-8 text-center md:w-1/2 md:px-10 md:text-left">
                <motion.p
                  initial={dateInit}
                  whileInView={dateShow}
                  viewport={viewOnce}
                  transition={dateTrans}
                  className="text-xs font-semibold uppercase tracking-widest text-grape"
                >
                  {m.date}
                </motion.p>

                <motion.h2
                  initial={titleInit}
                  whileInView={titleShow}
                  viewport={viewOnce}
                  transition={titleTrans}
                  className="mt-2 text-2xl font-bold text-slate-800 sm:text-3xl"
                >
                  {m.title}
                </motion.h2>

                <motion.p
                  initial={capInit}
                  whileInView={capShow}
                  viewport={viewOnce}
                  transition={capTrans}
                  className="mt-4 font-display text-2xl leading-snug text-rose"
                >
                  {m.caption}
                </motion.p>
              </figcaption>
            </motion.figure>
          );
        })}
      </section>

      <motion.footer
        initial={cardInit}
        whileInView={cardShow}
        viewport={viewOnce}
        transition={cardTrans}
        className="relative z-10 mt-16 rounded-[2rem] bg-white/70 px-6 py-10 text-center shadow-lg shadow-rose/10 backdrop-blur"
      >
        <p className="font-display text-2xl text-rose sm:text-3xl">
          Terima kasih sudah membuat semua kenangan ini begitu indah 💖 Happy birthdayyyy sayangg ILOVEYOU10000
        </p>

          <div className="mt-7 flex justify-center">
            <motion.div whileHover={btnHover} whileTap={btnTap}>
              <Link
                href="/undangan"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose to-grape px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-rose/30 transition"
              >
                Lihat Kejutan Terakhir 🎁
              </Link>
            </motion.div>
          </div>
      </motion.footer>

      <button
        data-music-toggle="true"
        onClick={toggleMusic}
        aria-label="Putar atau jeda lagu"
        className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-xl shadow-lg backdrop-blur transition hover:scale-105"
      >
        {playing ? "🔊" : "🔇"}
      </button>
    </main>
  );
}
