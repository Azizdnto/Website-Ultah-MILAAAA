"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const ROUND_SIZE = 10;

// Bank soal Fisika untuk dikoreksi Bu Guru sambil menunggu waktu kejutan terbuka.
const PHYSICS_QUESTIONS = [
  {
    topic: "Mekanika",
    student: "Andi",
    prompt: "Rumus Hukum II Newton adalah F = m × a.",
    answer: true,
    note: "Gaya (F) = massa (m) × percepatan (a).",
  },
  {
    topic: "Satuan SI",
    student: "Budi",
    prompt: "Satuan SI untuk gaya (Force) adalah Joule.",
    answer: false,
    note: "Satuan gaya adalah Newton (N), bukan Joule.",
  },
  {
    topic: "Optik & Gelombang",
    student: "Sinta",
    prompt: "Kecepatan cahaya di ruang hampa sekitar 3 × 10⁸ m/s.",
    answer: true,
    note: "Tepat sekali, c ≈ 3 × 10⁸ m/s.",
  },
  {
    topic: "Listrik Dinamis",
    student: "Raka",
    prompt: "Hukum Ohm dirumuskan V = I × R.",
    answer: true,
    note: "Tegangan = kuat arus × hambatan.",
  },
  {
    topic: "Kalor",
    student: "Doni",
    prompt: "Air murni mendidih pada suhu 100°C di tekanan 1 atm.",
    answer: true,
    note: "Titik didih normal air adalah 100°C.",
  },
  {
    topic: "Fluida",
    student: "Nadia",
    prompt: "Massa jenis (ρ) dihitung dengan rumus ρ = m × V.",
    answer: false,
    note: "Harusnya ρ = m / V (massa dibagi volume).",
  },
  {
    topic: "Gelombang",
    student: "Tono",
    prompt: "Bunyi termasuk gelombang mekanik yang butuh medium untuk merambat.",
    answer: true,
    note: "Di ruang hampa bunyi tidak bisa merambat.",
  },
  {
    topic: "Gravitasi",
    student: "Lina",
    prompt: "Percepatan gravitasi di permukaan Bumi kira-kira 9,8 m/s².",
    answer: true,
    note: "Nilainya sekitar 9,8 m/s² (sering dibulatkan 10 m/s²).",
  },
  {
    topic: "Listrik",
    student: "Fajar",
    prompt: "Satuan SI untuk daya listrik adalah Ampere.",
    answer: false,
    note: "Daya satuannya Watt; Ampere adalah satuan kuat arus.",
  },
  {
    topic: "Energi",
    student: "Putri",
    prompt: "Rumus Energi Kinetik adalah Ek = ½ × m × v².",
    answer: true,
    note: "Setengah kali massa kali kuadrat kecepatan.",
  },
  {
    topic: "Optik",
    student: "Dimas",
    prompt: "Cermin cembung (spion) selalu menghasilkan bayangan nyata dan terbalik.",
    answer: false,
    note: "Cermin cembung menghasilkan bayangan maya, tegak, diperkecil.",
  },
  {
    topic: "Termodinamika",
    student: "Citra",
    prompt: "Energi tidak dapat diciptakan atau dimusnahkan, hanya berubah bentuk.",
    answer: true,
    note: "Sesuai Hukum Kekekalan Energi.",
  },
  {
    topic: "Tekanan",
    student: "Bagus",
    prompt: "Tekanan pada zat padat dirumuskan P = F × A.",
    answer: false,
    note: "Harusnya P = F / A (gaya dibagi luas bidang tekan).",
  },
  {
    topic: "Getaran",
    student: "Rina",
    prompt: "Hubungan frekuensi (f) dan periode (T) adalah f = 1 / T.",
    answer: true,
    note: "Frekuensi berbanding terbalik dengan periode.",
  },
  {
    topic: "Usaha",
    student: "Eko",
    prompt: "Usaha (W) bernilai nol jika benda tidak berpindah sama sekali.",
    answer: true,
    note: "W = F × s; jika perpindahan s = 0, maka W = 0.",
  },
];

function shuffleRound() {
  const pool = [...PHYSICS_QUESTIONS];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, ROUND_SIZE);
}

function getGradeSummary(score) {
  if (score >= 90) {
    return {
      grade: "A+",
      msg: "Mantap Bu Guru Fisika! Nilai nyaris sempurna, siap buka kado spesial 💖👑",
    };
  }
  if (score >= 70) {
    return {
      grade: "B+",
      msg: "Keren Bu Guru! Sedikit lagi menuju nilai 100 ⭐",
    };
  }
  return {
    grade: "C",
    msg: "Belajar lagi dekkkk haduh 😂 Ayo ulangi ronde baru!",
  };
}

const cardAnimInit = { opacity: 0, y: 12, scale: 0.97 };
const cardAnimShow = { opacity: 1, y: 0, scale: 1 };
const cardAnimExit = { opacity: 0, y: -12, scale: 0.97 };
const btnTap = { scale: 0.94 };

