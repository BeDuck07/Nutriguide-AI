import { useEffect, useRef, useState } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";

const MUSIC_SRC =
  "/assets/aistudio/TU___HA_O_DU_O__I_MA_I_TRU_O__NG__A_I_HO_C_GIA__I_NH_8ddcae78.mp3";

export function BackgroundMusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userDisabledRef = useRef(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 0.45;
    audio.loop = true;

    const tryPlay = () => {
      if (userDisabledRef.current) return;
      if (!audio.paused) {
        setIsPlaying(true);
        return;
      }
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Browser blocked unmuted autoplay before user interaction; will start on first gesture
        });
    };

    tryPlay();

    const handleFirstInteraction = () => {
      if (!userDisabledRef.current) {
        tryPlay();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && !userDisabledRef.current) {
        tryPlay();
      }
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { passive: true });
    window.addEventListener("keydown", handleFirstInteraction, { passive: true });
    window.addEventListener("touchstart", handleFirstInteraction, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      userDisabledRef.current = true;
      setMusicEnabled(false);
      audio.pause();
      setIsPlaying(false);
    } else {
      userDisabledRef.current = false;
      setMusicEnabled(true);
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <audio
        ref={audioRef}
        src={MUSIC_SRC}
        autoPlay
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => {
          if (userDisabledRef.current) {
            setIsPlaying(false);
          }
        }}
        onEnded={(e) => {
          if (!userDisabledRef.current) {
            e.currentTarget.currentTime = 0;
            void e.currentTarget.play().catch(() => {});
          }
        }}
      />

      <button
        type="button"
        onClick={toggleMusic}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? "Tắt nhạc nền" : "Bật nhạc nền"}
        className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          isPlaying
            ? "bg-emerald-700 border-emerald-800 text-white hover:bg-emerald-800"
            : "bg-white/95 backdrop-blur-xs border-slate-200 text-slate-800 hover:bg-slate-50"
        }`}
      >
        {isPlaying ? (
          <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <Music className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
        )}
        <span>
          {isPlaying
            ? "Đang phát nhạc · Tắt"
            : musicEnabled
              ? "Nhạc đang bật · Nhấn để phát"
              : "Bật nhạc nền"}
        </span>
        {isPlaying && <VolumeX className="w-3.5 h-3.5 opacity-80 shrink-0" aria-hidden="true" />}
      </button>
    </div>
  );
}
