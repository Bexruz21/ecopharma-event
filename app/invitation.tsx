"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Check,
  X,
  Download,
  MailCheck,
  PencilLine,
} from "lucide-react";
import {
  eventStart,
  eventEnd,
  type Answer,
  normalize,
  validName,
} from "@/lib/rsvp";

function TimeLeft() {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!now) return <div className="countdown" />;
  if (now >= eventStart)
    return (
      <p className="now">
        {now < eventEnd ? "Bayram boshlandi!" : "Yangi yilingiz muborak!"}
      </p>
    );
  const sec = Math.floor((eventStart - now) / 1000);
  const times = [
    Math.floor(sec / 86400),
    Math.floor(sec / 3600) % 24,
    Math.floor(sec / 60) % 60,
    sec % 60,
  ];
  return (
    <div className="countdown">
      <div className="until">Bayramgacha</div>
      <div className="clock" role="timer">
        {times.map((x, i) => (
          <div key={i}>
            <b>{String(x).padStart(2, "0")}</b>
            <span>{["kun", "soat", "daqiqa", "soniya"][i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
const key = "eco.yangi-yil.2027";
const answerKey = key + ".answer";
function remember(token: string, answer: Answer) {
  try {
    localStorage.setItem(key, token);
    localStorage.setItem(
      answerKey,
      JSON.stringify({ name: answer.name, attending: answer.attending, token }),
    );
  } catch {
    /* Browser storage may be disabled. */
  }
}
function previous(token: string): Answer | null {
  try {
    const data = JSON.parse(localStorage.getItem(answerKey) || "null");
    if (
      data?.token === token &&
      typeof data.name === "string" &&
      validName(data.name) &&
      typeof data.attending === "boolean"
    )
      return { name: data.name, attending: data.attending };
  } catch {}
  return null;
}
function makeToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}
async function request(token: string, data?: Answer) {
  const res = await fetch("/api/javob", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, action: data ? "answer" : "check", ...data }),
    cache: "no-store",
    signal:
      typeof AbortSignal.timeout === "function"
        ? AbortSignal.timeout(14000)
        : undefined,
  });
  const body = (await res.json()) as {
    response: Answer | null;
    error?: string;
  };
  if (!res.ok) throw new Error(body.error || "Javob saqlanmadi.");
  return body.response as Answer | null;
}
function Rsvp({ celebrate }: { celebrate: () => void }) {
  const token = useRef("");
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [choice, setChoice] = useState<boolean | null>(null);
  const [saved, setSaved] = useState<Answer | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [closed, setClosed] = useState(false);
  const [changing, setChanging] = useState(false);
  useEffect(() => {
    let active = true;
    setClosed(Date.now() >= eventEnd);
    function setSavedAnswer(a: Answer) {
      setSaved(a);
      setChoice(a.attending);
      setName(a.name);
    }
    let prior = "";
    try {
      prior = localStorage.getItem(key) || "";
    } catch {}
    if (!/^[0-9a-f]{64}$/.test(prior)) prior = "";
    token.current = prior || makeToken();
    const local = prior && previous(prior);
    if (local) {
      setSavedAnswer(local);
      setBusy(false);
      return;
    }
    if (prior)
      request(prior)
        .then((a) => {
          if (active && a) {
            remember(prior, a);
            setSavedAnswer(a);
          }
        })
        .catch(() => {
          if (active)
            setError(
              "Oldingi javobingizni yuklab bo‘lmadi. Sahifani yangilang yoki javobni qayta yuboring.",
            );
        })
        .finally(() => {
          if (active) setBusy(false);
        });
    else setBusy(false);
    return () => {
      active = false;
    };
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const clean = normalize(name);
    if (!validName(clean)) {
      setError("Iltimos, ismingizni harflar bilan yozing.");
      input.current?.focus();
      return;
    }
    if (choice === null) {
      setError("Iltimos, kelishingiz yoki kela olmasligingizni belgilang.");
      return;
    }
    if (saved?.name === clean && saved.attending === choice) {
      setChanging(false);
      return;
    }
    setBusy(true);
    setError("");
    try {
      try {
        localStorage.setItem(key, token.current);
      } catch {}
      const result = await request(token.current, {
        name: clean,
        attending: choice,
      });
      if (!result) throw Error();
      remember(token.current, result);
      setName(result.name);
      setSaved(result);
      setChanging(false);
      if (result.attending) celebrate();
    } catch (e) {
      setError(
        e instanceof Error && e.message.includes("Javob")
          ? e.message
          : "Javob saqlanmadi. Internetni tekshirib, yana urinib ko‘ring.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rsvp">
      <div className="flourish" aria-hidden="true">
        <span />✦<span />
      </div>
      {closed ? (
        <>
          <h2>Bayram yakunlandi</h2>
          <p>Yangi yil sizga va yaqinlaringizga baxt olib kelsin!</p>
        </>
      ) : saved && !changing ? (
        <div className="confirmation" role="status">
          <MailCheck size={44} strokeWidth={1.4} />
          <h2>Rahmat, {saved.name.split(" ")[0]}!</h2>
          <p>
            {saved.attending
              ? "30-dekabr kuni Dolce Vita’da ko‘rishguncha!"
              : "Sizni sog‘inamiz! Yangi yilingiz muborak bo‘lsin!"}
          </p>
          <div className="status">
            {saved.name} · {saved.attending ? "Kelaman" : "Kela olmayman"}
          </div>
          <button
            className="textlink"
            onClick={() => {
              setChanging(true);
              setError("");
            }}
          >
            <PencilLine size={16} />
            Javobni o‘zgartirish
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <h2>Bayramga kelasizmi?</h2>
          <label htmlFor="ism">Ism va familiyangiz</label>
          <input
            ref={input}
            type="text"
            autoComplete="name"
            id="ism"
            maxLength={80}
            value={name}
            placeholder="Ismingizni yozing"
            required
            disabled={busy}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
          />
          <fieldset disabled={busy} aria-label="Javobingiz">
            {[true, false].map((a) => (
              <label className="choice" key={String(a)}>
                <input
                  type="radio"
                  name="kelaolasizmi"
                  checked={choice === a}
                  onChange={() => {
                    setChoice(a);
                    setError("");
                  }}
                />
                {a ? <Check size={19} /> : <X size={18} />}
                {a ? "Kelaman" : "Kela olmayman"}
              </label>
            ))}
          </fieldset>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="primary" type="submit" disabled={busy}>
            {busy
              ? "Kuting…"
              : changing
                ? "O‘zgarishlarni saqlash"
                : "Javobni yuborish"}
          </button>
          {changing && saved ? (
            <button
              className="cancel"
              type="button"
              onClick={() => {
                setChanging(false);
                setName(saved.name);
                setChoice(saved.attending);
                setError("");
              }}
            >
              Bekor qilish
            </button>
          ) : (
            <small>
              Ismingiz va javobingiz tashkilotchilarning Telegram kanaliga
              yuboriladi.
            </small>
          )}
        </form>
      )}
    </section>
  );
}
export default function Invitation({ celebrate }: { celebrate: () => void }) {
  return (
    <section className="details" aria-label="Bayram tafsilotlari">
      <section className="letter">
        <h1>Aziz hamkasb!</h1>
        <p>
          Sizni Eco Pharma jamoasining Yangi yil bayramiga taklif qilamiz.
          Keling, bir dasturxon atrofida yilning eng quvonchli onlarini
          eslaylik!
        </p>
        <div className="facts">
          <div>
            <CalendarDays />
            <strong>30-dekabr 2026</strong>
          </div>
          <div>
            <Clock3 />
            <strong>10:00–15:00</strong>
          </div>
          <div>
            <MapPin />
            <strong>Dolce Vita</strong> <span>Mo‘ljal — eski Qamishbar</span>
          </div>
        </div>
        <div className="links">
          <a href="/taklifnoma.png" download="Eco-Pharma-Taklifnoma.png">
            <Download size={17} />
            Taklifnomani yuklab olish
          </a>
        </div>
      </section>
      <Rsvp celebrate={celebrate} />
      <TimeLeft />
    </section>
  );
}
