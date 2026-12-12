import { useEffect, useState } from "react";
import { SRGBColorSpace, Texture, TextureLoader } from "three";

export default function Portrait({ src }: { src: string }) {
  const [image, setImage] = useState<Texture | null>(null);

  useEffect(() => {
    let active = true;
    const texture = new TextureLoader().load(src, (map) => {
      if (!active) return;
      map.colorSpace = SRGBColorSpace;
      setImage(map);
    }, undefined, () => { if (active) setImage(null); });
    return () => {
      active = false;
      texture.dispose();
    };
  }, [src]);

  if (!image) return null;
  const { width, height } = image.image as HTMLImageElement;
  const scale = Math.min(1.45 / width, 1.96 / height);
  const w = width * scale;
  const h = height * scale;
  return (
    <group position={[-2.35, 3.15, 0.06]}>
      <mesh>
        <boxGeometry args={[w + 0.27, h + 0.27, 0.15]} />
        <meshStandardMaterial color="#b47e49" />
      </mesh>
      <mesh position-z={0.08}>
        <planeGeometry args={[w + 0.14, h + 0.14]} />
        <meshBasicMaterial color="#fff1d9" />
      </mesh>
      <mesh position-z={0.09}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={image} toneMapped={false} />
      </mesh>
    </group>
  );
}