export default function TeacherGame() {
  const [open, setOpen] = useState(true);
  const [round, setRound] = useState(() => PHYSICS_QUESTIONS.slice(0, ROUND_SIZE));
  const [step, setStep] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [best, setBest] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setRound(shuffleRound());
    try {
      const saved = Number(localStorage.getItem("teacher_physics_best") || "0");
      if (saved > 0) setBest(saved);
    } catch {}
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleRestart = useCallback(() => {
    clearTimeout(timerRef.current);
    setRound(shuffleRound());
    setStep(0);
    setCorrectCount(0);
    setFeedback(null);
  }, []);

  const handleAnswer = useCallback(
    (choice) => {
      if (feedback || step >= ROUND_SIZE) return;
      const q = round[step];
      const isCorrect = choice === q.answer;
      const nextCorrect = isCorrect ? correctCount + 1 : correctCount;

      if (isCorrect) {
        setCorrectCount(nextCorrect);
        setFeedback({ ok: true, title: "Benar! Kasih A+ 🌟", note: q.note });
      } else {
        setFeedback({ ok: false, title: "Belajar lagi dekkkk haduh 😂", note: q.note });
      }

      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setFeedback(null);
        const nextStep = step + 1;
        setStep(nextStep);
        if (nextStep >= ROUND_SIZE) {
          const finalScore = Math.round((nextCorrect / ROUND_SIZE) * 100);
          if (finalScore > best) {
            setBest(finalScore);
            try {
              localStorage.setItem("teacher_physics_best", String(finalScore));
            } catch {}
          }
        }
      }, 1400);
    },
    [feedback, step, round, correctCount, best],
  );

  if (!open) {
    return (
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={btnTap}
        onClick={() => setOpen(true)}
        className="mt-6 rounded-full bg-white/20 px-6 py-2.5 text-sm font-semibold text-white shadow backdrop-blur transition hover:bg-white/30"
      >
        👩‍🏫 Main Kuis Fisika Sambil Nunggu
      </motion.button>
    );
  }

  const finished = step >= ROUND_SIZE;
  const finalScore = Math.round((correctCount / ROUND_SIZE) * 100);
  const summary = getGradeSummary(finalScore);
  const currentQ = round[step];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.5 }}
      aria-label="Kuis Fisika Ibu Guru"
      className="mt-7 w-full max-w-md rounded-3xl border-4 border-amber-200/80 bg-emerald-950/80 p-5 text-left text-white shadow-2xl backdrop-blur"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
            ⚛️ Kuis Fisika Ibu Guru
          </p>
          <p className="mt-0.5 text-xs text-white/80">
            {finished ? "Rapor Nilai Akhir" : `Soal ${step + 1} dari ${ROUND_SIZE}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-amber-200">
            Benar: {correctCount}/{ROUND_SIZE}
          </span>
          <button
            onClick={() => setOpen(false)}
            aria-label="Sembunyikan game"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs text-white/75 transition hover:bg-white/20"
          >
            ✕
          </button>
        </div>
      </div>

      {finished ? (
        <motion.div
          initial={cardAnimInit}
          animate={cardAnimShow}
          className="mt-4 rounded-2xl bg-white/10 p-5 text-center"
        >
          <p className="text-xs uppercase tracking-widest text-amber-200">Nilai Akhir</p>
          <div className="mt-2 flex items-baseline justify-center gap-2">
            <span className="font-display text-6xl font-bold text-white">{finalScore}</span>
            <span className="rounded-full bg-amber-300/20 px-3 py-1 text-sm font-bold text-amber-200">
              {summary.grade}
            </span>
          </div>
          <p className="mt-2 text-xs text-white/75">
            {correctCount} benar dari {ROUND_SIZE} soal fisika
          </p>
          <p className="mt-3 text-sm font-medium text-emerald-100">{summary.msg}</p>

          <motion.button
            whileTap={btnTap}
            onClick={handleRestart}
            className="mt-5 w-full rounded-2xl bg-gradient-to-r from-rose to-grape px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95"
          >
            Main Lagi (Soal Acak Baru) 🔄
          </motion.button>
        </motion.div>
      ) : (
        <>
          <div className="mt-4 min-h-[118px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step + "-" + currentQ.prompt}
                initial={cardAnimInit}
                animate={cardAnimShow}
                exit={cardAnimExit}
                transition={{ duration: 0.25 }}
                className="rounded-2xl bg-white/10 p-4"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-emerald-200/90">
                  <span>Bab: {currentQ.topic}</span>
                  <span>Murid: {currentQ.student}</span>
                </div>
                <p className="mt-2 font-display text-lg leading-snug text-white sm:text-xl">
                  &ldquo;{currentQ.prompt}&rdquo;
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {feedback ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`mt-4 rounded-2xl px-4 py-3 text-center ${
                feedback.ok ? "bg-emerald-500/30 text-emerald-100" : "bg-rose/45 text-white"
              }`}
            >
              <p className="text-sm font-bold">{feedback.title}</p>
              <p className="mt-1 text-xs text-white/85">{feedback.note}</p>
            </motion.div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <motion.button
                whileTap={btnTap}
                onClick={() => handleAnswer(true)}
                className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-400"
              >
                ✅ Benar
              </motion.button>
              <motion.button
                whileTap={btnTap}
                onClick={() => handleAnswer(false)}
                className="rounded-2xl bg-rose px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-pink-400"
              >
                ❌ Salah
              </motion.button>
            </div>
          )}
        </>
      )}

      <div className="mt-3 flex items-center justify-between text-[11px] text-white/65">
        <span>Soal diacak tiap ronde sambil nunggu!</span>
        <span>Nilai Terbaik: {best}</span>
      </div>
    </motion.section>
  );
}
