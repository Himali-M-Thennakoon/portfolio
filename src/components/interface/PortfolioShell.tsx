"use client";
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  Volleyball,
  Volume2,
  VolumeX,
  ArrowUpRight,
  ArrowRight,
  Mail,
  Shirt,
  Trophy,
  House,
  Pause,
  Play,
} from "lucide-react";
import { motion } from "motion/react";
import { create } from "zustand";
import { type Portfolio, type Scene } from "@/data/model";
import { playCourtSound } from "../three/court-sound";
import { useSectionScroll } from "./useSectionScroll";
import Panels, { CV } from "./Panels";
const Arena = lazy(() => import("../three/ArenaScene"));
const Editor = lazy(() => import("./Studio"));
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
const destinations = {
  home: "Home",
  locker: "Player Room",
  court: "Volleyball Court",
  scoreboard: "Scoreboard",
  contact: "Contact",
};
const icons = {
  home: House,
  locker: Shirt,
  court: Volleyball,
  scoreboard: Trophy,
  contact: Mail,
};
const routes = Object.keys(destinations) as Scene[];
const useTour = create<{
  scene: Scene;
  selections: Partial<Record<Scene, number>>;
}>(() => ({
  scene: "home",
  selections: {},
}));
function select(scene: Scene, choice: number) {
  useTour.setState((state) => ({
    selections: { ...state.selections, [scene]: choice },
  }));
}
const pick = (choice: number) => select(useTour.getState().scene, choice);
function activate(scene: Scene) {
  if (useTour.getState().scene !== scene) useTour.setState({ scene });
}
export default function PortfolioShell({ initial }: { initial: Portfolio }) {
  const [stage, setStage] = useState(0);
  const [data, setData] = useState(initial),
    [edit, setEdit] = useState(false),
    [mode, setMode] = useState<"loading" | "3D" | "2D">("loading"),
    [intro, setIntro] = useState(false),
    [ready, setReady] = useState(false),
    [paused, setPaused] = useState(false),
    [audio, setAudio] = useState(false),
    [preview, setPreview] = useState(false);
  const { scene, selections } = useTour();
  const choice = selections[scene] ?? -1;
  const {
    profile: p,
    settings: { visible, arena, welcome },
  } = data;
  const sound = audio && arena.audio;
  const finish = useCallback(() => setIntro(false), []);
  const loaded = useCallback(() => setReady(true), []);
  const fallback = useCallback(() => {
    setMode("2D");
    finish();
  }, [finish]);
  const [available, setAvailable] = useState(false);
  function go(s: Scene) {
    finish();
    select(s, -1);
    if (location.hash !== "#" + s) history.pushState(null, "", "#" + s);
    document
      .getElementById(s)
      ?.scrollIntoView({ behavior: paused ? "instant" : "smooth" });
    if (sound) playCourtSound("select");
  }
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const gl = document
      .createElement("canvas")
      .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    const start = () => {
      if (gl && !media.matches)
        void import("../three/ArenaScene")
          .then(() => setStage(1))
          .catch(fallback);
      setAvailable(!!gl);
      setPaused(media.matches);
      setMode(!!gl && !media.matches ? "3D" : "2D");
      setIntro(!!gl && !media.matches && !location.hash);
    };
    start();
    media.addEventListener("change", start);
    function keys(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        ["KeyA", "KeyE"].includes(e.code)
      ) {
        e.preventDefault();
        setEdit(true);
        finish();
      }
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        pick(-1);
        finish();
      }
    }
    window.addEventListener("keydown", keys, true);
    return () => {
      media.removeEventListener("change", start);
      window.removeEventListener("keydown", keys, true);
    };
  }, [finish, fallback]);
  const sections = routes.filter((s) => s === "home" || visible[s]);
  useSectionScroll(sections, activate, finish);
  const names = p.name.split(" ");
  const loading = mode === "3D" && !ready;
  return (
    <main
      className={
        "tour " +
        scene +
        (mode === "2D" ? " flat" : "") +
        (paused ? " still" : "")
      }
      style={
        {
          "--accent": arena.accent,
          "--alpha": arena.hudOpacity,
        } as CSSProperties
      }
    >
      {mode === "3D" && (
        <div className="world" aria-hidden>
          <Boundary fail={fallback}>
            <Suspense fallback={null}>
              <Arena
                {...{ data, scene, choice, intro, finish, pick, sound }}
                ready={loaded}
                reduce={paused}
                fail={fallback}
              />
            </Suspense>
          </Boundary>
        </div>
      )}
      <header>
        <button className="brand" onClick={() => go("home")}>
          <Volleyball />
          {welcome}
        </button>
        <nav aria-label="Arena">
          {routes.map((s) => {
            const Icon = icons[s];
            return (
              (s === "home" || visible[s]) && (
                <button
                  key={s}
                  aria-current={s === scene ? "page" : undefined}
                  onClick={() => go(s)}
                >
                  <Icon />
                  {destinations[s]}
                </button>
              )
            );
          })}
        </nav>
        <div className="controls">
          {arena.audio && (
            <button
              aria-label={audio ? "Mute" : "Enable sound"}
              onClick={() => {
                if (!audio) playCourtSound("select");
                setAudio(!audio);
              }}
            >
              {audio ? <Volume2 /> : <VolumeX />}
            </button>
          )}
          {mode === "3D" && (
            <button
              aria-label={paused ? "Resume motion" : "Pause motion"}
              onClick={() => {
                setPaused(!paused);
                finish();
              }}
            >
              {paused ? <Play /> : <Pause />}
            </button>
          )}
          {mode !== "loading" && available && (
            <button
              onClick={() => {
                finish();
                setMode(mode === "3D" ? "2D" : "3D");
              }}
            >
              {mode === "3D" ? "2D" : "3D"}
            </button>
          )}
        </div>
      </header>
      {preview && <small className="preview">Local preview only</small>}
      {(loading || intro) && (
        <div className="loading">
          {loading ? (
            <>
              <progress max={2} value={stage} />{" "}
              {stage ? "Preparing court" : "Loading arena"}
            </>
          ) : (
            <button onClick={finish}>
              Skip intro <ArrowRight />
            </button>
          )}
          <button onClick={fallback}>Use 2D</button>
        </div>
      )}
      {sections.map((id) => (
        <motion.section
          key={id}
          id={id}
          aria-label={destinations[id]}
          initial={false}
          animate={{ opacity: intro ? 0 : 1 }}
          transition={{ duration: paused ? 0 : 0.35 }}
          style={{ visibility: intro ? "hidden" : "visible" }}
        >
          {id === "home" ? (
            <div className="hero">
              <small>
                <i />
                {p.title}
              </small>
              <h1>
                {names.shift()}
                <br />
                <em>{names.join(" ")}</em>
              </h1>
              <p>{p.summary}</p>
              <div className="actions">
                <button
                  className="primary"
                  onClick={() =>
                    go(
                      visible.locker
                        ? "locker"
                        : (routes.find((s) => s !== "home" && visible[s]) ??
                            "home"),
                    )
                  }
                >
                  Explore Portfolio <ArrowRight />
                </button>
                <CV p={p} />
                {visible.contact && (
                  <button onClick={() => go("contact")}>
                    Contact <ArrowUpRight />
                  </button>
                )}
              </div>
              <div className="stations">
                {visible.locker && (
                  <button
                    onClick={() => {
                      go("locker");
                    }}
                  >
                    <Shirt />
                    Enter Player Room <ArrowUpRight />
                  </button>
                )}
                {visible.court && (
                  <button onClick={() => go("court")}>
                    <Volleyball />
                    Explore Projects <ArrowUpRight />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <Panels
              data={data}
              scene={id}
              choice={selections[id] ?? -1}
              pick={(n) => {
                finish();
                select(id, n);
                document
                  .getElementById(id)
                  ?.scrollIntoView({ behavior: "instant" });
              }}
            />
          )}
        </motion.section>
      ))}
      {edit && (
        <Suspense fallback={<div className="loading">Opening console…</div>}>
          <Editor
            data={data}
            close={() => setEdit(false)}
            apply={(value, local) => {
              useTour.setState({ selections: {} });
              setData(value);
              setPreview(local);
            }}
          />
        </Suspense>
      )}
    </main>
  );
}
