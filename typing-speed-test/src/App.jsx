import { useEffect, useMemo, useRef, useState } from "react";

const WORDS_TR = [
  "yok","ad","saat","var","ile","burada","ara","biraz","gibi","biz","sonra","atmak","yapılmak",
  "sormak","yol","bir","büyük","el","ancak","bulunmak","çekmek","verilmek","dış","tüm",
  "kalmak","gelmek","gitmek","almak","vermek","demek","bilmek","olmak","istemek","görmek",
  "zaman","insan","şey","daha","çok","kadar","iyi","kötü","her","bazı","neden","nasıl",
  "bugün","yarın","şimdi","hemen","belki","mutlaka","çünkü","fakat","ama","ve","veya"
];

const pickWords = (count = 120) =>
  Array.from({ length: count }, () => WORDS_TR[Math.floor(Math.random() * WORDS_TR.length)]);

export default function App() {
  const [words, setWords] = useState(() => pickWords(140));
  const [input, setInput] = useState("");
  const [index, setIndex] = useState(0);

  const [started, setStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [finished, setFinished] = useState(false);

  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [keystrokes, setKeystrokes] = useState(0); // opsiyonel

  const [statuses, setStatuses] = useState([]); // "correct" | "wrong"
  const inputRef = useRef(null);

  // Timer
  useEffect(() => {
    if (!started || finished) return;

    if (timeLeft <= 0) {
      setFinished(true);
      return;
    }

    const t = setInterval(() => setTimeLeft((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, [started, timeLeft, finished]);

  const currentWord = words[index] || "";

  const onChange = (e) => {
    const val = e.target.value;

    // ilk karakterde timer başlasın
    if (!started && val.length > 0) setStarted(true);

    // tuş vuruşu sayımı (çok basic)
    if (val.length > input.length) setKeystrokes((k) => k + (val.length - input.length));

    setInput(val);

    // boşlukla kelime tamamla
    if (val.endsWith(" ")) {
      const typed = val.trim();

      const isCorrect = typed === currentWord;
      setStatuses((s) => [...s, isCorrect ? "correct" : "wrong"]);
      if (isCorrect) setCorrect((c) => c + 1);
      else setWrong((w) => w + 1);

      setIndex((i) => i + 1);
      setInput("");
    }
  };

  const restart = () => {
    setWords(pickWords(140));
    setInput("");
    setIndex(0);
    setStarted(false);
    setTimeLeft(60);
    setFinished(false);
    setCorrect(0);
    setWrong(0);
    setKeystrokes(0);
    setStatuses([]);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const total = correct + wrong;
  const accuracy = total === 0 ? 0 : (correct / total) * 100;

  // DKS: 60 sn test olduğu için correct direkt “dakikadaki doğru kelime” gibi kullanılabilir
  const dks = correct;

  return (
    <div style={{ minHeight: "100vh", background: "#b7d7f2", padding: 22, fontFamily: "system-ui" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}>
        <button style={{ padding: "10px 16px", borderRadius: 8, border: "none", background: "#3b82f6", color: "#fff" }}>
          Giriş
        </button>

        <div style={{ padding: "10px 16px", borderRadius: 8, background: "#22c55e", color: "#fff" }}>
          Turkish
        </div>

        <div style={{ marginLeft: 10, fontWeight: 700, opacity: 0.8 }}>Test dilini değiştirin</div>
      </div>

      <div style={{ background: "#fff", borderRadius: 10, padding: 18, border: "1px solid #c7d7e6" }}>
        <div style={{ fontSize: 46, lineHeight: 1.25, fontFamily: "Georgia, serif" }}>
          {words.slice(0, 40).map((w, i) => {
            const globalIndex = i; // ilk 40 kelimeyi gösteriyoruz (istersen scroll ekleriz)
            const st = statuses[globalIndex];
            const isCurrent = globalIndex === index && !finished;

            let color = "#111";
            let bg = "transparent";
            if (st === "correct") color = "#16a34a";
            if (st === "wrong") color = "#dc2626";
            if (isCurrent) bg = "#e5e7eb";

            return (
              <span key={globalIndex} style={{ marginRight: 12, color, background: bg, padding: "2px 6px", borderRadius: 6 }}>
                {w}
              </span>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 14 }}>
        <input
          ref={inputRef}
          value={input}
          onChange={onChange}
          disabled={finished}
          placeholder={finished ? "Test bitti" : "Yazmaya başla..."}
          style={{
            flex: 1,
            padding: 16,
            fontSize: 24,
            borderRadius: 10,
            border: "1px solid #9fb6c9",
            outline: "none",
          }}
        />

        <div style={{ width: 110, textAlign: "center", padding: 16, fontSize: 28, borderRadius: 10, background: "#334155", color: "#fff" }}>
          {`0:${String(timeLeft).padStart(2, "0")}`}
        </div>

        <button
          onClick={restart}
          style={{ padding: 16, borderRadius: 10, border: "none", background: "#60a5fa", color: "#fff", fontSize: 20 }}
          title="Restart"
        >
          ↻
        </button>
      </div>

      {finished && (
        <div style={{ marginTop: 18, background: "#fff", borderRadius: 10, padding: 18, border: "1px solid #c7d7e6", maxWidth: 520 }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: "#2f6b1a" }}>{dks} DKS</div>
          <div style={{ opacity: 0.7, marginBottom: 12 }}>(dakikada doğru kelime)</div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div><b>Tuş Vuruşu</b>: {keystrokes}</div>
            <div><b>Doğruluk</b>: {accuracy.toFixed(2)}%</div>
            <div><b>Doğru kelime</b>: {correct}</div>
            <div><b>Yanlış kelime</b>: {wrong}</div>
          </div>
        </div>
      )}
    </div>
  );
}
