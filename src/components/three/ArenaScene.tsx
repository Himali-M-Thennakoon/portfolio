"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { courtZones } from "@/data/court-zones";
import { ballHome, tourReadingTime, type RallyLeg, type RallyTouch } from "@/data/volleyball-rally";
import { ballRadius, gravity, crossesNet, sampleFlight, stepFreeBall, type FreeBall } from "@/data/volleyball-physics";
import { hitWindowStart, type HitCue, type RallyResult } from "@/data/volleyball-game";
import { usePortfolioContent } from "@/store/portfolio.store";
import { useExperienceStore } from "@/store/experience.store";

import { useSettingsStore } from "@/store/settings.store";
import CourtAudience from "./CourtAudience";
import type { CourtZoneId } from "@/types/portfolio";

interface ArenaSceneProps {
  aim: CourtZoneId;
  onAim: (zone: CourtZoneId) => void;
  rally: RallyLeg[];
  rallyComplete: boolean;
  automatic: boolean;
  focusPlayer: CourtZoneId | null;
  paused: boolean;
  hitInputRef: RefObject<number>;
  onCue: (cue: HitCue) => void;
  onTouch: (touch: RallyTouch) => void;
  onFinish: (result: RallyResult) => void;
  onReady: (ready: boolean) => void;
  onUnavailable: () => void;
}

const courtCenter: [number, number, number] = [0, 1.2, -1];

function CameraDirector({ automatic, focusPlayer }: Pick<ArenaSceneProps, "automatic" | "focusPlayer">) {
  const { camera, size } = useThree();
  const activeZone = useExperienceStore((state) => state.activeZone);
  const introComplete = useExperienceStore((state) => state.introComplete);
  const target = useRef(new THREE.Vector3(0, 5, 18));
  const moving = useRef(true);
  const gaze = useRef(new THREE.Vector3(...courtCenter));
  const gazeTarget = useRef(new THREE.Vector3(...courtCenter));
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);

  useEffect(() => {
    const zone = courtZones.find((item) => item.id === (activeZone ?? focusPlayer));
    if (automatic && zone) {
      const [x, , z] = zone.position;
      target.current.set(x + (x > 0 ? 1.6 : -1.6), 3.6, z + (size.width < size.height ? 10 : 7.5));
      gazeTarget.current.set(x, 1.35, z);
      moving.current = true;
      return;
    }
    gazeTarget.current.set(...courtCenter);
    if (!introComplete || reducedMotion) {
      target.current.set(0, 5, 18);
    } else if (activeZone) {
      if (zone) target.current.set(zone.position[0] * 0.6, 4.2, zone.position[2] + 8);
    } else {
      target.current.set(0, 7.5, 16);
    }
    if (size.width < size.height) target.current.multiplyScalar(1.42);
    moving.current = true;
  }, [activeZone, automatic, focusPlayer, introComplete, reducedMotion, size.width, size.height]);

  useFrame((_, delta) => {
    if (!moving.current) return;
    const settled = camera.position.distanceToSquared(target.current) < 0.0025
      && (!automatic || gaze.current.distanceToSquared(gazeTarget.current) < 0.0025);
    const progress = reducedMotion || settled ? 1 : 1 - Math.pow(0.02, delta);
    camera.position.lerp(target.current, progress);
    gaze.current.lerp(gazeTarget.current, progress);
    if (automatic) camera.lookAt(gaze.current);
    if (progress === 1) moving.current = false;
  });
  return null;
}

function CourtMarkings() {
  const lines = [
    [-9, 0, 0.08, 18], [9, 0, 0.08, 18],
    [0, -9, 18, 0.08], [0, 9, 18, 0.08],
    [0, -3, 18, 0.08], [0, 3, 18, 0.08], [0, 0, 18, 0.08],
  ];

  return lines.map(([x, z, width, length]) => (
    <mesh key={`${x},${z}`} position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, length]} />
      <meshStandardMaterial color="#f8fafc" />
    </mesh>
  ));
}

