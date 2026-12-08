import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { t } from "@/lib/i18n/core";
import { useLocale } from "@/lib/i18n/react";
import { HOME_ANIMATION, HOME_ANIMATION_SMALL } from "@/lib/home-animation";
import "./home-animation.css";

/** The supplied GIF, encoded as silent streaming video; the poster never waits for it. */
export function HomeAnimation({ active = true }: { active?: boolean }) {
  useLocale();
  const video = useRef<HTMLVideoElement>(null);
  const [source, setSource] = useState<string>();
  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    // Choose once: a resize must not restart the film or download both sizes.
    setSource(window.matchMedia(HOME_ANIMATION_SMALL).matches ? HOME_ANIMATION.smallVideo : HOME_ANIMATION.largeVideo);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReduced(motion.matches);
      if (motion.matches) { setReady(false); setPlaying(false); }
    };
    const syncVisibility = () => setVisible(document.visibilityState !== "hidden");
    syncMotion(); syncVisibility();
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (active && visible && !reduced && !paused && !failed) {
      void element.play().catch(error => { if (error?.name !== "AbortError") setPaused(true); });
    } else element.pause();
  }, [active, visible, reduced, paused, source, failed]);

  const description = t("Animation montrant la détection de proximité puis la détection du niveau d’un liquide.");
  return <div className="home-animation" role="group" aria-label={description}>
    <picture>
      <source media={HOME_ANIMATION_SMALL} srcSet={HOME_ANIMATION.smallPoster} />
      <img src={HOME_ANIMATION.largePoster} width={1280} height={960} alt={description} loading="eager" fetchPriority="high" />
    </picture>
    {source && !reduced && !failed ? <video ref={video} className="home-animation-video" data-ready={ready}
      src={source} width={1280} height={960} muted loop playsInline preload="auto" aria-hidden="true"
      onLoadedData={() => setReady(true)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onError={() => { setFailed(true); setPlaying(false); }} /> : null}
    {source && !reduced && !failed ? <button type="button" className="home-animation-toggle t-caption" lang="en" translate="no"
      onClick={() => {
        if (playing) setPaused(true);
        else {
          setPaused(false);
          // Keep the explicit user gesture for browsers that reject automatic playback.
          void video.current?.play().catch(() => setPaused(true));
        }
      }}>
      {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      {/* These short controls intentionally stay in English in every locale. */}
      {t(playing ? "Pause" : "Play", "en")}
    </button> : null}
  </div>;
}
