import Portrait from "./Portrait";
import { Box, Sign, type Props } from "./ArenaScene";
import { RoundedBox } from "@react-three/drei";
const oak = "#ab7650",
  ink = "#122335",
  steel = "#344655",
  gold = "#e8ae56";
function Desk() {
  return (
    <group position={[-3.21, 0, 0.48]}>
      <Box p={[0, 1.04, 0]} s={[3.55, 0.14, 1.27]} c={oak} />
      {[-1, 1].map((k) => (
        <Box key={k} p={[k * 1.57, 0.5, 0]} s={[0.12, 1, 0.97]} c={ink} />
      ))}
      <Box p={[0.25, 0.71, 1.11]} s={[1, 0.14, 0.86]} c={ink} />
      <RoundedBox
        args={[1, 0.96, 0.18]}
        position={[0.25, 1.16, 1.52]}
        radius={0.08}
      >
        <meshStandardMaterial color={steel} />
      </RoundedBox>
      <Box p={[0.25, 0.33, 1.11]} s={[0.13, 0.67, 0.13]} c={steel} />
      <Box p={[0.25, 0.055, 1.11]} s={[0.9, 0.08, 0.83]} c={ink} />
    </group>
  );
}
function Frame({ title, index }: { title: string; index: number }) {
  return (
    <group
      position={[
        2.95 + (index % 2) * 1.47,
        3.46 - Math.floor(index / 2) * 1.19,
        0.02,
      ]}
    >
      <Box p={[0, 0, 0]} s={[1.32, 1.03, 0.09]} c={oak} />
      <Box p={[0, 0, 0.06]} s={[1.21, 0.92, 0.035]} c="#f8f0d9" />
      <Sign
        text={title.split(" — ")[0]}
        p={[0, 0.2, 0.083]}
        width={1.12}
        height={0.17}
      />
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          p={[0, 0.025 - i * 0.069, 0.085]}
          s={[0.73 - i * 0.09, 0.014, 0.012]}
          c={steel}
        />
      ))}
      <mesh position={[0.32, -0.26, 0.1]}>
        <circleGeometry args={[0.105, 18]} />
        <meshStandardMaterial color={gold} metalness={0.42} />
      </mesh>
    </group>
  );
}
export default function Room({ data, pick }: Props) {
  const p = data.profile,
    a = data.settings.arena;
  return (
    <group>
      <Box p={[0, 2.7, -0.25]} s={[14, 6, 0.38]} c="#253748" />
      <Box p={[0, 5.26, 3]} s={[14, 0.3, 9]} c={ink} />
      <Box p={[0, -0.14, 5]} s={[16, 0.26, 18]} c="#493729" />
      {Array.from({ length: 32 }, (_, i) => (
        <Box
          key={i}
          p={[-6.2 + i * 0.4, 0, 4]}
          s={[0.394, 0.025, 10]}
          c={["#865c45", "#966a49", "#90644b"][i % 3]}
        />
      ))}
      {[-1, 1].map((k) => (
        <group key={k}>
          <Box p={[k * 5.7, 2.55, 3]} s={[0.2, 5.2, 7]} c="#263340" />
          <Box p={[k * 3.45, 4.79, 0]} s={[4.1, 0.045, 0.14]} c="#ffedb9" lit />
          <Box p={[k * 3.5, 0.11, 0]} s={[4, 0.21, 0.14]} c={ink} />
          <pointLight
            position={[k * 3.1, 3.97, 1.1]}
            color="#ffe1aa"
            intensity={6}
            distance={5}
          />
        </group>
      ))}
      <group
        onClick={(e) => {
          e.stopPropagation();
          pick(0);
        }}
      >
        {p.photo && <Portrait src={p.photo} key={p.photo} />}
        {Array.from({ length: 19 }, (_, i) => (
          <Box
            key={i}
            p={[(i - 9) * 0.14, 2.5, 0]}
            s={[0.112, 5, 0.13]}
            c={oak}
          />
        ))}
        <Box p={[0, 2.67, 0.14]} s={[2.14, 2.75, 0.18]} c={ink} />
        <Sign text={p.name} p={[0, 4.39, 0.21]} width={3.27} height={0.49} />
        <Sign text={p.title} p={[0, 1.04, 0.22]} width={2.39} height={0.32} />
        <pointLight position={[0, 3.87, 1.23]} intensity={4} color="#fff4da" />
        <RoundedBox
          args={[1.17, 1.66, 0.17]}
          radius={0.075}
          position={[0, 2.69, 0.33]}
        >
          <meshStandardMaterial color={a.home} />
        </RoundedBox>
        {[-1, 1].map((k) => (
          <group key={k}>
            <group position={[k * 0.708, 3.18, 0.335]} rotation-z={k * 0.98}>
              <Box p={[0, 0, 0]} s={[0.5, 0.58, 0.15]} c={a.home} />
              <Box p={[0, -0.27, 0]} s={[0.5, 0.06, 0.16]} c="white" />
            </group>
            <Box p={[k * 0.52, 2.42, 0.425]} s={[0.05, 1.08, 0.02]} c={gold} />
          </group>
        ))}
        <mesh position={[0, 3.52, 0.43]}>
          <circleGeometry args={[0.23, 24, Math.PI, Math.PI]} />
          <meshStandardMaterial color={ink} />
        </mesh>
        <Sign text={a.jersey} width={0.97} height={0.22} p={[0, 3.08, 0.44]} />
        {a.number && (
          <Sign text={a.number} width={0.53} height={0.61} p={[0, 2.5, 0.44]} />
        )}
      </group>
      <Desk />
      <group
        onClick={(e) => {
          e.stopPropagation();
          pick(1);
        }}
      >
        <Box p={[p.photo ? -4.2 : -3.59, 2.81, 0.23]} s={[p.photo ? 1.75 : 2.95, 0.1, 0.58]} c={oak} />
        {Array.from({ length: p.photo ? 10 : 11 }, (_, i) => (
          <Box
            key={i}
            p={[-4.82 + i * 0.14, 3.11 + (i % 3) * 0.05, 0.21]}
            s={[0.124, 0.5 + (i % 3) * 0.1, 0.35]}
            c={[gold, "#41768c", ink, "#d08861", "#ededcd"][i % 5]}
          />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Box
            key={i}
            p={[-4.28, 1.18 + i * 0.105, 0.5]}
            s={[0.77, 0.097, 0.51]}
            c={[ink, gold, steel, "#ded5c5"][i]}
          />
        ))}
        <Sign
          text="Education"
          p={[-4.14, 2.54, 0.21]}
          width={1.69}
          height={0.31}
        />
      </group>
      <group
        position={[-2.63, 1.14, 0.33]}
        onClick={(e) => {
          e.stopPropagation();
          pick(2);
        }}
      >
        <Box p={[0, 0.44, 0]} s={[1.37, 0.86, 0.1]} c={ink} />
        <Box p={[0, 0, 0.42]} s={[1.37, 0.064, 0.87]} c={steel} />
        <Box p={[0, 0.44, 0.055]} s={[1.26, 0.74, 0.01]} c="#092b42" lit />
        <Sign text="Experience" p={[0, 0.6, 0.07]} width={1.18} height={0.23} />
        {[0, 1, 2].map((i) => (
          <Box
            key={i}
            p={[-0.11, 0.39 - i * 0.09, 0.068]}
            s={[0.75 - i * 0.12, 0.025, 0.012]}
            c={i === 0 ? "#efb963" : "#88bad4"}
            lit
          />
        ))}
      </group>
      <group
        onClick={(e) => {
          e.stopPropagation();
          pick(3);
        }}
      >
        {p.certifications.slice(0, 4).map((v, i) => (
          <Frame key={i} title={v} index={i} />
        ))}
        <Sign
          text="Certifications"
          p={[3.65, 4.34, 0.11]}
          width={2.45}
          height={0.34}
        />
      </group>
      <group
        onClick={(e) => {
          e.stopPropagation();
          pick(4);
        }}
      >
        <Box p={[3.26, 0.63, 0.79]} s={[3.86, 0.14, 1.13]} c={oak} />
        {[1.58, 4.91].map((x) => (
          <Box key={x} p={[x, 0.31, 0.79]} s={[0.15, 0.61, 1]} c={ink} />
        ))}
        <RoundedBox
          args={[1.57, 0.69, 0.78]}
          radius={0.17}
          position={[3.91, 1.05, 0.73]}
        >
          <meshStandardMaterial color={ink} />
        </RoundedBox>
        {[-1, 1].map((k) => (
          <group key={k}>
            <Box
              p={[3.91 + k * 0.46, 1.07, 1.12]}
              s={[0.1, 0.62, 0.04]}
              c={steel}
            />
            <RoundedBox
              args={[0.35, 0.26, 0.79]}
              radius={0.09}
              position={[2.48 + k * 0.215, 0.16, 1.25]}
            >
              <meshStandardMaterial color="white" />
            </RoundedBox>
          </group>
        ))}
        <Sign text="Skills" width={0.8} height={0.27} p={[3.91, 1.04, 1.14]} />
        <group position={[2.28, 1.1, 0.79]} rotation-z={0.67}>
          <mesh>
            <sphereGeometry args={[0.4, 32, 20]} />
            <meshStandardMaterial color="#ffd042" />
          </mesh>
          {[-1, 1].map((k) => (
            <mesh key={k} rotation-x={Math.PI / 2} position-y={k * 0.168}>
              <torusGeometry args={[0.325, 0.084, 12, 32]} />
              <meshStandardMaterial color={k > 0 ? "white" : "#1349ab"} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
