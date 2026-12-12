import type { CourtPoint, RallyLeg } from "./volleyball-rally";

export const gravity = 9.81;
export const ballRadius = 0.17;
export const netHeight = 2.43;
export const netDepth = ballRadius + 0.025;

export interface FreeBall {
  position: CourtPoint;
  velocity: CourtPoint;
}

export function sampleFlight(leg: RallyLeg, progress: number): FreeBall {
  const time = Math.sqrt(8 * leg.lift / gravity);
  const t = progress * time;
  const vx = (leg.to[0] - leg.from[0]) / time;
  const vz = (leg.to[2] - leg.from[2]) / time;
  const vy = (leg.to[1] - leg.from[1]) / time + gravity * time / 2;
  return {
    position: [leg.from[0] + vx * t, leg.from[1] + vy * t - gravity * t * t / 2, leg.from[2] + vz * t],
    velocity: [vx, vy - gravity * t, vz],
  };
}

export function crossesNet(before: CourtPoint, after: CourtPoint) {
  const minimum: CourtPoint = [-9 - ballRadius, 1.45 - ballRadius, -netDepth];
  const maximum: CourtPoint = [9 + ballRadius, netHeight + ballRadius, netDepth];
  let entry = 0;
  let exit = 1;

  for (let axis = 0; axis < 3; axis += 1) {
    const distance = after[axis] - before[axis];
    if (Math.abs(distance) < 1e-8) {
      if (before[axis] < minimum[axis] || before[axis] > maximum[axis]) return false;
      continue;
    }
    const a = (minimum[axis] - before[axis]) / distance;
    const b = (maximum[axis] - before[axis]) / distance;
    entry = Math.max(entry, Math.min(a, b));
    exit = Math.min(exit, Math.max(a, b));
    if (entry > exit) return false;
  }

  return true;
}

export function stepFreeBall(ball: FreeBall, seconds: number) {
  const [x, y, z] = ball.position;
  const [vx, vy, vz] = ball.velocity;
  const nextY = y + vy * seconds - gravity * seconds * seconds / 2;
  const nextVelocityY = vy - gravity * seconds;
  const floorContact = nextY <= ballRadius && nextVelocityY < 0;
  const vertical = floorContact && nextVelocityY < -0.7 ? -nextVelocityY * 0.48 : floorContact ? 0 : nextVelocityY;
  const grip = floorContact ? Math.exp(-(vertical ? 28 : 5.5) * seconds) : 1;
  ball.position = [x + vx * seconds, Math.max(ballRadius, nextY), z + vz * seconds];
  ball.velocity = [vx * grip, vertical, vz * grip];
  return floorContact;
}
