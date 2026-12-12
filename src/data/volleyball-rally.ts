import { courtZones } from "./court-zones";
import { ballRadius, netDepth, netHeight } from "./volleyball-physics";
import type { CourtZone, CourtZoneId } from "@/types/portfolio";

export type CourtPoint = [number, number, number];
export type TouchAction = "Receive" | "Set" | "Spike";

export interface RallyTouch {
  player: CourtZone;
  action: TouchAction;
}

export interface RallyLeg {
  from: CourtPoint;
  to: CourtPoint;
  seconds: number;
  lift: number;
  touch?: RallyTouch;
}

export const ballHome: CourtPoint = [0, 2.25, 9.6];
export const tourReadingTime = 2.5;

function clearNet(from: CourtPoint, to: CourtPoint) {
  const clearance = [-netDepth, netDepth].map((edge) => {
    const crossing = (from[2] - edge) / (from[2] - to[2]);
    const baseline = from[1] + (to[1] - from[1]) * crossing;
    return (netHeight + ballRadius + 0.12 - baseline) / (4 * crossing * (1 - crossing));
  });
  return Math.max(0.85, ...clearance);
}

export function createTour(previous?: RallyLeg): RallyLeg[] {
  const remaining = [...courtZones];
  const route: RallyLeg[] = [];
  let last: CourtZoneId | undefined = previous?.touch?.player.id;
  let from = previous?.to ?? ballHome;

  while (remaining.length > 0) {
    const options = remaining.filter((player) => player.id !== last);
    const player: CourtZone = !previous && route.length === 0
      ? remaining[0]
      : options[Math.floor(Math.random() * options.length)];
    remaining.splice(remaining.indexOf(player), 1);

    const [x, , z] = player.position;
    const crossing = Math.sign(from[2]) !== Math.sign(z);
    const action = crossing ? "Receive" : "Set";
    const to: CourtPoint = [x, crossing ? 1.05 : 2.18, z];
    route.push({ from, to, seconds: 1.45, lift: crossing ? clearNet(from, to) : 1, touch: { player, action } });
    from = to;
    last = player.id;
  }

  return route;
}

export function createRally(receiverId: CourtZoneId): RallyLeg[] {
  const receiver = courtZones.find((player) => player.id === receiverId);
  if (!receiver) return [];

  const side = Math.sign(receiver.position[2]);
  const [setter, hitter] = courtZones
    .filter((player) => player.id !== receiverId && Math.sign(player.position[2]) === side)
    .sort((first, second) => Math.abs(first.position[0]) - Math.abs(second.position[0]));
  const serve: CourtPoint = [receiver.position[0] * 0.5, 2.25, side * -9.6];
  const receive: CourtPoint = [receiver.position[0], 0.99, receiver.position[2] - side * 0.54];
  const set: CourtPoint = [setter.position[0], 2.25, setter.position[2]];
  const hit: CourtPoint = [hitter.position[0], 2.95, hitter.position[2] - side * 0.9];
  const floor: CourtPoint = [-hitter.position[0] * 0.6, ballRadius, side * -6.6];

  return [
    { from: serve, to: receive, seconds: 1.8, lift: clearNet(serve, receive), touch: { player: receiver, action: "Receive" } },
    { from: receive, to: set, seconds: 1.75, lift: 1.15, touch: { player: setter, action: "Set" } },
    { from: set, to: hit, seconds: 1.7, lift: 0.95, touch: { player: hitter, action: "Spike" } },
    { from: hit, to: floor, seconds: 0.74, lift: clearNet(hit, floor) },
  ];
}
