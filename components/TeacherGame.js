"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Daftar soal "Koreksi Tugas Murid" sambil menunggu waktu kejutan terbuka.
const QUESTIONS = [
  {
    subject: "Matematika",
    student: "Andi",
    prompt: "2 + 2 × 2 = 6",
    answer: true,
    ok: "Betul! Perkalian didahulukan ya, Bu Guru teliti banget! 🌟",
    oops: "Ups, perkalian dulu (2 + 4 = 6), coba cek lagi Bu Guru 😆",
  },
  {
    subject: "Matematika",
    student: "Budi",
    prompt: "1 + 1 = 11",
    answer: false,
    ok: "Haha betul salah! Kebanyakan main HP nih Budi 😂",
    oops: "Waduh Bu Guru, masa 1 + 1 jadi 11 🙈",
  },
  {
    subject: "Pelajaran Hati",
    student: "Sinta",
    prompt: "Guru paling sabar & cantik di sekolah adalah Ibu Guru!",
    answer: true,
    ok: "Seratus buat Sinta! Fakta mutlak ini mah 💖",
    oops: "Lho kok disalahin? Padahal ini jawaban paling jujur sedunia ❤️",
  },
  {
    subject: "IPA",
    student: "Raka",
    prompt: "Air murni mendidih pada suhu 100°C.",
    answer: true,
    ok: "Tepat sekali! Kasih nilai A+ untuk Raka ✨",
    oops: "Hehe air mendidih memang di 100°C lho Bu Guru 🌡️",
  },
  {
    subject: "Logika Kelas",
    student: "Doni",
    prompt: "PR hari ini boleh dikumpulkan tahun depan saja ya, Bu?",
    answer: false,
    ok: "Tegas! Jangan mau dikibulin murid ya Bu Guru 😎",
    oops: "Wah, nanti sekelas ikut-ikutan bolos PR semua nih 😅",
  },
  {
    subject: "Bahasa",
    student: "Nadia",
    prompt: "Hari ini di kalender adalah tanggal 30 Februari.",
    answer: false,
    ok: "Jeli! Februari nggak pernah sampai tanggal 30 📅",
    oops: "Eits, Februari cuma sampai 28 atau 29 aja lho Bu 😜",
  },
  {
    subject: "Sejarah Spesial",
    student: "Kelas Kita",
    prompt: "Ulang tahun Ibu Guru dirayakan dengan penuh cinta! 🎉",
    answer: true,
    ok: "Pasti dong! Bentar lagi waktunya tiba 🎂💖",
    oops: "Masa nggak dirayakan? Kan hari ini spesial banget 🥳",
  },
  {
    subject: "Matematika",
    student: "Tono",
    prompt: "12 × 5 = 60",
    answer: true,
    ok: "Mantap! Langsung kasih stempel bintang lima ⭐",
    oops: "Hitung pelan-pelan: 12 × 5 = 60 kok Bu Guru ✨",
  },
  {
    subject: "Geografi",
    student: "Lina",
    prompt: "Matahari terbit dari sebelah Barat.",
    answer: false,
    ok: "Betul, harusnya dari sebelah Timur! 🌅",
    oops: "Ketuker arah nih Bu, matahari terbit dari Timur 😄",
  },
  {
    subject: "IPA",
    student: "Fajar",
    prompt: "Tumbuhan hijau membuat makanannya sendiri lewat fotosintesis.",
    answer: true,
    ok: "Cerdas! Nilai 100 buat Fajar 🌱",
    oops: "Fotosintesis memang cara tumbuhan bikin makanan lho Bu 🌿",
  },
  {
    subject: "Matematika",
    student: "Putri",
    prompt: "Setengah dari 50 adalah 20.",
    answer: false,
    ok: "Pintar! Setengah dari 50 harusnya 25 ✏️",
    oops: "Ups, 50 dibagi 2 hasilnya 25 ya Bu Guru 😊",
  },
  {
    subject: "Catatan Cinta",
    student: "Pengirim Kejutan",
    prompt: "Senyum Ibu Guru bikin hari ini jadi 100% lebih indah.",
    answer: true,
    ok: "Auto A++ tanpa revisi! Senyum terus ya sayang 💕",
    oops: "Eh masa salah? Di mataku itu selalu benar kok ❤️",
  },
];

