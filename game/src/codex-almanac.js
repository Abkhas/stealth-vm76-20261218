// codex-almanac.js — the keeper codex the player studies between runs.
export const CODEX = [
  ["MARA","turn 3.1s · forgets 4s","sweeps the west channel first; her cone comes back fastest"],
  ["JOSS","turn 3.8s · forgets 7s","hears ripples farthest; drift past him, never pole"],
  ["PIET","turn 4.5s · forgets 9s","goes WARY longest; one near miss closes his bend"],
  ["NOOR","turn 5.2s · forgets 12s","remembers EAST/WEST channel; decoy lanterns fool her twice"],
  ["THE TIDE","25s cycle · edge slides 14px","cover moves — a safe reed gap opens while you wait"],
  ["THE BELL","lock bell -$45","brush the lock stone and every keeper turns to the sound"],
  ["DAWN","-$2/s","the sky is the second timer; banking early is a price, not fear"],
  ["DECOY LANTERN","-$40 · floats 3.2s","every cone follows the light downstream, not you"],
];
export function codexLine(i){ const c=CODEX[i%CODEX.length]; return `${c[0]} — ${c[1]}: ${c[2]}`; }