function VolleyballNet() {
  const cordPositions = useMemo(() => {
    const points: number[] = [];
    for (let column = 0; column <= 72; column += 1) {
      const x = column * 0.25 - 9;
      points.push(x, 1.45, 0, x, 2.43, 0);
    }
    for (let row = 1; row < 5; row += 1) {
      const y = 1.45 + row * 0.196;
      points.push(-9, y, 0, 9, y, 0);
    }
    return new Float32Array(points);
  }, []);

  return (
    <group>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[cordPositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#64748b" transparent opacity={0.75} />
      </lineSegments>
      {[1.45, 2.43].map((height) => (
        <mesh key={height} position={[0, height, 0]}>
          <boxGeometry args={[18, 0.05, 0.04]} />
          <meshStandardMaterial color="#f1f5f9" />
        </mesh>
      ))}
      {[-9.15, 9.15].map((x) => (
        <mesh key={x} position={[x, 1.25, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 2.5, 12]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
      ))}
    </group>
  );
}

interface RallyMotion {
  leg: RallyLeg | null;
  progress: number;
}

function Volleyball({ rally, paused, automatic, motionRef, hitInputRef, onCue, onTouch, onFinish }: Pick<ArenaSceneProps, "rally" | "paused" | "automatic" | "hitInputRef" | "onCue" | "onTouch" | "onFinish"> & {
  motionRef: RefObject<RallyMotion>;
}) {
  const ball = useRef<THREE.Group>(null);
  const clock = useRef({ index: 0, elapsed: 0, input: 0, hit: false, cue: null as HitCue, hold: 0 });
  const looseBall = useRef<{ state: FreeBall; accumulator: number; remaining: number; result?: RallyResult } | null>(null);
  const spinAxis = useRef(new THREE.Vector3());
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const initial = rally[0]?.from ?? ballHome;

  useLayoutEffect(() => {
    clock.current = { index: 0, elapsed: 0, input: hitInputRef.current, hit: false, cue: null, hold: 0 };
    looseBall.current = null;
    motionRef.current = { leg: rally[0] ?? null, progress: 0 };
    ball.current?.position.set(...initial);
    ball.current?.rotation.set(0, 0, 0);
  }, [rally, initial, hitInputRef, motionRef]);

  useFrame((_, delta) => {
    const step = clock.current;
    const leg = rally[step.index];
    if (!ball.current || paused) return;
    const frameTime = Math.min(delta, 0.05);
    const loose = looseBall.current;
    if (loose) {
      loose.remaining -= frameTime;
      loose.accumulator += frameTime;
      while (loose.accumulator >= 1 / 120) {
        const previous = loose.state.position;
        const landed = stepFreeBall(loose.state, 1 / 120);
        if (crossesNet(previous, loose.state.position)) {
          const [vx, vy, vz] = loose.state.velocity;
          loose.state.position[2] = Math.sign(previous[2] || -vz) * (ballRadius + 0.036);
          loose.state.velocity = [vx * 0.5, Math.min(vy, 0) - 0.4, -vz * 0.3];
        }
        if (landed && loose.result) {
          onFinish(loose.result);
          loose.result = undefined;
        }
        loose.accumulator -= 1 / 120;
      }
      if (!reducedMotion || loose.remaining <= 0) ball.current.position.set(...loose.state.position);
      if (!reducedMotion) {
        const [vx, , vz] = loose.state.velocity;
        spinAxis.current.set(vz, 0, -vx);
        const speed = spinAxis.current.length();
        if (speed > 0.01) ball.current.rotateOnWorldAxis(spinAxis.current.normalize(), speed * frameTime / ballRadius);
      }
      if (loose.remaining <= 0) {
        if (loose.result) onFinish(loose.result);
        looseBall.current = null;
      }
      return;
    }
    if (step.hold > 0) {
      step.hold -= frameTime;
      if (step.hold <= 0 && step.index === rally.length) onFinish("winner");
      return;
    }
    if (!leg) return;

    step.elapsed += frameTime;
    const duration = reducedMotion && leg.touch && !automatic ? 2.25 : leg.seconds;
    const progress = Math.min(1, step.elapsed / duration);
    const newInput = step.input !== hitInputRef.current;
    step.input = hitInputRef.current;

    const miss = newInput && progress < hitWindowStart ? "early" : progress === 1 && !newInput ? "missed" : null;
    const flight = sampleFlight(leg, progress);
    const previousFlight = sampleFlight(leg, Math.max(0, progress - frameTime / duration));
    const hitNet = crossesNet(previousFlight.position, flight.position);
    const failedTouch = !automatic && leg.touch && !step.hit ? miss : null;
    if (!automatic && (hitNet || failedTouch)) {
      const [vx, vy, vz] = flight.velocity;
      if (hitNet) {
        flight.position = previousFlight.position;
        flight.position[2] = Math.sign(previousFlight.position[2] || -vz) * (ballRadius + 0.036);
      }
      flight.velocity = [vx * 0.44, Math.min(vy, 0) - 0.2, vz * (hitNet ? -0.3 : 0.44)];
      looseBall.current = { state: flight, accumulator: 0, remaining: 2.3, result: hitNet ? "net" : failedTouch ?? undefined };
      step.index = rally.length;
      motionRef.current.leg = null;
      onCue(null);
      return;
    }

    if (leg.touch && newInput) step.hit = true;
    const phase = step.hit ? "hit" : progress >= hitWindowStart ? "ready" : "track";
    const cue: HitCue = !automatic && leg.touch ? { action: leg.touch.action, phase } : null;
    if (cue?.action !== step.cue?.action || cue?.phase !== step.cue?.phase) {
      step.cue = cue;
      onCue(cue);
    }

    motionRef.current.leg = leg;
    motionRef.current.progress = progress;
    if (!reducedMotion || progress === 1) {
      ball.current.position.set(...flight.position);
      if (!reducedMotion) {
        spinAxis.current.set(flight.velocity[2], 0, -flight.velocity[0]);
        const spin = leg.touch?.action === "Spike" ? -9 : 6;
        if (spinAxis.current.lengthSq() > 0.001) ball.current.rotateOnWorldAxis(spinAxis.current.normalize(), spin * frameTime);
      }
    }

    if (progress < 1) return;
    step.index += 1;
    step.elapsed = 0;
    step.hit = false;
    if (leg.touch) onTouch(leg.touch);
    if (automatic) {
      motionRef.current.leg = null;
      step.hold = tourReadingTime;
      return;
    }
    if (step.index === rally.length) {
      motionRef.current.leg = null;
      looseBall.current = { state: flight, accumulator: 0, remaining: 2.6 };
      onFinish("winner");
    }
  });

  return (
    <group ref={ball} position={initial}>
      <mesh castShadow>
        <sphereGeometry args={[ballRadius, 24, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.38} />
      </mesh>
      <mesh rotation={[0, 0, 0.7]}>
        <torusGeometry args={[ballRadius + 0.001, 0.006, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      <mesh rotation={[0.7, 0.6, 0]}>
        <torusGeometry args={[ballRadius + 0.002, 0.008, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#facc15" />
      </mesh>
    </group>
  );
}

function CourtLabel({ label, position, width, height }: {
  label: string;
  position: [number, number, number];
  width: number;
  height: number;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 128;
    const context = canvas.getContext("2d");
    if (!context) return null;

    context.fillStyle = "#101923";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#f1f5f9";
    context.font = "bold 64px Arial";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(label, canvas.width / 2, canvas.height / 2, canvas.width - 40);

    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [label]);

  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;

  return (
    <sprite position={position} scale={[width, height, 1]}>
      <spriteMaterial map={texture} toneMapped={false} />
    </sprite>
  );
}

const jerseyProfile = [
  [0.2, 0], [0.23, 0.04], [0.225, 0.15], [0.255, 0.3], [0.29, 0.45], [0.295, 0.52], [0.23, 0.57], [0.105, 0.6],
].map(([radius, height]) => new THREE.Vector2(radius, height));
const lowerLegLength = 0.36;

const playerSkin = ["#ae6b48", "#e8b094", "#704431", "#c88d67", "#a96948", "#ddb398"];
const playerHair = ["#251916", "#32231f", "#17141a", "#3d2820", "#22201c", "#61412d"];

function CourtPlayer({ zone, aim, onAim, motionRef }: Pick<ArenaSceneProps, "aim" | "onAim"> & {
  zone: (typeof courtZones)[number];
  motionRef: RefObject<RallyMotion>;
}) {
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const root = useRef<THREE.Group>(null);
  const stance = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftKnee = useRef<THREE.Group>(null);
  const rightKnee = useRef<THREE.Group>(null);
  const leftFoot = useRef<THREE.Group>(null);
  const rightFoot = useRef<THREE.Group>(null);
  const leftElbow = useRef<THREE.Group>(null);
  const rightElbow = useRef<THREE.Group>(null);
  const movement = useRef({ height: 0, velocity: 0, crouch: 0, tookOff: false });
  const captainName = usePortfolioContent((state) => state.content.profile.name);
  const player = Number(zone.number) - 1;
  const skin = playerSkin[player];
  const hair = playerHair[player];
  const side = Math.sign(zone.position[2]);
  const shirt = side < 0 ? "#da405e" : "#147fa6";
  const trim = aim === zone.id || hovered ? "#bef264" : "#e2e8f0";

  useFrame((_, delta) => {
    if (!root.current || !stance.current || !leftArm.current || !rightArm.current || !leftLeg.current || !rightLeg.current
      || !leftKnee.current || !rightKnee.current || !leftFoot.current || !rightFoot.current || !leftElbow.current || !rightElbow.current) return;
    const { leg, progress } = motionRef.current;
    const action = leg?.touch?.player.id === zone.id ? leg.touch.action : null;
    const prepare = reducedMotion ? 0 : THREE.MathUtils.smoothstep(progress, 0.18, 0.82);
    const body = movement.current;
    const dt = Math.min(delta, 0.05);
    let landing = 0;
    if (reducedMotion) {
      body.height = 0;
      body.velocity = 0;
    } else {
      if (action === "Spike" && !body.tookOff && progress >= 0.78) {
        body.tookOff = true;
        body.velocity = 3.7;
      }
      if (body.height > 0 || body.velocity > 0) {
        body.height += body.velocity * dt - gravity * dt * dt / 2;
        body.velocity -= gravity * dt;
        if (body.height <= 0) {
          body.height = 0;
          landing = Math.min(0.48, -body.velocity * 0.13);
          body.velocity = 0;
        }
      } else if (action !== "Spike") {
        body.tookOff = false;
      }
    }
    const loaded = action === "Receive" ? prepare * 0.56
      : action === "Set" ? prepare * 0.21
      : action === "Spike" && !body.tookOff ? prepare * 0.59 : 0;
    body.crouch = Math.max(landing, THREE.MathUtils.damp(body.crouch, loaded, 13, dt));
    const torsoLean = action === "Receive" ? 0.37 : action === "Spike" ? -0.14 : 0.1;
    const frontArm = action === "Set" ? -2.56 : action === "Spike" ? -2.95 : action === "Receive" ? -1.46 : -0.6;
    const backArm = action === "Spike" ? -1.2 : frontArm;
    const startFacing = side > 0 ? Math.PI : 0;
    const angle = leg && action !== "Spike" && action
      ? Math.atan2(leg.from[0] - zone.position[0], leg.from[2] - zone.position[2])
      : startFacing;
    const turn = Math.atan2(Math.sin(angle - root.current.rotation.y), Math.cos(angle - root.current.rotation.y));
    root.current.rotation.y += turn * (1 - Math.exp(-12 * delta));
    const kneeFlex = reducedMotion ? 0 : body.crouch;
    root.current.position.y = body.height - 2 * lowerLegLength * (1 - Math.cos(kneeFlex));
    root.current.position.z = THREE.MathUtils.damp(root.current.position.z, action === "Spike" ? -side * prepare * 0.65 : 0, 13, delta);
    stance.current.rotation.x = THREE.MathUtils.damp(stance.current.rotation.x, torsoLean * prepare, 14, delta);
    leftArm.current.rotation.x = THREE.MathUtils.damp(leftArm.current.rotation.x, THREE.MathUtils.lerp(-0.6, backArm, prepare), 18, delta);
    rightArm.current.rotation.x = THREE.MathUtils.damp(rightArm.current.rotation.x, THREE.MathUtils.lerp(-0.6, frontArm, prepare), 18, delta);
    leftLeg.current.rotation.x = -kneeFlex;
    rightLeg.current.rotation.x = -kneeFlex;
    leftKnee.current.rotation.x = 2 * kneeFlex;
    rightKnee.current.rotation.x = 2 * kneeFlex;
    leftFoot.current.rotation.x = -kneeFlex;
    rightFoot.current.rotation.x = -kneeFlex;
    const elbow = action === "Set" ? -0.84 : action === "Receive" ? -0.06 : -0.39;
    leftElbow.current.rotation.x = THREE.MathUtils.damp(leftElbow.current.rotation.x, elbow, 16, dt);
    rightElbow.current.rotation.x = THREE.MathUtils.damp(rightElbow.current.rotation.x, action === "Spike" ? -0.14 : elbow, 16, dt);
  });

  return (
    <group position={zone.position}
      onClick={(event) => { event.stopPropagation(); onAim(zone.id); }}
      onPointerOver={(event) => { event.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}>
      <group ref={root} rotation-y={side > 0 ? Math.PI : 0}>
        {[-1, 1].map((limb) => (
          <group key={limb} ref={limb < 0 ? leftLeg : rightLeg} position={[limb * 0.2, 0.84, limb * 0.055]}>
            <mesh position={[limb * 0.06, -0.13, 0]} rotation-z={limb * 0.19} castShadow>
              <capsuleGeometry args={[0.132, 0.19, 5, 10]} /><meshStandardMaterial color="#172136" />
            </mesh>
            <mesh position={[limb * 0.07, -0.265, 0]}><capsuleGeometry args={[0.103, 0.14, 5, 10]} /><meshStandardMaterial color={skin} /></mesh>
            <group ref={limb < 0 ? leftKnee : rightKnee} position={[limb * 0.08, -lowerLegLength, 0]}>
              <mesh position={[0, -0.025, 0.044]} scale={[1, 1.15, 0.75]}>
                <sphereGeometry args={[0.112, 12, 10]} /><meshStandardMaterial color="#172136" />
              </mesh>
              <mesh position={[0, -0.163, -0.012]} castShadow>
                <cylinderGeometry args={[0.096, 0.064, 0.29, 12]} /><meshStandardMaterial color={skin} />
              </mesh>
              <mesh position={[0, -0.299, 0]}><cylinderGeometry args={[0.076, 0.069, 0.13, 10]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
              <group ref={limb < 0 ? leftFoot : rightFoot} position={[0, -lowerLegLength, 0]}>
                <mesh position={[0, -0.053, 0.074]} scale={[0.74, 0.43, 1.43]} castShadow>
                  <sphereGeometry args={[0.142, 14, 10]} /><meshStandardMaterial color="#f8fafc" />
                </mesh>
                <mesh position={[0, -0.091, 0.078]} scale={[0.75, 0.16, 1.45]}>
                  <sphereGeometry args={[0.14, 12, 8]} /><meshStandardMaterial color={shirt} />
                </mesh>
              </group>
            </group>
          </group>
        ))}
        <group ref={stance} position={[0, 0.84, 0]}>
          <group position={[0, -0.84, 0]}>
          <mesh position={[0, 0.83, 0]} scale={[1, 1, 0.66]} castShadow>
            <latheGeometry args={[jerseyProfile, 24]} /><meshStandardMaterial color={shirt} roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.85, 0]} scale={[1, 1, 0.72]}>
            <cylinderGeometry args={[0.222, 0.222, 0.055, 16]} /><meshStandardMaterial color={trim} />
          </mesh>
          <mesh position={[0, 1.43, 0]}><cylinderGeometry args={[0.084, 0.092, 0.16, 12]} /><meshStandardMaterial color={skin} /></mesh>
          <group position={[0, 1.65, 0.015]}>
            <mesh scale={[0.82, 1.07, 0.87]} castShadow><sphereGeometry args={[0.205, 18, 14]} /><meshStandardMaterial color={skin} /></mesh>
            <mesh position={[0, 0.06, -0.026]} scale={[0.87, 0.85, 0.89]}>
              <sphereGeometry args={[0.213, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} /><meshStandardMaterial color={hair} />
            </mesh>
            {player % 3 === 1 && <mesh position={[0, -0.015, -0.175]} scale={[0.8, 1.2, 1]}><sphereGeometry args={[0.088, 10, 8]} /><meshStandardMaterial color={hair} /></mesh>}
            {[-1, 1].map((faceSide) => (
              <group key={faceSide}>
                <mesh position={[faceSide * 0.165, -0.035, 0.005]} scale={[0.65, 1, 0.62]}><sphereGeometry args={[0.049, 8, 6]} /><meshStandardMaterial color={skin} /></mesh>
                <mesh position={[faceSide * 0.065, 0.018, 0.16]} scale={[1, 0.58, 0.42]}><sphereGeometry args={[0.026, 8, 6]} /><meshStandardMaterial color="#eee8dc" /></mesh>
                <mesh position={[faceSide * 0.063, 0.018, 0.172]}><sphereGeometry args={[0.009, 6, 5]} /><meshStandardMaterial color="#232021" /></mesh>
              </group>
            ))}
            <mesh position={[0, -0.036, 0.173]} scale={[0.85, 1.2, 1.35]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color={skin} /></mesh>
            <mesh position={[0, -0.093, 0.145]} scale={[1.7, 0.25, 0.55]}><sphereGeometry args={[0.021, 8, 6]} /><meshStandardMaterial color="#803f3a" /></mesh>
          </group>
          {[-1, 1].map((limb) => (
            <group key={limb} ref={limb < 0 ? leftArm : rightArm} position={[limb * 0.3, 1.34, 0]} rotation-z={limb * 0.11}>
              <mesh position={[0, -0.075, 0]}><capsuleGeometry args={[0.124, 0.12, 5, 10]} /><meshStandardMaterial color={shirt} /></mesh>
              <mesh position={[0, -0.23, 0]} castShadow><capsuleGeometry args={[0.078, 0.22, 5, 10]} /><meshStandardMaterial color={skin} /></mesh>
              <group ref={limb < 0 ? leftElbow : rightElbow} position={[0, -0.35, 0]} rotation-x={-0.33}>
                <mesh position={[0, -0.12, 0]} castShadow><capsuleGeometry args={[0.063, 0.18, 5, 10]} /><meshStandardMaterial color={skin} /></mesh>
                <mesh position={[0, -0.27, 0]} scale={[0.85, 1.45, 0.64]}><sphereGeometry args={[0.066, 10, 8]} /><meshStandardMaterial color={skin} /></mesh>
              </group>
            </group>
          ))}
          <CourtLabel label={zone.number} position={[0, 1.18, side > 0 ? -0.19 : 0.19]} width={0.33} height={0.145} />
          </group>
        </group>
      </group>
      <CourtLabel label={zone.id === "profile" ? captainName : zone.label} position={[0, 2.45, 0]} width={zone.id === "profile" ? 3.1 : 2.4} height={0.4} />
    </group>
  );
}

function Arena({ aim, onAim, rally, rallyComplete, automatic, focusPlayer, paused, hitInputRef, onCue, onTouch, onFinish, onReady, onUnavailable }: ArenaSceneProps) {
  const { gl } = useThree();
  const motionRef = useRef<RallyMotion>({ leg: null, progress: 0 });

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", onUnavailable);
    return () => canvas.removeEventListener("webglcontextlost", onUnavailable);
  }, [gl, onUnavailable]);
  const lowEffects = useSettingsStore((state) => state.lowEffects);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);

  useEffect(() => {
    onReady(true);
    return () => onReady(false);
  }, [onReady]);

  return (
    <>
      <color attach="background" args={["#080D14"]} />
      <fog attach="fog" args={["#080D14", 24, 48]} />
      <hemisphereLight intensity={0.7} color="#dbeafe" groundColor="#080D14" />
      <directionalLight position={[5, 14, 8]} intensity={1.8} castShadow={!lowEffects} shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      {!lowEffects && <pointLight position={[-10, 8, -8]} intensity={18} distance={30} color="#38BDF8" />}
      <mesh position={[0, -0.05, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 28]} />
        <meshStandardMaterial color="#12434d" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color="#b97435" roughness={0.63} />
      </mesh>
      <CourtMarkings />
      <Volleyball rally={rally} paused={paused} automatic={automatic} motionRef={motionRef} hitInputRef={hitInputRef} onCue={onCue} onTouch={onTouch} onFinish={onFinish} />
      {courtZones.map((zone) => <CourtPlayer key={zone.id} zone={zone} aim={aim} onAim={onAim} motionRef={motionRef} />)}
      <CourtAudience cheering={rallyComplete} lowEffects={lowEffects} reducedMotion={reducedMotion} />
      <VolleyballNet />
      <mesh position={[0, 7, -12]}><boxGeometry args={[18, 5, 0.2]} /><meshStandardMaterial color="#101923" /></mesh>
      <group position={[0, 5.8, -11.7]}>
        <CourtLabel label="THE QUALITY COURT" position={[0, 0, 0]} width={10} height={1.67} />
      </group>
      <CameraDirector automatic={automatic} focusPlayer={focusPlayer} />
      <OrbitControls makeDefault enabled={!automatic} target={courtCenter} enablePan={false} minDistance={8} maxDistance={36} minPolarAngle={Math.PI * 0.2} maxPolarAngle={Math.PI * 0.48} />
    </>
  );
}

export default function ArenaScene({ onUnavailable, ...props }: ArenaSceneProps) {
  const lowEffects = useSettingsStore((state) => state.lowEffects);

  return (
    <div className="arena-canvas" aria-label="Interactive 3D volleyball court">
      <Canvas
        shadows={!lowEffects}
        dpr={lowEffects ? 1 : [1, 1.5]}
        camera={{ position: [0, 5, 18], fov: 48 }}
        fallback={<p>Use Professional View to explore on this browser.</p>}
      >
        <Arena {...props} onUnavailable={onUnavailable} />
      </Canvas>
    </div>
  );
}
