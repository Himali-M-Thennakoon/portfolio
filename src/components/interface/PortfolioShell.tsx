"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Download, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { usePortfolioContent } from "@/store/portfolio.store";
import { courtZones } from "@/data/court-zones";
import { playCourtSound } from "@/components/three/court-sound";
import { useExperienceStore, type PortfolioMode } from "@/store/experience.store";
import { useSettingsStore } from "@/store/settings.store";
import ProfessionalView from "@/components/interface/ProfessionalView";
import InfoPanel from "@/components/interface/InfoPanel";
import PortfolioEditor from "@/components/interface/PortfolioEditor";
import RallyHud from "@/components/interface/RallyHud";
import { createRally, createTour, type RallyLeg, type RallyTouch } from "@/data/volleyball-rally";
import { awardPoint, matchTarget, type HitCue, type RallyResult } from "@/data/volleyball-game";
import type { CourtZoneId } from "@/types/portfolio";

const ArenaScene = dynamic(() => import("@/components/three/ArenaScene"), { ssr: false });

class CourtBoundary extends Component<{ onUnavailable: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("Unable to render the 3D court", error);
    this.props.onUnavailable();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function PortfolioShell() {
  const { profile } = usePortfolioContent((state) => state.content);
  const mode = useExperienceStore((state) => state.mode);
  const setMode = useExperienceStore((state) => state.setMode);
  const activeZone = useExperienceStore((state) => state.activeZone);
  const exploredZones = useExperienceStore((state) => state.exploredZones);
  const introComplete = useExperienceStore((state) => state.introComplete);
  const completeIntro = useExperienceStore((state) => state.completeIntro);
  const selectZone = useExperienceStore((state) => state.selectZone);
  const closePanel = useExperienceStore((state) => state.closePanel);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const toggleReducedMotion = useSettingsStore((state) => state.toggleReducedMotion);
  const lowEffects = useSettingsStore((state) => state.lowEffects);
  const toggleLowEffects = useSettingsStore((state) => state.toggleLowEffects);
  const soundEnabled = useSettingsStore((state) => state.soundEnabled);
  const toggleSound = useSettingsStore((state) => state.toggleSound);
  const [automatic, setAutomatic] = useState(false);
  const [tourPaused, setTourPaused] = useState(false);
  const [aim, setAim] = useState<CourtZoneId>("profile");
  const [rally, setRally] = useState<RallyLeg[]>([]);
  const [touches, setTouches] = useState<RallyTouch[]>([]);
  const [rallyComplete, setRallyComplete] = useState(false);
  const inPlay = rally.length > 0 && !rallyComplete;
  const [score, setScore] = useState({ player: 0, opponent: 0 });
  const [hitCue, setHitCue] = useState<HitCue>(null);
  const hitInputRef = useRef(0);
  const matchOver = score.player >= matchTarget || score.opponent >= matchTarget;
  const [projectSelection, setProjectSelection] = useState<{ name: string } | null>(null);
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const [serveMessage, setServeMessage] = useState("");
  const [courtUnavailable, setCourtUnavailable] = useState(false);

  useEffect(() => {
    void useSettingsStore.persist.rehydrate();
    void usePortfolioContent.persist.rehydrate();
    try {
      if (window.localStorage.getItem("quality-court-mode") === "professional") {
        useExperienceStore.getState().setMode("professional");
      }
    } catch {
      // The portfolio also works with storage disabled.
    }
  }, []);

  useEffect(() => {
    if (automatic || !inPlay || !hitCue || hitCue.phase === "hit" || activeZone || editing || mode !== "immersive") return;
    const pressSpace = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, select, textarea, button:not(:disabled), a, [contenteditable]")) return;
      event.preventDefault();
      hitInputRef.current += 1;
    };
    window.addEventListener("keydown", pressSpace);
    return () => window.removeEventListener("keydown", pressSpace);
  }, [activeZone, automatic, editing, hitCue, inPlay, mode]);

  const resetRally = (message = "") => {
    setRally([]);
    setTouches([]);
    setRallyComplete(false);
    setHitCue(null);
    setServeMessage(message);
  };

  const startTour = () => {
    resetRally();
    closePanel();
    setAutomatic(true);
    setTourPaused(false);
    setRally(createTour());
    completeIntro();
  };

  const startManual = () => {
    resetRally();
    closePanel();
    setAutomatic(false);
    completeIntro();
  };

