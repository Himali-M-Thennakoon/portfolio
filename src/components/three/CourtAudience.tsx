import { useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const seats = ["#334155", "#1e3a5f", "#334155"];
const shirts = ["#60a5fa", "#e879a7", "#fbbf24", "#2dd4bf", "#c4b5fd", "#e2e8f0"];
const skin = ["#9a5735", "#d89f74", "#ecbda0", "#653825"];
const columns = 16;
const rows = 3;
const stands = [-1, 0, 1];
const audienceSize = columns * rows * stands.length;

export default function CourtAudience({ cheering, reducedMotion, lowEffects }: {
  cheering: boolean;
  reducedMotion: boolean;
  lowEffects: boolean;
}) {
  const audience = useRef<THREE.Group>(null);
  const cheerTime = useRef(0);
  const heads = useRef<THREE.InstancedMesh>(null);
  const bodies = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!heads.current || !bodies.current) return;
    const transform = new THREE.Object3D();
    let index = 0;
    for (const side of stands) {
      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          const tier = 10.7 + row * 0.95;
          const offset = (column - (columns - 1) / 2) * 0.89;
          const x = side === 0 ? offset : side * tier;
          const y = 0.52 + row * 0.57;
          const z = side === 0 ? -tier : offset;
          transform.position.set(x, y + 0.7, z);
          transform.rotation.y = side * -Math.PI / 2;
          transform.updateMatrix();
          bodies.current.setMatrixAt(index, transform.matrix);
          bodies.current.setColorAt(index, new THREE.Color(shirts[(index * 5 + row) % shirts.length]));
          transform.position.y += 0.43;
          transform.updateMatrix();
          heads.current.setMatrixAt(index, transform.matrix);
          heads.current.setColorAt(index, new THREE.Color(skin[(index + row * 3) % skin.length]));
          index += 1;
        }
      }
    }
    heads.current.instanceMatrix.needsUpdate = true;
    bodies.current.instanceMatrix.needsUpdate = true;
    if (heads.current.instanceColor) heads.current.instanceColor.needsUpdate = true;
    if (bodies.current.instanceColor) bodies.current.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ clock }, delta) => {
    if (!audience.current) return;
    cheerTime.current = cheering ? cheerTime.current + delta : 0;
    const lift = cheering && cheerTime.current < 0.9 && !reducedMotion && !lowEffects
      ? Math.abs(Math.sin(clock.elapsedTime * 10)) * 0.16
      : 0;
    audience.current.position.y = THREE.MathUtils.damp(audience.current.position.y, lift, 14, delta);
  });

  return (
    <>
      {stands.flatMap((side) => seats.map((color, row) => {
        const tier = 10.7 + row * 0.95;
        const height = 0.52 + row * 0.57;
        const position: [number, number, number] = side === 0
          ? [0, height / 2, -tier]
          : [side * tier, height / 2, 0];
        return (
          <mesh key={`${side}-${row}`} position={position} rotation-y={side === 0 ? Math.PI / 2 : 0}>
            <boxGeometry args={[0.92, height, 15]} />
            <meshStandardMaterial color={color} />
          </mesh>
        );
      }))}
      <group ref={audience}>
        <instancedMesh ref={bodies} args={[undefined, undefined, audienceSize]}>
          <boxGeometry args={[0.47, 0.53, 0.36]} />
          <meshStandardMaterial />
        </instancedMesh>
        <instancedMesh ref={heads} args={[undefined, undefined, audienceSize]}>
          <sphereGeometry args={[0.19, 8, 6]} />
          <meshStandardMaterial />
        </instancedMesh>
      </group>
    </>
  );
}
