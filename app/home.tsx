"use client";
import { useRef, useEffect, useState } from "react";
import { MailOpen, Music2, Volume2, RotateCcw } from "lucide-react";
import Invitation from "./invitation";
import Festive from "./festive";
export default function Home() {
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState(false);
  const [open, setOpen] = useState(false);
  const [transition, setTransition] = useState(false);
  const optedOut = useRef(false);
  const music = useRef<HTMLAudioElement>(null);
  const scene = useRef<{ gift: () => void; celebrate: () => void } | null>(
    null,
  );
  const timeouts = useRef<number[]>([]);
  useEffect(() => () => timeouts.current.forEach(window.clearTimeout), []);
  useEffect(() => {
    const audio = music.current!;
    audio.volume = 0.5;
    const resume = (event?: Event) => {
      if (
        event?.target instanceof Element &&
        event.target.closest("[data-music]")
      )
        return;
      if (document.hidden || optedOut.current || !audio.paused) return;
      audio
        .play()
        .then(() => setMusicError(false))
        .catch(() => {});
    };
    resume();
    const events = [
      "pointerdown",
      "touchend",
      "keydown",
      "click",
      "visibilitychange",
    ] as const;
    for (const event of events) document.addEventListener(event, resume, true);
    window.addEventListener("pageshow", resume);
    return () => {
      for (const event of events)
        document.removeEventListener(event, resume, true);
      window.removeEventListener("pageshow", resume);
    };
  }, []);
  function toggle() {
    const audio = music.current!;
    setMusicError(false);
    optedOut.current = !audio.paused;
    if (optedOut.current) audio.pause();
    else audio.play().catch(() => setMusicError(true));
  }
  function show() {
    if (transition) return;

    const go = () => {
      setOpen(true);
      window.scrollTo(0, 0);
    };
    if (
      !scene.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      go();
      return;
    }
    setTransition(true);
    scene.current.gift();
    timeouts.current = [
      window.setTimeout(go, 1250),
      window.setTimeout(() => setTransition(false), 2350),
    ];
  }
  return (
    <main className={open ? "open" : "cover"}>
      <svg
        style={{ position: "absolute", width: 0, height: 0 }}
        aria-hidden="true"
      >
        <defs>
          <filter id="greens" colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 2 0 0 -.4"
            />
          </filter>
        </defs>
      </svg>
      <audio
        src="/bayram.mp3"
        ref={music}
        autoPlay
        loop
        playsInline
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <header>
        <div
          className="brand"
          role="img"
          aria-label="Eco Pharma dorixonalar tarmog‘i"
        />
        <div className="topControls">
          {open && (
            <button
              className="music back"
              aria-label="Bosh sahifa"
              onClick={() => {
                setOpen(false);
                window.scrollTo(0, 0);
              }}
            >
              <RotateCcw size={17} />
              <span>Bosh sahifa</span>
            </button>
          )}
          <button
            data-music
            className="music"
            aria-pressed={playing}
            aria-label={playing ? "Musiqani o‘chirish" : "Musiqani yoqish"}
            onClick={toggle}
          >
            {playing ? <Volume2 size={18} /> : <Music2 size={18} />}{" "}
            {musicError ? "Qayta yoqish" : "Musiqa"}
          </button>
        </div>
      </header>
      {!open ? (
        <section className="hero">
          <div className="art" aria-hidden="true" />
          <div className="intro">
            <h1>Yangi yil</h1>
            <div className="sub">Taklifnomasi</div>
            <p>
              Yil bo‘yi boshqalarga g‘amxo‘rlik qildik.
              <br />
              Endi birga bayram qilaylik!
            </p>
            <button className="primary" disabled={transition} onClick={show}>
              <MailOpen size={20} />
              Taklifnomani ochish
            </button>
            <div className="meta">
              30-dekabr 2026 <i>✦</i> Dolce Vita
            </div>
          </div>
        </section>
      ) : (
        <Invitation celebrate={() => scene.current?.celebrate()} />
      )}
      <div className="snow" aria-hidden="true">
        {Array.from({ length: 58 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47.38) % 100) + "%",
              width: 1 + (i % 4),
              height: 1 + (i % 4),
              animationDelay: -i * 2.163 + "s",
              animationDuration: 10 + (i % 15) + "s",
              filter: i % 6 === 0 ? "blur(1px)" : "none",
            }}
          />
        ))}
      </div>
      {transition && <div className="curtain" />}
      <Festive api={scene} opened={open} />
    </main>
  );
}