  const changeMode = (nextMode: PortfolioMode) => {
    setCourtUnavailable(false);
    resetRally();
    setAutomatic(false);
    closePanel();
    setMode(nextMode);
    try {
      window.localStorage.setItem("quality-court-mode", nextMode);
    } catch {
      // The current mode remains selected for this visit.
    }
  };

  const openProject = (name: string) => {
    setProjectSelection({ name });
    selectZone("projects");
  };

  const openZone = (zone: CourtZoneId) => {
    setProjectSelection(null);
    if (zone === "practice" && !automatic) {
      setAim(zone);
      closePanel();
      setServeMessage("Practice player selected. Press Serve to take a shot.");
      return;
    }
    selectZone(zone);
  };

  const aimAt = (zone: CourtZoneId) => {
    if (automatic || inPlay) return;
    setAim(zone);
    if (soundEnabled) playCourtSound("select");
  };

  const startServe = () => {
    if (matchOver) setScore({ player: 0, opponent: 0 });
    setHitCue(null);
    setTouches([]);
    setRallyComplete(false);
    setServeMessage("Serve in play.");
    setRally(createRally(aim));
    if (soundEnabled) playCourtSound("serve");
  };

  const recordTouch = (touch: RallyTouch) => {
    setTouches((previous) => automatic ? [touch] : [...previous, touch]);
    if (soundEnabled) playCourtSound(touch.action === "Spike" ? "serve" : "receive");
  };

  const finishRally = (result: RallyResult) => {
    if (automatic) {
      setRally((previous) => createTour(previous.at(-1)));
      return;
    }
    setRallyComplete(true);
    setHitCue(null);
    const winner = result === "winner" ? "player" : "opponent";
    setScore((current) => awardPoint(current, winner));
    setServeMessage(result === "winner" ? "Point won. Your spike landed in." : result === "early" ? "Too early. Point to the opponent." : result === "net" ? "The ball hit the net. Point to the opponent." : "Missed the ball. Point to the opponent.");
    if (soundEnabled && winner === "player") playCourtSound("applause");
  };

  const onUnavailable = useCallback(() => {
    setCourtUnavailable(true);
    setAutomatic(false);
    setRally([]);
    setTouches([]);
    setRallyComplete(false);
    setHitCue(null);
    useExperienceStore.getState().closePanel();
    setMode("professional");
  }, [setMode]);

  if (mode === "professional") {
    return (
      <>
        <ProfessionalView
          onSwitchMode={() => changeMode("immersive")}
          courtUnavailable={courtUnavailable}
          onEdit={() => setEditing(true)}
        />
        {editing && <PortfolioEditor onClose={() => setEditing(false)} />}
      </>
    );
  }

