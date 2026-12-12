import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as T from "three";

// Cache only the stadium. Benches, players, ball and net share live depth testing.
export function CourtBackdrop({
  enabled,
  children,
  live,
  revision,
}: {
  enabled: boolean;
  children: ReactNode;
  live: ReactNode;
  revision: object;
}) {
  const arena = useRef<T.Group>(null);
  const action = useRef<T.Group>(null);
  const { get, gl, camera, size } = useThree();
  const buffer = useMemo(
    () =>
      new T.WebGLRenderTarget(1, 1, {
        colorSpace: T.SRGBColorSpace,
        depthBuffer: true,
      }),
    [],
  );
  const view = useMemo(() => new T.Matrix4(), []);
  const dimensions = useMemo(() => new T.Vector2(), []);
  const stable = useRef(0);
  useLayoutEffect(() => {
    const backdrop = arena.current!;
    const scene = get().scene;
    const original = scene.background;
    stable.current = 0;
    return () => {
      backdrop.visible = true;
      scene.background = original;
      buffer.dispose();
    };
  }, [get, buffer, enabled, revision, size.width, size.height]);
  useFrame(({ scene }) => {
    if (!enabled) return;
    const backdrop = arena.current!;
    camera.updateMatrixWorld();
    const moving = !view.equals(camera.matrixWorld);
    view.copy(camera.matrixWorld);
    gl.getDrawingBufferSize(dimensions);
    if (moving) stable.current = 0;
    if (
      !backdrop.visible &&
      !moving &&
      dimensions.x === buffer.width &&
      dimensions.y === buffer.height
    )
      return;
    if (!backdrop.visible) {
      backdrop.visible = true;
      scene.background = background.current;
    }
    if (moving || ++stable.current < 5) return;
    background.current = scene.background;
    buffer.setSize(dimensions.x, dimensions.y);
    const previous = gl.getRenderTarget();
    action.current!.visible = false;
    try {
      gl.setRenderTarget(buffer);
      gl.render(scene, camera);
    } finally {
      gl.setRenderTarget(previous);
      action.current!.visible = true;
    }
    scene.background = buffer.texture;
    backdrop.visible = false;
  });
  const background = useRef<T.Scene["background"]>(null);
  return (
    <>
      <group ref={arena}>{children}</group>
      <group ref={action}>{live}</group>
    </>
  );
}
