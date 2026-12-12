import { CourtBackdrop } from "./CourtBackdrop";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

import {
  useState,
  useLayoutEffect,
  useMemo,
  useRef,
  useEffect,
  lazy,
  Suspense,
} from "react";
import * as T from "three";
import gsap from "gsap";
import { type Portfolio, type Scene } from "@/data/model";
import Match from "./Match";
const Room = lazy(() => import("./Room"));
export type Props = {
  data: Portfolio;
  scene: Scene;
  choice: number;
  intro: boolean;
  reduce: boolean;
  sound: boolean;
  ready: () => void;
  finish: () => void;
  fail: () => void;
  pick: (n: number) => void;
};
type Vec = [number, number, number];
export function Box({
  p,
  s,
  c,
  lit = false,
}: {
  p: Vec;
  s: Vec;
  c: string;
  lit?: boolean;
}) {
  return (
    <mesh position={p} receiveShadow>
      <boxGeometry args={s} />
      {lit ? (
        <meshBasicMaterial color={c} />
      ) : (
        <meshStandardMaterial color={c} />
      )}
    </mesh>
  );
}
export function Sign({
  text,
  p,
  width = 5,
  height = 1,
}: {
  text: string;
  p: Vec;
  width?: number;
  height?: number;
}) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 192;
    const g = canvas.getContext("2d")!;
    g.fillStyle = "#091a30";
    g.fillRect(0, 0, 1024, 192);
    g.fillStyle = "#ffb547";
    g.fillRect(0, 0, 14, 192);
    g.textAlign = "center";
    g.font = "bold 96px Arial";
    g.fillStyle = "white";
    g.fillText(text.toUpperCase(), 512, 130, 936);
    const m = new T.CanvasTexture(canvas);
    m.colorSpace = T.SRGBColorSpace;
    return m;
  }, [text]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={p}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={map} />
    </mesh>
  );
}
function Director({ scene, choice, intro, reduce, finish }: Props) {
  const { camera, size, invalidate } = useThree();
  const target = useRef(new T.Vector3(0, 2, 0));
  useLayoutEffect(() => {
    const narrow = size.width < size.height;
    const x = [0, -4.1, -2.62, 3.61, 3.23][choice] ?? 0;
    const y = [2.75, 2.5, 1.64, 3.2, 1.17][choice] ?? 2.4;
    const [a, b, c, d, e, f] = intro
      ? [0, 1.7, 14, 0, 2, 0]
      : scene === "locker"
        ? choice < 0
          ? [
              0,
              2.54,
              Math.max(7.3, (12.6 * size.height) / size.width),
              0,
              2.2,
              0,
            ]
          : [x, 2.5, 4.7, x + (narrow ? 0 : 1.18), y, 0.4]
        : scene === "scoreboard"
          ? [0, 6, -2, 0, 6, -11]
          : scene === "contact"
            ? [8, 2, 10, 6, 1, 6]
            : scene === "court"
              ? [
                  choice < 0 ? 0 : Math.sin(choice + 1) * 7,
                  choice < 0 ? 5 : 2.6,
                  narrow ? 23 : 14,
                  0,
                  1,
                  0,
                ]
              : [-7, 3.7, narrow ? 19 : 12, -3, 1.7, 0];
    const timeline = gsap.timeline({
      defaults: {
        duration: reduce ? 0 : intro ? 2.5 : 1.15,
        ease: "power2.inOut",
      },
      onUpdate: () => {
        camera.lookAt(target.current);
        invalidate();
      },
      onComplete: () => {
        camera.lookAt(target.current);
        invalidate();
        if (intro) finish();
      },
    });
    timeline
      .to(camera.position, { x: a, y: b, z: c }, 0)
      .to(target.current, { x: d, y: e, z: f }, 0);
    return () => {
      timeline.kill();
    };
  }, [
    invalidate,
    camera,
    size.width,
    size.height,
    scene,
    choice,
    intro,
    reduce,
    finish,
  ]);
  return null;
}
function Floor() {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const g = canvas.getContext("2d")!;
    g.scale(1024 / 9, 1024 / 9);
    for (let j = 0; j < 60; j++)
      for (let i = -1; i < 10; i++) {
        g.fillStyle =
          "hsl(" +
          (31 + (j % 4)) +
          " 63% " +
          (61 + ((17 * i + 13 * j) % 12)) +
          "%)";
        g.fillRect(i * 2 + (j % 3) * 0.6, j * 0.15, 2.01, 0.151);
      }
    g.strokeStyle = "white";
    g.lineWidth = 0.055;
    g.strokeRect(0.03, 0.03, 17.94, 8.94);
    for (const x of [6, 9, 12]) g.fillRect(x, 0, 0.055, 9);
    g.fillStyle = "white";
    for (const x of [6, 9, 12]) g.fillRect(x, 0, 0.055, 9);
    const m = new T.CanvasTexture(canvas);
    m.colorSpace = T.SRGBColorSpace;
    m.anisotropy = 4;
    return m;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <>
      <Box p={[0, -0.11, 0]} s={[34, 0.2, 48]} c="#226579" />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[18, 9]} />
        <meshStandardMaterial map={map} roughness={0.32} />
      </mesh>
    </>
  );
}
function Stands() {
  const seats = useRef<T.InstancedMesh>(null);
  useLayoutEffect(() => {
    let id = 0;
    const m = new T.Matrix4();
    for (let r = 0; r < 10; r++)
      for (let i = 0; i < 48; i++) {
        if (i % 12 === 0) continue;
        seats.current!.setMatrixAt(
          id,
          m.makeTranslation((i - 24) * 0.6, 0.65 + r * 0.52, -8 - r * 0.68),
        );
        seats.current!.setColorAt(
          id++,
          new T.Color(r === 4 ? "#adc2ce" : i % 5 ? "#254875" : "#183357"),
        );
      }
    seats.current!.count = id;
    seats.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <>
      <instancedMesh ref={seats} args={[undefined, undefined, 480]}>
        <boxGeometry args={[0.52, 0.64, 0.49]} />
        <meshStandardMaterial />
      </instancedMesh>
      {Array.from({ length: 10 }, (_, i) => (
        <Box
          key={i}
          p={[0, i * 0.26, -8 - i * 0.68]}
          s={[31, 0.55 + i * 0.52, 0.7]}
          c="#233240"
        />
      ))}
      <Box p={[0, 5, -15]} s={[34, 15, 0.3]} c="#101f32" />
    </>
  );
}
function Stadium(props: Props) {
  const { data, sound, reduce, choice } = props;
  return (
    <>
      <CourtBackdrop
        enabled={
          props.scene !== "locker" &&
          !props.intro &&
          !reduce &&
          data.settings.arena.speed > 0
        }
        revision={data}
        live={
          <>
            {[-1, 1].map((k) => (
              <group key={k}>
                <Box p={[k * 7, 0.5, 6]} s={[5, 0.16, 0.75]} c="#ae7643" />
                <Box p={[k * 7, 0.87, 5.65]} s={[5, 0.65, 0.1]} c="#13325a" />
                {[5, 9].map((i) => (
                  <Box
                    key={i}
                    p={[k * i, 0.25, 6]}
                    s={[0.2, 0.5, 0.6]}
                    c="#263442"
                  />
                ))}
                <Box p={[0, 1.3, k * 4.8]} s={[0.19, 2.6, 0.19]} c="#123f93" />
              </group>
            ))}{" "}
            {[1.43, 2.43].map((y) => (
              <Box key={y} p={[0, y, 0]} s={[0.045, 0.063, 9.6]} c="white" />
            ))}
            <mesh position={[0, 1.93, 0]} rotation-y={Math.PI / 2}>
              <planeGeometry args={[9.6, 1, 80, 9]} />
              <meshBasicMaterial
                color="#0c1820"
                wireframe
                transparent
                opacity={0.45}
                side={T.DoubleSide}
              />
            </mesh>
            <Match
              arena={data.settings.arena}
              sound={sound}
              speed={
                reduce || props.scene === "locker"
                  ? 0
                  : data.settings.arena.speed * (choice >= 0 ? 0.35 : 1)
              }
            />
          </>
        }
      >
        {/* Fixed court geometry */} <Floor />
        <Stands />
        {[-1, 1].map((k) => (
          <group key={k}>
            <group rotation-y={(k * Math.PI) / 2} position={[-k * 5, 0, 0]}>
              <Stands />
            </group>
            <Box p={[k * 2.2, 2, 19]} s={[0.2, 4, 9]} c="#142538" />
            <Box p={[k * 2, 3.3, 19]} s={[0.06, 0.05, 9]} c="#fff2cc" lit />

            <Sign
              text={data.settings.welcome}
              p={[k * 7, 0.7, -6.7]}
              width={10}
              height={1.25}
            />
          </group>
        ))}
        <Box p={[0, 4, 19]} s={[4.5, 0.2, 9]} c="#152131" />
        <Box p={[0, 12, 0]} s={[38, 0.4, 32]} c="#101827" />
        {[-12, -8, -4, 0, 4, 8, 12].map((i) => (
          <group key={i}>
            <Box p={[0, 10, i]} s={[32, 0.4, 0.4]} c="#324055" />
            {[-10, -5, 0, 5, 10].map((x) => (
              <Box
                key={x}
                p={[x, 9.75, i]}
                s={[3.5, 0.13, 0.5]}
                c="#fffdf0"
                lit
              />
            ))}
          </group>
        ))}
        <Sign
          text={
            data.projects.length +
            " PROJECTS   /   " +
            data.skills.length +
            " SKILLS"
          }
          p={[0, 6, -10]}
          width={9}
          height={2}
        />
        <Sign
          text={data.profile.name}
          p={[0, 7.4, -10]}
          width={9}
          height={0.7}
        />
      </CourtBackdrop>{" "}
    </>
  );
}
// Bound the pixel budget on large displays. Only adjust after sustained slow
// or fast frames, ignoring time spent idle or compiling the first scene.
function Resolution({ running }: { running: boolean }) {
  const { size, setDpr } = useThree();
  const stats = useRef({ elapsed: 0, count: 0, ratio: 1, max: 1 });
  useLayoutEffect(() => {
    const max = Math.min(
      window.devicePixelRatio,
      size.width < 760 ? 1 : 1.25,
      Math.sqrt(1800000 / (size.width * size.height)),
    );
    stats.current = { elapsed: 0, count: 0, ratio: max, max };
    setDpr(max);
  }, [size.width, size.height, setDpr]);
  useFrame((_, dt) => {
    if (!running || dt > 0.4 || dt <= 0) return;
    const s = stats.current;
    s.elapsed += dt;
    s.count++;
    if (s.elapsed < 2) return;
    const fps = s.count / s.elapsed;
    const ratio =
      fps < 36
        ? Math.max(Math.min(0.7, s.max), s.ratio - 0.15)
        : fps > 56
          ? Math.min(s.max, s.ratio + 0.1)
          : s.ratio;
    s.elapsed = 0;
    s.count = 0;
    if (Math.abs(s.ratio - ratio) > 0.01) {
      s.ratio = ratio;
      setDpr(ratio);
    }
  });
  return null;
}
function FirstFrame({ ready }: { ready: () => void }) {
  const started = useRef(false);
  useFrame(() => {
    if (!started.current) {
      started.current = true;
      ready();
    }
  });
  return null;
}
export default function ArenaScene(props: Props) {
  const inRoom = props.scene === "locker";
  const running =
    !inRoom && !props.reduce && props.data.settings.arena.speed > 0;
  const [active, setActive] = useState(true);
  useEffect(() => {
    const update = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return (
    <Canvas
      frameloop={!active ? "never" : running ? "always" : "demand"}
      dpr={1}
      camera={{ position: [0, 1.7, 22], fov: 51 }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", props.fail)
      }
    >
      <color attach="background" args={["#101c2b"]} />
      <fog attach="fog" args={["#162942", 13, 46]} />
      <hemisphereLight intensity={1.65} />
      <directionalLight position={[4, 10, 5]} intensity={2} />
      <pointLight position={[0, 6, 3]} intensity={55} />
      <Director {...props} />
      <Resolution running={running && active} />
      <Suspense fallback={null}>
        <group visible={!inRoom}>
          <Stadium {...props} />
        </group>
        {inRoom && <Room {...props} />}
        <FirstFrame ready={props.ready} />
      </Suspense>
    </Canvas>
  );
}