  return (
    <main className="immersive-shell">
      <CourtBoundary onUnavailable={onUnavailable}>
        <ArenaScene aim={automatic ? touches[0]?.player.id ?? "profile" : aim} onAim={aimAt} rally={rally} automatic={automatic} focusPlayer={automatic ? touches[0]?.player.id ?? null : null} rallyComplete={rallyComplete && touches.length === 3} paused={!!activeZone || editing || (automatic && tourPaused)} hitInputRef={hitInputRef} onCue={setHitCue} onTouch={recordTouch} onFinish={finishRally} onReady={setReady} onUnavailable={onUnavailable} />
      </CourtBoundary>
      {!introComplete && (
        <section className="intro-overlay" aria-label="Introduction">
          <div className="intro-card">
            <p className="eyebrow">THE QUALITY COURT</p>
            <h1>{profile.name}</h1>
            <h2>{profile.title}</h2>
            <p>{profile.tagline}</p>
            <p className="intro-summary">{profile.summary}</p>
            <div className="intro-actions">
              <button className="primary-button" onClick={startTour}>Watch automatic tour</button>
              <button className="secondary-button" onClick={startManual}>Play volleyball</button>
              <button className="secondary-button" onClick={() => openZone("projects")}>View Work</button>
              <button className="secondary-button" onClick={() => openZone("contact")}>Contact</button>
              <button className="secondary-button" onClick={() => changeMode("professional")}>Professional View</button>
              <button className="secondary-button" onClick={() => setEditing(true)}>Edit portfolio</button>
              {profile.cvPath && <a className="secondary-button" href={profile.cvPath} download><Download size={16} /> Download CV</a>}
            </div>
          </div>
        </section>
      )}
      {introComplete && (
        <>
          <header className="top-hud">
            <div><strong>{profile.name}</strong><span>{profile.title}</span></div>
            <nav aria-label="Display settings">
              <button className="hud-button" onClick={() => setEditing(true)}>Edit</button>
              <button className="hud-button" onClick={() => changeMode("professional")}>Professional View</button>
              <button className="hud-button" aria-pressed={reducedMotion} onClick={toggleReducedMotion}>Reduce motion</button>
              <button className="icon-button" aria-label="Sound effects" aria-pressed={soundEnabled} onClick={() => {
                if (!soundEnabled) playCourtSound("select");
                toggleSound();
              }}>{soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
              <button className="hud-button" aria-pressed={lowEffects} onClick={toggleLowEffects}>Low effects</button>
              {profile.cvPath && <a className="icon-button" aria-label="Download CV" href={profile.cvPath} download><Download size={18} /></a>}
            </nav>
          </header>
          {!automatic && <section className="match-score" aria-label="Volleyball score">
            <span>You <strong>{score.player}</strong></span>
            <span>Opponent <strong>{score.opponent}</strong></span>
            <small>First to {matchTarget}</small>
          </section>}
          <nav className="zone-nav" aria-label="Open a court zone">
            {courtZones.map((zone) => (
              <button key={zone.id} className={exploredZones.includes(zone.id) ? "zone-button visited" : "zone-button"} onClick={() => openZone(zone.id)}>
                {zone.shortLabel}
              </button>
            ))}
          </nav>
          {!automatic && <div className="explore-court" role="group" aria-label="Explore through a serve">
            <span>Serve to explore</span>
            {courtZones.filter((zone) => ["projects", "career", "training"].includes(zone.id)).map((zone) => (
              <button type="button" key={zone.id} disabled={inPlay} aria-pressed={aim === zone.id} onClick={() => {
                aimAt(zone.id);
                setServeMessage(`${zone.shortLabel} selected. Press Serve, then time your receive.`);
              }}>{zone.id === "career" ? "Experience" : zone.shortLabel}</button>
            ))}
          </div>}
          <div className="bottom-hud">
            {automatic ? (
              <>
                <button className="hud-button" onClick={() => setTourPaused((paused) => !paused)}>{tourPaused ? "Resume tour" : "Pause tour"}</button>
                <button className="hud-button" onClick={startManual}>Play volleyball</button>
              </>
            ) : <>
            <label className="serve-aim">
              Aim at
              <select value={aim} onChange={(event) => aimAt(event.target.value as CourtZoneId)} disabled={inPlay}>
                {courtZones.map((zone) => <option value={zone.id} key={zone.id}>{zone.id === "profile" ? profile.name.split(" ")[0] || "Profile" : zone.shortLabel}</option>)}
              </select>
            </label>
            <button
              className={hitCue?.phase === "ready" ? "serve-button hit-ready" : "serve-button"}
              disabled={!ready || (inPlay && (!hitCue || hitCue.phase === "hit"))}
              onClick={inPlay ? () => { hitInputRef.current += 1; } : startServe}
            >
              {inPlay ? hitCue?.action ?? "In play" : matchOver ? "New match" : "Serve"}
            </button>
            <button className="reset-button" aria-label="Reset ball" onClick={() => resetRally("Ball reset.")}><RotateCcw size={16} /> Reset</button>
            <button className="hud-button" onClick={startTour}>Automatic tour</button>
            </>}
          </div>
          <nav className="minimap" aria-label="Court map">
            <div className="minimap-court">
              {courtZones.map((zone) => (
                <button key={zone.id} className={exploredZones.includes(zone.id) ? "mini-zone explored" : "mini-zone"} onClick={() => openZone(zone.id)} aria-label={`Open ${zone.label}`}>{zone.number}</button>
              ))}
            </div>
          </nav>
          {touches.length > 0 && <RallyHud touches={touches} automatic={automatic} complete={rallyComplete} onDetails={openZone} onProject={openProject} />}
          <div className="court-progress">
            <span role="status">
              {automatic ? (tourPaused ? "Tour paused" : "Automatic tour")
                : matchOver ? (score.player >= matchTarget ? "You won the match." : "Opponent won the match.")
                : hitCue?.phase === "ready" ? `${hitCue.action} now!`
                : hitCue?.phase === "hit" ? "Good timing."
                : inPlay ? (hitCue ? `Get ready to ${hitCue.action.toLowerCase()}.` : "Ball in play.")
                : serveMessage || "Serve, then tap the green button or press Space."}
            </span>
            <span>{exploredZones.length} of {courtZones.length - 1} portfolio zones visited</span>
          </div>
        </>
      )}
      {activeZone && <InfoPanel zone={activeZone} selection={projectSelection} onProject={openProject} />}
      {editing && <PortfolioEditor onClose={() => setEditing(false)} />}
    </main>
  );
}
