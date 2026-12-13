import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Check, ChevronDown, ChevronLeft, Settings2, ChevronRight, Circle, CircleCheck, Crown, Download, FolderDown, ListPlus, Play, Pause, Share2, Star, X, Maximize, Minimize, RotateCcw, RotateCw, Languages, Gauge, Volume2, Sun, Lock, Unlock, PictureInPicture2, RectangleHorizontal } from "lucide-react";
import { downloads, history, myList } from "@/lib/library";
import { downloadUrl, get, RateLimitError, watchUrl, type Section } from "@/lib/api";
import { savedProgress, saveProgress, stablePlaybackTitle } from "@/lib/playback";
import { Poster } from "@/components/Poster";
import { BottomNav } from "@/components/BottomNav";
import { looksLikeAnime, relatedAnime } from "@/lib/recommendations";

type Dub = { subjectId: string; lanName: string; detailPath: string };
type Detail = {
  metadata: {
    id: string; title: string; description: string; release_date: string; genre: string;
    country: string; imdb_rating?: string; poster: string; duration: number | string; dubs: Dub[];
    top_cast: { name: string; character: string; avatarUrl: string }[];
  };
};
type Episodes = { subject_id: string; total_seasons: number; seasons: { season: number; episode_count: number }[] };

export const Route = createFileRoute("/title/$slug")({
  head: () => ({
    meta: [
      { title: "Watch — Felix Movies" },
      { name: "description", content: "Watch this title in HD on Felix Movies." },
      { property: "og:title", content: "Watch on Felix Movies" },
      { property: "og:description", content: "Watch this title in HD on Felix Movies." },
    ],
  }),
  component: TitlePage,
});

const RES = [0, 1080, 720, 480, 360];
const ASPECT_MODES = ["Fit", "Fill", "Crop"];