function getRank(score) {
  if (score >= 13) return "Ratu Kelas Paling Hebat 👑";
  if (score >= 8) return "Guru Teladan & Tersayang 🏆";
  if (score >= 4) return "Guru Favorit Murid ⭐";
  return "Guru Baru yang Manis 🌷";
}

function pickNextIndex(current) {
  let next = Math.floor(Math.random() * QUESTIONS.length);
  if (next === current && QUESTIONS.length > 1) {
    next = (current + 1) % QUESTIONS.length;
  }
  return next;
}

const cardAnimInit = { opacity: 0, y: 12, scale: 0.97 };
const cardAnimShow = { opacity: 1, y: 0, scale: 1 };
const cardAnimExit = { opacity: 0, y: -12, scale: 0.97 };
const btnTap = { scale: 0.94 };

export default function TeacherGame() {
  const [open, setOpen] = useState(true);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("teacher_game_best") || "0");
      if (saved > 0) setBest(saved);
    } catch {}
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleGrade = useCallback(
    (choice) => {
      if (feedback) return;
      const q = QUESTIONS[qIndex];
      const correct = choice === q.answer;

      if (correct) {
        const nextScore = score + 1;
        const nextStreak = streak + 1;
        setScore(nextScore);
        setStreak(nextStreak);
        if (nextScore > best) {
          setBest(nextScore);
          try {
            localStorage.setItem("teacher_game_best", String(nextScore));
          } catch {}
        }
        setFeedback({ ok: true, text: q.ok });
      } else {
        setStreak(0);
        setFeedback({ ok: false, text: q.oops });
      }

      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setFeedback(null);
        setQIndex((prev) => pickNextIndex(prev));
      }, 1300);
    },
    [feedback, qIndex, score, streak, best],
  );

  if (!open) {
    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={btnTap}
        onClick={() => setOpen(true)}
        className="mt-6 rounded-full bg-white/20 px-6 py-2.5 text-sm font-semibold text-white shadow backdrop-blur transition hover:bg-white/30"
      >
        👩‍🏫 Main Game Ibu Guru Sambil Nunggu
      </motion.button>
    );
  }

  const q = QUESTIONS[qIndex];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.5 }}
      aria-label="Mini game koreksi tugas Ibu Guru"
      className="mt-7 w-full max-w-md rounded-3xl border-4 border-amber-200/80 bg-emerald-950/80 p-5 text-left text-white shadow-2xl backdrop-blur"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
            👩‍🏫 Misi Ibu Guru • Koreksi Tugas
          </p>
          <p className="mt-0.5 text-xs text-white/80">{getRank(score)}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
            ⭐ {score}
          </span>
          {streak >= 2 && (
            <span className="rounded-full bg-rose/80 px-2.5 py-1 text-xs font-bold text-white">
              🔥 {streak}
            </span>
          )}
          <button
            onClick={() => setOpen(false)}
            aria-label="Sembunyikan game"
            className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs text-white/75 transition hover:bg-white/20"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="mt-4 min-h-[116px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={qIndex}
            initial={cardAnimInit}
            animate={cardAnimShow}
            exit={cardAnimExit}
            transition={{ duration: 0.25 }}
            className="rounded-2xl bg-white/10 p-4"
          >
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-emerald-200/90">
              <span>Mapel: {q.subject}</span>
              <span>Murid: {q.student}</span>
            </div>
            <p className="mt-2 font-display text-lg leading-snug text-white sm:text-xl">
              &ldquo;{q.prompt}&rdquo;
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {feedback ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`mt-4 rounded-2xl px-4 py-3 text-center text-sm font-semibold ${
            feedback.ok ? "bg-emerald-500/30 text-emerald-100" : "bg-rose/40 text-white"
          }`}
        >
          {feedback.text}
        </motion.div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <motion.button
            whileTap={btnTap}
            onClick={() => handleGrade(true)}
            className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-400"
          >
            ✅ Benar (Kasih A+)
          </motion.button>
          <motion.button
            whileTap={btnTap}
            onClick={() => handleGrade(false)}
            className="rounded-2xl bg-rose px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-pink-400"
          >
            ❌ Salah (Revisi)
          </motion.button>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between text-[11px] text-white/65">
        <span>Koreksi sambil nunggu kejutannya kebuka ya!</span>
        <span>Rekor: {best} ⭐</span>
      </div>
    </motion.section>
  );
}
