import * as T from "three";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { playCourtSound } from "./court-sound";
import type { ArenaSettings } from "@/data/model";

const formation = [
  [-9.3, -1],
  [-5, 2],
  [-2, -1],
  [-1, 2],
  [-1, -2],
  [-5, -2],
  [8, 1],
  [5, -1],
  [2, 1],
  [1, -2],
  [1, 2],
  [5, 2],
];
// Time, player, contact height, arc to next contact
const contacts = [
  [0, 0, 2.3, 2],
  [1.9, 7, 1.15, 2],
  [3.15, 8, 2.2, 1.5],
  [4.4, 9, 2.94, 0.33],
  [5.15, 5, 1.15, 2],
  [6.5, 2, 2.2, 1.55],
  [7.75, 3, 2.95, 0.32],
  [8.65, 11, 0.13, 0],
];
function point([, id, y]: number[]) {
  const [x, z] = formation[id];
  return new T.Vector3(x - Math.sign(x) * 0.37, y, z);
}
const endpoints = contacts.map(point);
function athlete(id: number, kit: string) {
  const root = new T.Group(),
    skin = ["#9d6043", "#d29971", "#854c36", "#b97950"][id % 4],
    dark = "#101d30";
  const parts: { node: T.Object3D; color: T.Color }[] = [];
  function part(
    parent: T.Object3D,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    // Bones drive lightweight transform nodes. Only the two batches are rendered.
    const node = new T.Object3D();
    node.position.set(x, y, z);
    node.scale.set(w, h, d);
    node.updateMatrix();
    node.matrixAutoUpdate = false;
    parent.add(node);
    parts.push({ node, color: new T.Color(c) });
  }
  function joint(parent: T.Object3D, x: number, y: number) {
    const j = new T.Bone();
    j.position.set(x, y, 0);
    parent.add(j);
    return j;
  }
  const hips = joint(root, 0, 0.9),
    body = joint(hips, 0, 0);
  part(body, kit, 0, 0.31, 0, 0.24, 0.39, 0.16);
  part(body, skin, 0, 0.79, 0, 0.125, 0.165, 0.134);
  part(body, dark, 0, 0.874, -0.025, 0.138, 0.116, 0.14);
  part(body, dark, 0, 0.79, -0.17, 0.086, 0.112, 0.1);
  part(hips, dark, 0, 0.015, 0, 0.225, 0.16, 0.16);
  const limbs = [-1, 1].map((k) => {
    const arm = joint(body, k * 0.21, 0.52),
      elbow = joint(arm, 0, -0.31);
    part(arm, skin, 0, -0.15, 0, 0.071, 0.2, 0.074);
    part(elbow, skin, 0, -0.155, 0, 0.056, 0.189, 0.063);
    part(elbow, skin, 0, -0.36, 0.008, 0.059, 0.092, 0.047);
    const thigh = joint(hips, k * 0.128, 0),
      knee = joint(thigh, 0, -0.425);
    part(thigh, skin, 0, -0.225, 0, 0.095, 0.256, 0.108);
    part(thigh, dark, 0, -0.09, 0, 0.126, 0.18, 0.132);
    part(knee, skin, 0, -0.19, 0, 0.067, 0.22, 0.077);
    part(knee, dark, 0, 0, 0, 0.09, 0.1, 0.09);
    part(knee, "white", 0, -0.39, 0.063, 0.091, 0.072, 0.157);
    return { arm, elbow, thigh, knee, k };
  });
  const shadow = new T.Object3D();
  shadow.position.y = 0.015;
  shadow.scale.set(0.36, 0.009, 0.52);
  root.add(shadow);
  const [x, z] = formation[id];
  root.rotation.y = (-Math.sign(x) * Math.PI) / 2;
  return {
    root,
    parts,
    shadow,
    pose(t: number) {
      const step = Math.sin(t * 3 + id);
      const cue = contacts.find((c) => c[1] === id);
      const block = id === 4 ? 4.4 : id === 10 ? 7.75 : -10;
      const at = cue?.[0] ?? block;
      const delta = t - at;
      const near = Math.max(0, 1 - Math.abs(delta) / 0.68);
      const jump =
        id === 3 || id === 9 || block > 0
          ? Math.max(0, 1 - (delta / 0.37) ** 2)
          : 0;
      const celebrate =
        t > 8.8 && x < 0 ? Math.sin((Math.PI * (t - 8.8)) / 1.7) : 0;
      const pass = id === 5 || id === 7;
      const bend = 0.32 + 0.09 * step + (pass ? 0.46 : 0) * near - 0.23 * jump;
      root.position.set(
        x + 0.34 * step * (1 - near),
        0,
        z + 0.34 * Math.cos(id + t * 2) * (1 - near),
      );
      hips.position.y =
        0.075 + 0.825 * Math.cos(bend) + jump * 0.79 + 0.11 * celebrate;
      body.rotation.x = 0.23 - 0.3 * near;
      for (const { arm, elbow, thigh, knee, k } of limbs) {
        thigh.rotation.x = -bend + k * step * 0.09;
        knee.rotation.x = 2 * bend;
        arm.rotation.x =
          -0.74 +
          step * k * 0.12 -
          near * (pass ? 0.56 : jump && k < 0 && block < 0 ? 0.66 : 1.91) -
          celebrate * 2.03;
        arm.rotation.z = k * (0.17 - 0.32 * near + 0.44 * celebrate);
        elbow.rotation.x = -0.84 * (1 - near) - near * 0.19;
      }
    },
  };
}
export default function Match({
  arena,
  speed,
  sound,
}: {
  arena: ArenaSettings;
  speed: number;
  sound: boolean;
}) {
  const players = useMemo(
    () => formation.map((_, i) => athlete(i, i < 6 ? arena.home : arena.away)),
    [arena.home, arena.away],
  );
  const bodies = useRef<T.InstancedMesh>(null);
  const shadows = useRef<T.InstancedMesh>(null);
  const count = players.reduce((total, p) => total + p.parts.length, 0);
  useLayoutEffect(() => {
    const batch = bodies.current!;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    shadows.current!.instanceMatrix.setUsage(T.DynamicDrawUsage);
    let index = 0;
    for (const player of players)
      for (const part of player.parts) batch.setColorAt(index++, part.color);
    batch.instanceColor!.needsUpdate = true;
  }, [players]);
  const time = useRef(0),
    previous = useRef(-1),
    ball = useRef<T.Group>(null);
  useFrame((_, dt) => {
    const t = (time.current =
      (time.current + Math.min(dt, 0.065) * speed) % 10.5);
    let index = 0;
    for (let j = 0; j < players.length; j++) {
      const player = players[j];
      player.pose(t);
      player.root.updateMatrixWorld();
      for (const part of player.parts)
        bodies.current!.setMatrixAt(index++, part.node.matrixWorld);
      shadows.current!.setMatrixAt(j, player.shadow.matrixWorld);
    }
    bodies.current!.instanceMatrix.needsUpdate = true;
    shadows.current!.instanceMatrix.needsUpdate = true;
    const i = contacts.findLastIndex((c) => c[0] <= t);
    if (previous.current !== i && sound && speed)
      playCourtSound(i === 7 ? "applause" : i === 0 ? "serve" : "receive");
    previous.current = i;
    const a = contacts[i],
      b = contacts[i + 1];
    const u = b ? (t - a[0]) / (b[0] - a[0]) : 0;
    ball
      .current!.position.copy(endpoints[i])
      .lerp(endpoints[i + 1] ?? endpoints[i], u);
    ball.current!.position.y += 4 * a[3] * u * (1 - u);
    ball.current!.rotation.z = t * 7;
  });
  return (
    <>
      <instancedMesh
        ref={bodies}
        args={[undefined, undefined, count]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial />
      </instancedMesh>
      <instancedMesh
        ref={shadows}
        args={[undefined, undefined, players.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 12, 4]} />
        <meshBasicMaterial
          color="#161b28"
          transparent
          opacity={0.29}
          depthWrite={false}
        />
      </instancedMesh>
      <group ref={ball}>
        <mesh>
          <sphereGeometry args={[0.13, 16, 12]} />
          <meshStandardMaterial color="#ffcf36" />
        </mesh>
        {[-1, 1].map((k) => (
          <mesh key={k} position-y={0.055 * k} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.11, 0.024, 8, 24]} />
            <meshStandardMaterial color={k === 1 ? "white" : "#1555aa"} />
          </mesh>
        ))}
      </group>
    </>
  );
}