function TitlePage() {
  const { slug } = Route.useParams();
  const { data, isLoading, error } = useQuery({ queryKey: ["detail", slug], queryFn: () => get<Detail>(`/detail/${slug}`) });
  const { data: eps, isLoading: episodesLoading } = useQuery({ queryKey: ["eps", slug], queryFn: () => get<Episodes>(`/episodes/${slug}`) });
  const isSeries = (eps?.total_seasons ?? 0) > 0;
  const [se, setSe] = useState(1);
  const [ep, setEp] = useState(1);
  const [res, setRes] = useState(0);
  const [downloadRes, setDownloadRes] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsLocked, setControlsLocked] = useState(false);
  const [playerSettingsOpen, setPlayerSettingsOpen] = useState(false);
  const [moreControlsOpen, setMoreControlsOpen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [videoAspect, setVideoAspect] = useState("Fit");
  const [isSeekingFast, setIsSeekingFast] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [brightness, setBrightness] = useState(1);
  const [volume, setVolume] = useState(1);
  const [activeGesture, setActiveGesture] = useState<null | "brightness" | "volume">(null);
  const [skipFeedback, setSkipFeedback] = useState("");
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const player = useRef<HTMLDivElement>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTap = useRef<{ at: number; side: -1 | 1 } | null>(null);
  const pointerGesture = useRef<{ x: number; y: number; kind: null | "brightness" | "volume"; value: number } | null>(null);
  const [info, setInfo] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const [browseSe, setBrowseSe] = useState(1);
  const [inList, setInList] = useState(false);
  const [pick, setPick] = useState<null | "lang" | "season" | "quality" | "speed">(null);
  const video = useRef<HTMLVideoElement>(null);
  const retryPlayAfterMetadata = useRef(false);
  const router = useRouter();
  const { data: home } = useQuery({ queryKey: ["home"], queryFn: () => get<{ sections: Section[] }>("/home"), staleTime: 5 * 60_000 });
  const { data: animeFeed } = useQuery({ queryKey: ["anime-trending"], queryFn: () => get<Section>("/anime"), staleTime: 5 * 60_000 });
  const attemptVideoPlay = useCallback((target: HTMLVideoElement | null = video.current) => {
    if (!target) return;
    void target.play().then(() => {
      if (video.current === target) setPlaybackError(null);
    }).catch((error: unknown) => {
      if (video.current !== target) return;
      const name = typeof error === "object" && error !== null && "name" in error ? String(error.name) : "";
      if (name === "AbortError") return;
      setPlaybackError(name === "NotAllowedError" ? "The browser blocked playback. Tap Play to retry." : "The browser could not start playback. Tap Play to retry or choose another episode/quality.");
    });
  }, []);

  useEffect(() => { retryPlayAfterMetadata.current = false; setPlaying(false); setMuted(false); setPlaybackError(null); setPicked([]); setInList(myList.has(slug)); setControlsVisible(false); setControlsLocked(false); setPlayerSettingsOpen(false); setMoreControlsOpen(false); setVideoPaused(false); setIsSeekingFast(false); setPlaybackSpeed(1); setVideoAspect("Fit"); setCurrentTime(0); setDuration(0); }, [slug]);
  // Playback starts only after an explicit play action; ignore stale play requests when a source is replaced.
  useEffect(() => {
    if (!playing || !video.current) return;
    attemptVideoPlay();
  }, [playing, slug, attemptVideoPlay]);
  useEffect(() => {
    const onFullscreenChange = () => {
      const active = document.fullscreenElement === player.current;
      setIsFullscreen(active);
      if (!active) {
        try { (screen.orientation as any)?.unlock?.(); } catch { /* Orientation lock is optional. */ }
      }
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);
  useEffect(() => {
    if (!controlsVisible || videoPaused || !playing || isSeekingFast || controlsLocked || playerSettingsOpen) return;
    const timer = setTimeout(() => setControlsVisible(false), 3200);
    return () => clearTimeout(timer);
  }, [controlsVisible, videoPaused, playing, isSeekingFast, controlsLocked, playerSettingsOpen]);
  useEffect(() => () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    if (tapTimer.current) clearTimeout(tapTimer.current);
    if (skipTimer.current) clearTimeout(skipTimer.current);
    if (video.current) video.current.playbackRate = 1;
  }, []);
  useEffect(() => { if (data?.metadata) history.add({ name: data.metadata.title, poster_url: data.metadata.poster, slug }); }, [data, slug]);
  useEffect(() => {
    if (!data?.metadata?.title || !eps) return;
    const raw = sessionStorage.getItem("zenoplayer-selection");
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as { title?: string; season?: number; episode?: number };
      if (saved.title === stablePlaybackTitle(data.metadata.title)) {
        const nextSeason = eps.seasons.find((s) => s.season === saved.season) ?? eps.seasons[0];
        if (nextSeason) {
          setSe(nextSeason.season);
          setBrowseSe(nextSeason.season);
          setEp(Math.min(saved.episode ?? 1, nextSeason.episode_count));
        }
      }
    } catch { /* ignore malformed session state */ }
    sessionStorage.removeItem("zenoplayer-selection");
  }, [data?.metadata?.title, eps]);
  useEffect(() => {
    if (eps?.seasons.length && !eps.seasons.some((s) => s.season === browseSe)) setBrowseSe(eps.seasons[0]!.season);
  }, [eps, browseSe]);

  if (isLoading) return (<div className="min-h-screen"><div className="aspect-video w-full animate-pulse bg-card" /></div>);
  if (!data) return (
    <div className="min-h-screen px-4 pt-10 text-center">
      <p role="alert" className="text-muted-foreground">{error instanceof RateLimitError ? error.message : "Couldn't load this title."}</p>
    </div>
  );
  const m = data.metadata;
  const id = m.id;
  const src = watchUrl(id, slug, isSeries ? se : 0, isSeries ? ep : 0, res);
  const season = eps?.seasons.find((s) => s.season === se);
  const browseSeason = eps?.seasons.find((s) => s.season === browseSe);
  const isAnimeTitle = looksLikeAnime({ name: m.title, slug, genre: m.genre }, m.genre);
  const forYou = isAnimeTitle
    ? relatedAnime(home?.sections ?? [], animeFeed?.movies ?? [], slug, m.title, m.genre)
    : (home?.sections ?? []).filter((x) => x.section !== "Banner").flatMap((x) => x.movies).filter((x) => x.slug !== slug).slice(0, 12);

  const item = { name: m.title, poster_url: m.poster, slug };
  const badge = (m as { badge?: string }).badge;
  const curDub = m.dubs?.find((d) => d.detailPath === slug) ?? (badge ? m.dubs?.find((d) => d.lanName.toLowerCase().startsWith(badge.toLowerCase())) : undefined);
  const curLang = curDub?.lanName ?? (badge ? `${badge} dub` : "Original Audio");
  const playbackTitle = m.title;
  const playbackSeason = isSeries ? se : 0;
  const playbackEpisode = isSeries ? ep : 0;
  const rememberProgress = () => {
    const current = video.current?.currentTime;
    if (Number.isFinite(current) && current !== undefined) saveProgress(playbackTitle, playbackSeason, playbackEpisode, current);
    sessionStorage.setItem("zenoplayer-selection", JSON.stringify({ title: stablePlaybackTitle(playbackTitle), season: se, episode: ep }));
  };
  const PRIO = ["original", "hindi", "tamil", "telugu", "bengali", "malayalam", "kannada", "english"];
  const rank = (n: string) => { const i = PRIO.findIndex((p) => n.toLowerCase().startsWith(p)); return (i < 0 ? 99 : i) + (n.includes("sub") ? 0.5 : 0); };
  const langs = [...(m.dubs ?? [])].sort((x, y) => rank(x.lanName) - rank(y.lanName));
  const openDownloadSheet = () => {
    setDownloadRes(res);
    setSheet(true);
  };
  const startDownload = () => {
    const list = isSeries ? (picked.length ? picked : [browseSe === se ? ep : 1]) : [0];
    const triggerDownload = (episode: number) => {
      const a = document.createElement("a");
      a.href = downloadUrl(id, slug, isSeries ? browseSe : 0, isSeries ? episode : 0, downloadRes);
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
    list.forEach((e, k) => {
      if (k === 0) triggerDownload(e);
      else window.setTimeout(() => triggerDownload(e), k * 800);
    });
    const qualityNote = downloadRes ? `Requested ${downloadRes}p` : "Best available";
    downloads.add({ ...item, note: isSeries ? `S${browseSe} · ${list.length} episode${list.length > 1 ? "s" : ""} · ${qualityNote}` : qualityNote });
    setSheet(false);
  };
  const play = (s?: number, e?: number) => {
    rememberProgress();
    retryPlayAfterMetadata.current = true;
    flushSync(() => {
      setPlaybackError(null);
      setMuted(false);
      setControlsVisible(true);
      setVideoPaused(false);
      if (s) { setSe(s); setBrowseSe(s); }
      if (e) setEp(e);
      setPlaying(true);
    });
    attemptVideoPlay();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const changeQuality = (quality: number) => {
    rememberProgress();
    retryPlayAfterMetadata.current = true;
    flushSync(() => {
      setRes(quality);
      setPick(null);
    });
    attemptVideoPlay();
  };
  const changeSpeed = (speed: number) => {
    setPlaybackSpeed(speed);
    if (video.current) video.current.playbackRate = speed;
    setPick(null);
  };
  const cycleAspect = () => {
    const index = ASPECT_MODES.indexOf(videoAspect);
    setVideoAspect(ASPECT_MODES[(index + 1) % ASPECT_MODES.length]!);
  };
  const togglePictureInPicture = async () => {
    const v = video.current as (HTMLVideoElement & { requestPictureInPicture?: () => Promise<PictureInPictureWindow> }) | null;
    if (!v?.requestPictureInPicture || !document.pictureInPictureEnabled) {
      setPlaybackError("Picture-in-picture is not supported in this browser.");
      return;
    }
    try {
      if (document.pictureInPictureElement === v) await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    } catch { setPlaybackError("Picture-in-picture could not be started. Try again after playback begins."); }
  };
  const share = () => {
    if (navigator.share) navigator.share({ title: m.title, url: location.href }).catch(() => {});
    else navigator.clipboard?.writeText(location.href);
  };
  const togglePlayback = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) { setVideoPaused(false); attemptVideoPlay(v); }
    else { v.pause(); setVideoPaused(true); }
    setControlsVisible(true);
  };
  const seekBy = (seconds: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(v.duration || Infinity, v.currentTime + seconds));
    setCurrentTime(v.currentTime);
    setControlsVisible(true);
  };
  const toggleFullscreen = async () => {
    const target = player.current as (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> }) | null;
    if (!target) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (target.requestFullscreen) await target.requestFullscreen();
      else if (target.webkitRequestFullscreen) await target.webkitRequestFullscreen();
      else {
        const nativeVideo = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
        if (nativeVideo?.webkitEnterFullscreen) { nativeVideo.webkitEnterFullscreen(); return; }
      }
      try { await (screen.orientation as any)?.lock?.("landscape"); } catch { /* Browser/device may not allow orientation lock. */ }
      setControlsVisible(true);
    } catch { /* Fullscreen can be unavailable in embedded browsers. */ }
  };
  const startHoldToSpeed = (event: React.PointerEvent<HTMLDivElement>) => {
    if (controlsLocked) return;
    didLongPress.current = false;
    const rect = player.current?.getBoundingClientRect();
    const x = event.clientX - (rect?.left ?? 0);
    const y = event.clientY - (rect?.top ?? 0);
    pointerGesture.current = { x, y, kind: null, value: x < (rect?.width ?? window.innerWidth) / 2 ? brightness : (video.current?.volume ?? volume) };
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      if (pointerGesture.current?.kind) return;
      didLongPress.current = true;
      if (video.current) video.current.playbackRate = 2;
      setIsSeekingFast(true);
      setControlsVisible(false);
    }, 380);
  };
  const movePlayerGesture = (event: React.PointerEvent<HTMLDivElement>) => {
    const gesture = pointerGesture.current;
    if (!gesture) return;
    const dy = event.clientY - gesture.y;
    const dx = event.clientX - gesture.x;
    if (!gesture.kind && Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) {
      gesture.kind = gesture.x < (player.current?.clientWidth ?? window.innerWidth) / 2 ? "brightness" : "volume";
      if (holdTimer.current) clearTimeout(holdTimer.current);
      didLongPress.current = true;
      if (video.current) video.current.playbackRate = playbackSpeed;
      setIsSeekingFast(false);
      setControlsVisible(false);
      setActiveGesture(gesture.kind);
    }
    if (gesture.kind === "brightness") setBrightness(Math.max(0.15, Math.min(1.8, gesture.value - dy / 260)));
    if (gesture.kind === "volume") {
      const next = Math.max(0, Math.min(1, gesture.value - dy / 220));
      setVolume(next);
      if (video.current) { video.current.volume = next; video.current.muted = next === 0; }
    }
  };
  const endHoldToSpeed = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = null;
    if (video.current) video.current.playbackRate = playbackSpeed;
    setIsSeekingFast(false);
    setActiveGesture(null);
    pointerGesture.current = null;
  };
  const handlePlayerTap = (event: React.MouseEvent<HTMLDivElement>) => {
    if (controlsLocked) return;
    if (didLongPress.current) { didLongPress.current = false; lastTap.current = null; return; }
    const rect = player.current?.getBoundingClientRect();
    const x = event.clientX - (rect?.left ?? 0);
    const side: -1 | 1 = x < (rect?.width ?? window.innerWidth) / 2 ? -1 : 1;
    const now = Date.now();
    const previous = lastTap.current;
    if (previous && now - previous.at < 300 && previous.side === side) {
      if (tapTimer.current) clearTimeout(tapTimer.current);
      tapTimer.current = null;
      lastTap.current = null;
      seekBy(side * 10);
      setControlsVisible(false);
      setSkipFeedback(side < 0 ? "−10s" : "+10s");
      if (skipTimer.current) clearTimeout(skipTimer.current);
      skipTimer.current = setTimeout(() => setSkipFeedback(""), 700);
      return;
    }
    lastTap.current = { at: now, side };
    if (tapTimer.current) clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => {
      setControlsVisible((visible) => !visible);
      lastTap.current = null;
    }, 260);
  };
  const formatTime = (time: number) => {
    if (!Number.isFinite(time) || time < 0) return "0:00";
    const mins = Math.floor(time / 60);
    return `${mins}:${String(Math.floor(time % 60)).padStart(2, "0")}`;
  };

  return (
    <div className="app-page">
      <div className="sticky top-0 z-30 bg-background">
        <div ref={player} className={`video-player-shell${isFullscreen ? " is-fullscreen" : ""}`}>
          {playing ? (
            <>
            <video ref={video} key={src} src={src} muted={muted} playsInline preload="metadata" controlsList="nodownload noremoteplayback"
              onError={(event) => {
                const code = event.currentTarget.error?.code;
                setPlaybackError(
                  code === 3
                    ? "The video stream could not be decoded. Try another quality."
                    : code === 4
                      ? "The stream endpoint did not return playable video. The upstream provider may have rejected or limited this request."
                      : "The video source could not be reached. The upstream provider may be temporarily unavailable or rejecting this request."
                );
              }}
              onContextMenu={(e) => e.preventDefault()} className="video-element" style={{ filter: `brightness(${brightness})`, objectFit: videoAspect === "Crop" ? "cover" : videoAspect === "Fill" ? "fill" : "contain" }}
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                setDuration(Number.isFinite(v.duration) ? v.duration : 0);
                const resume = savedProgress(playbackTitle, playbackSeason, playbackEpisode);
                if (resume > 0 && Number.isFinite(v.duration) && resume < v.duration - 2) v.currentTime = resume;
                v.playbackRate = playbackSpeed;
                if (retryPlayAfterMetadata.current) {
                  retryPlayAfterMetadata.current = false;
                  attemptVideoPlay(v);
                }
              }}
              onPlay={() => setVideoPaused(false)}
              onTimeUpdate={(e) => { setCurrentTime(e.currentTarget.currentTime); saveProgress(playbackTitle, playbackSeason, playbackEpisode, e.currentTarget.currentTime); }}
              onPause={(e) => { setVideoPaused(true); setControlsVisible(true); saveProgress(playbackTitle, playbackSeason, playbackEpisode, e.currentTarget.currentTime); }}
              onEnded={() => {
                saveProgress(playbackTitle, playbackSeason, playbackEpisode, 0);
                if (isSeries && season && ep < season.episode_count) {
                  retryPlayAfterMetadata.current = true;
                  setVideoPaused(false);
                  setEp((current) => current + 1);
                  setPlaying(true);
                }
              }} />
            <div
              className="video-tap-surface"
              role="button"
              tabIndex={0}
              aria-label={controlsLocked ? "Player controls are locked. Use the unlock button." : "Tap to show video controls. Hold to play at double speed."}
              onClick={handlePlayerTap}
              onPointerDown={(event) => { if (!controlsLocked) { event.currentTarget.setPointerCapture(event.pointerId); startHoldToSpeed(event); } }}
              onPointerMove={movePlayerGesture}
              onPointerUp={endHoldToSpeed}
              onPointerCancel={endHoldToSpeed}
              onPointerLeave={endHoldToSpeed}
              onContextMenu={(event) => event.preventDefault()}
              onKeyDown={(event) => { if (!controlsLocked && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setControlsVisible((visible) => !visible); } }}
            />
            <div className={`video-controls${controlsVisible ? " is-visible" : ""}`} aria-hidden={!controlsVisible}>
              <div className="video-controls-top">
                {!controlsLocked && <>
                  <button type="button" onClick={() => { if (isFullscreen) void toggleFullscreen(); else router.history.back(); }} aria-label={isFullscreen ? "Return to inline player" : "Back"} className="video-control-button"><ChevronLeft className="h-6 w-6" /></button>
                  <p className="video-control-title">{m.title}{isSeries ? ` · S${String(se).padStart(2, "0")} E${String(ep).padStart(2, "0")}` : ""}</p>
                  <button type="button" onClick={() => { setPlayerSettingsOpen((open) => !open); setMoreControlsOpen(false); setControlsVisible(true); }} aria-label="Player settings" aria-expanded={playerSettingsOpen} className="video-control-button"><Settings2 className="h-5 w-5" /></button>
                </>}
              </div>
              {!controlsLocked && playerSettingsOpen && <div className="video-settings-menu" role="menu" aria-label="Player settings">
                <button type="button" role="menuitem" onClick={() => { setPlayerSettingsOpen(false); void togglePictureInPicture(); }}><PictureInPicture2 className="h-4 w-4" />Picture in picture</button>
                <button type="button" role="menuitem" onClick={() => setMoreControlsOpen((open) => !open)}><ChevronDown className="h-4 w-4" />{moreControlsOpen ? "Less" : "More"}</button>
                {moreControlsOpen && <>
                  <button type="button" role="menuitem" onClick={() => { setPlayerSettingsOpen(false); setMoreControlsOpen(false); void toggleFullscreen(); }}>{isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}{isFullscreen ? "Exit fullscreen" : "Fullscreen"}</button>
                  <button type="button" role="menuitem" onClick={() => { rememberProgress(); setPick("lang"); setPlayerSettingsOpen(false); }}><Languages className="h-4 w-4" />Language</button>
                  <button type="button" role="menuitem" onClick={() => { setPick("speed"); setPlayerSettingsOpen(false); }}><Gauge className="h-4 w-4" />Speed · {playbackSpeed}×</button>
                  <button type="button" role="menuitem" onClick={() => { setPick("quality"); setPlayerSettingsOpen(false); }}><Settings2 className="h-4 w-4" />Quality · {res ? `${res}P` : "Best"}</button>
                </>}
              </div>}
              <button type="button" onClick={() => { setControlsLocked((locked) => !locked); setControlsVisible(true); setPlayerSettingsOpen(false); setMoreControlsOpen(false); }} aria-label={controlsLocked ? "Unlock player controls" : "Lock player controls"} className="video-lock-side">{controlsLocked ? <Unlock className="h-6 w-6" /> : <Lock className="h-6 w-6" />}<span>{controlsLocked ? "Tap to Unlock" : "Tap to Lock"}</span></button>
              {!controlsLocked && <>
              <div className="video-center-controls">
                <button type="button" onClick={() => seekBy(-10)} aria-label="Rewind 10 seconds" className="video-seek-button"><RotateCcw className="h-7 w-7" /><span>10</span></button>
                <button type="button" onClick={togglePlayback} aria-label={videoPaused ? "Play" : "Pause"} className="video-play-button">{videoPaused ? <Play className="h-8 w-8 fill-current" /> : <Pause className="h-8 w-8 fill-current" />}</button>
                <button type="button" onClick={() => seekBy(10)} aria-label="Forward 10 seconds" className="video-seek-button"><RotateCw className="h-7 w-7" /><span>10</span></button>
              </div>
              <div className="video-controls-bottom">
                <div className="video-progress-row"><span>{formatTime(currentTime)}</span><input aria-label="Seek video" type="range" min={0} max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} onChange={(event) => { const next = Number(event.target.value); if (video.current) video.current.currentTime = next; setCurrentTime(next); }} /><span>{formatTime(duration)}</span></div>
                <div className="video-actions-row">
                  <div className="video-playback-actions">
                    <button type="button" onClick={togglePlayback} aria-label={videoPaused ? "Play" : "Pause"} className="video-control-button">{videoPaused ? <Play className="h-5 w-5 fill-current" /> : <Pause className="h-5 w-5 fill-current" />}</button>
                    <button type="button" onClick={() => seekBy(10)} aria-label="Skip forward 10 seconds" className="video-control-button"><RotateCw className="h-5 w-5" /></button>
                  </div>
                  <div className="video-utility-actions">
                    <button type="button" onClick={cycleAspect} className="video-utility-button" aria-label={`Cycle fit mode. Current mode: ${videoAspect}`} title={`Fit: ${videoAspect}`}><RectangleHorizontal className="h-4 w-4" />Fit</button>
                    <button type="button" onClick={() => { rememberProgress(); setPick("lang"); }} className="video-utility-button" aria-label={`Language: ${curLang}`}><Languages className="h-4 w-4" /><span>Language</span></button>
                    <button type="button" onClick={() => setPick("speed")} className="video-utility-button" aria-label={`Playback speed ${playbackSpeed} times`}><Gauge className="h-4 w-4" />{playbackSpeed}×</button>
                    <button type="button" onClick={() => { rememberProgress(); setPick("quality"); }} className="video-utility-button" aria-label={`Quality: ${res ? `${res}p` : "Best"}`}>{res ? `${res}P` : "Best"}</button>
                  </div>
                </div>
              </div>
              </>}
            </div>
            {isSeekingFast && <div className="video-speed-indicator"><Gauge className="h-4 w-4" /> 2×</div>}
            {skipFeedback && <div className="video-skip-indicator">{skipFeedback}</div>}
            {activeGesture && <div className={`video-gesture-indicator ${activeGesture === "brightness" ? "is-left" : "is-right"}`}>{activeGesture === "brightness" ? <Sun className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}<span>{activeGesture === "brightness" ? `${Math.round(brightness * 100)}%` : `${Math.round(volume * 100)}%`}</span><div className="video-gesture-meter"><span style={{ height: `${Math.max(8, activeGesture === "brightness" ? brightness / 1.8 * 100 : volume * 100)}%` }} /></div></div>}
            </>
          ) : (
            <button onClick={() => play()} className="group absolute inset-0" aria-label="Play">
              <img src={m.poster} alt={m.title} className="h-full w-full object-cover opacity-60" />
              <span className="play-fab absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2"><Play className="h-7 w-7 fill-current" /></span>
            </button>
          )}
          {playbackError && (
            <div role="alert" className="absolute inset-x-3 bottom-3 rounded-lg bg-background/95 p-3 text-sm text-muted-foreground">
              {playbackError}
            </div>
          )}
          {!playing && <button onClick={() => router.history.back()} aria-label="Back" className="absolute left-2 top-2 rounded-full p-1.5 text-foreground">
            <ChevronLeft className="h-7 w-7" />
          </button>}
        </div>

      </div>

      <main className="app-content pt-4">
        <div className="flex items-baseline gap-3">
          <h1 className="min-w-0 flex-1 text-xl font-extrabold leading-tight">{m.title}</h1>
          <button onClick={() => setInfo((v) => !v)} className="flex shrink-0 items-center text-sm text-muted-foreground">Info <ChevronRight className="h-4 w-4" /></button>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {m.imdb_rating && <span className="flex items-center gap-1 text-star"><Star className="h-4 w-4 fill-current" />{m.imdb_rating}</span>}
          <span>{m.release_date?.slice(0, 4)}</span><span>|</span>
          <span>{m.country}</span><span>|</span>
          <span>{m.genre?.split(",")[0]}</span>
          {isSeries && <><span>|</span><span>{eps?.total_seasons} seasons</span></>}
        </div>


        <div className="mt-4 grid grid-cols-4 gap-2 [&>*]:!flex-col [&>*]:!gap-1 [&>*]:!px-1 [&>*]:!py-2.5 [&>*]:!text-xs [&>*]:text-center">
          <button onClick={() => { myList.toggle(item); setInList(myList.has(slug)); }} className="btn-ghost">
            {inList ? <Check className="h-4 w-4 text-primary" /> : <ListPlus className="h-4 w-4" />}{inList ? "In my list" : "Add to list"}
          </button>
          <button onClick={share} className="btn-ghost"><Share2 className="h-4 w-4" />Share</button>
          <button onClick={openDownloadSheet} className="btn-ghost"><Download className="h-4 w-4" />Download</button>
          <Link to="/downloads" className="btn-ghost"><FolderDown className="h-4 w-4" />Downloads</Link>
        </div>

        <div className="mt-6 flex items-baseline gap-2">
          <h2 className="text-lg font-extrabold">Resources</h2>
          <span className="text-sm text-muted-foreground">Choose language & episode</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => setPick("lang")} className="chip gap-2">{curLang}<ChevronDown className="h-4 w-4" /></button>
          {isSeries && eps && (
            <button onClick={() => setPick("season")} className="chip gap-2">Season {String(browseSe).padStart(2, "0")}<ChevronDown className="h-4 w-4" /></button>
          )}
        </div>
        {isSeries && (
          <div className="mt-3 grid grid-cols-6 gap-2 [&>*]:!w-auto [&>*]:!min-w-0">
            {Array.from({ length: browseSeason?.episode_count ?? 0 }, (_, k) => k + 1).map((e) => (
              <button key={e} onClick={() => play(browseSe, e)} className={browseSe === se && e === ep ? "ep ep-on" : "ep"}>{String(e).padStart(2, "0")}</button>
            ))}
          </div>
        )}

        <div className="mt-6 flex gap-6 border-b">
          <span className="border-b-4 border-foreground pb-2 text-lg font-extrabold">For you</span>
          <button onClick={() => setInfo(true)} className="pb-2 text-lg text-muted-foreground">Cast</button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {forYou.map((x) => <Poster key={x.slug} item={x} />)}
        </div>
      </main>

      {pick && (
        <div className="sheet fixed inset-x-0 bottom-0 top-[56vw] z-50 overflow-y-auto">
          <div className="flex items-center justify-between border-b px-4 py-4">
            <h2 className="text-xl font-extrabold">
              {pick === "lang" ? "Select language" : pick === "season" ? `${eps?.seasons.length ?? 0} seasons` : pick === "quality" ? "Select quality" : "Playback speed"}
            </h2>
            <button onClick={() => setPick(null)} aria-label="Close"><X className="h-6 w-6" /></button>
          </div>
          <div className="space-y-3 p-4">
            {pick === "lang" && (langs.length ? langs : [{ subjectId: "o", lanName: curLang, detailPath: slug }]).map((d) => (
              <Link key={d.subjectId} to="/title/$slug" params={{ slug: d.detailPath }} onClick={() => { rememberProgress(); setPick(null); }}
                className={`block rounded-lg py-3.5 text-center ${d.subjectId === curDub?.subjectId || d.detailPath === slug ? "chip-on" : "bg-secondary text-muted-foreground"}`}>{d.lanName}</Link>
            ))}
            {pick === "season" && eps?.seasons.map((x) => (
              <button key={x.season} onClick={() => { setBrowseSe(x.season); setPick(null); }}
                className={`block w-full rounded-lg py-3.5 text-center ${x.season === browseSe ? "chip-on" : "bg-secondary text-muted-foreground"}`}>Season {String(x.season).padStart(2, "0")}</button>
            ))}
            {pick === "quality" && RES.map((r) => (
              <button key={r} onClick={() => changeQuality(r)}
                className={`block w-full rounded-lg py-3.5 text-center ${r === res ? "chip-on" : "bg-secondary text-muted-foreground"}`}>{r ? `${r}P` : "Best"}</button>
            ))}
            {pick === "speed" && [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((speed) => (
              <button key={speed} onClick={() => changeSpeed(speed)} className={`block w-full rounded-lg py-3.5 text-center ${speed === playbackSpeed ? "chip-on" : "bg-secondary text-muted-foreground"}`}>{speed}×{speed === 1 ? " · Normal" : ""}</button>
            ))}
          </div>
        </div>
      )}

      {sheet && (
        <div className="sheet fixed inset-x-0 bottom-0 top-[56vw] z-50 flex flex-col">
          <div className="flex items-center justify-between px-4 py-4">
            <h2 className="text-xl font-extrabold">Download</h2>
            <button onClick={() => setSheet(false)} aria-label="Close"><X className="h-6 w-6" /></button>
          </div>
          <div className="mx-4 rounded-lg bg-card p-4">
            <p className="font-extrabold">Resources <span className="text-sm font-normal text-muted-foreground">Choose quality</span></p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[0, ...RES.filter(Boolean).reverse()].map((r) => (
                <button key={r} onClick={() => setDownloadRes(r)} className={r === downloadRes ? "ep ep-on gap-1" : "ep gap-1"}>
                  <span className="flex items-center gap-1">{(r === 0 || r >= 720) && <Crown className="h-3.5 w-3.5 text-premium" />}{r ? `${r}P` : "Best"}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Exact quality is used when available; otherwise the closest available source is selected. The file name shows the actual quality.</p>
          </div>
          <div className="mt-2 flex-1 overflow-y-auto px-4">
            {isSeries ? (
              Array.from({ length: browseSeason?.episode_count ?? 0 }, (_, k) => k + 1).map((e) => {
                const on = picked.includes(e);
                return (
                  <button key={e} onClick={() => setPicked((p) => (on ? p.filter((x) => x !== e) : [...p, e]))} className="flex w-full items-center gap-4 py-3.5 text-left">
                    {on ? <CircleCheck className="h-6 w-6 text-primary" /> : <Circle className="h-6 w-6 text-muted-foreground" />}
                    <span className="text-base">E{String(e).padStart(2, "0")}</span>
                  </button>
                );
              })
            ) : (
              <p className="py-6 text-sm text-muted-foreground">Movie · {downloadRes ? `Requested ${downloadRes}p` : "Best available"}</p>
            )}
          </div>
          <div className="flex items-center gap-3 border-t px-4 py-3">
            {isSeries && (
              <button
                onClick={() => setPicked((p) => (p.length === (browseSeason?.episode_count ?? 0) ? [] : Array.from({ length: browseSeason?.episode_count ?? 0 }, (_, k) => k + 1)))}
                className="flex items-center gap-2"
              >
                {picked.length && picked.length === browseSeason?.episode_count ? <CircleCheck className="h-6 w-6 text-primary" /> : <Circle className="h-6 w-6 text-muted-foreground" />}
                Select All
              </button>
            )}
            <button onClick={startDownload} className="btn-primary ml-auto flex-1 justify-center rounded-lg py-3">
              <Download className="h-5 w-5" /> Download{picked.length > 1 ? ` (${picked.length})` : ""}
            </button>
          </div>
        </div>
      )}

      {info && (
        <div className="sheet fixed inset-x-0 bottom-0 top-[56vw] z-50 overflow-y-auto">
          <div className="flex items-center justify-between border-b px-4 py-4">
            <h2 className="text-xl font-extrabold">More details</h2>
            <button onClick={() => setInfo(false)} aria-label="Close"><X className="h-6 w-6" /></button>
          </div>
          <div className="px-4 pb-10">
            <div className="mt-4 flex gap-3">
              <img src={m.poster} alt="" className="h-24 w-16 rounded object-cover" />
              <div>
                <p className="text-lg font-extrabold">{m.title}</p>
                <p className="mt-1 flex flex-wrap gap-2 text-sm text-muted-foreground">
                  {m.imdb_rating && <span className="flex items-center gap-1 text-star"><Star className="h-4 w-4 fill-current" />{m.imdb_rating}</span>}
                  <span>{m.release_date?.slice(0, 4)}</span><span>{m.country}</span><span>{m.genre}</span>
                </p>
              </div>
            </div>
            <h3 className="mt-6 text-lg font-extrabold">Info</h3>
            <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>
            {m.top_cast?.length > 0 && (
              <>
                <h3 className="mt-6 text-lg font-extrabold">Starring ({m.top_cast.length})</h3>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {m.top_cast.map((c, k) => (
                    <div key={k}>
                      <div className="aspect-[3/4] overflow-hidden rounded bg-card">
                        {c.avatarUrl && <img src={c.avatarUrl} alt={c.name} className="h-full w-full object-cover" loading="lazy" />}
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs">{c.name}</p>
                      <p className="line-clamp-2 text-xs text-muted-foreground">{c.character}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <button onClick={openDownloadSheet} className="title-download-cta btn-primary">
        <Download className="h-5 w-5" /> Download
      </button>
      <BottomNav />
    </div>
  );
}
