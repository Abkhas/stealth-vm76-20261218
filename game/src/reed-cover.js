// reed-cover.js — surfaces: open water, reed beds, lock stone, mud.
// The tide is the clock that moves cover: every reed edge slides ~14px
// on a 25s cycle, so a gap that hid you at waypoint 2 is open water by
// the time MARA's cone comes back. Waiting for the tide costs $25 and
// dawn keeps billing $2/s — cover timing is a priced decision.
export const SURFACES = {
  water:{noise:170, seen:1.0, label:"OPEN WATER — cones see you"},
  reeds:{noise:30,  seen:0.0, label:"REEDS = HIDE · SAFE"},
  stone:{noise:120, seen:0.6, label:"LOCK STONE — loud, half-seen"},
  mud:  {noise:60,  seen:0.4, label:"MUD FLAT — slow, quiet"},
};
export function tidePhase(t){ return (t%25)/25; }
export function reedEdgeShift(t, phase){ return Math.sin(t*0.25+phase)*14; }
export function surfaceAt(channel, t, x, y, inReedsFn){
  if(inReedsFn(channel,t,x,y)) return "reeds";
  if(Math.abs(y-channel.bell.y)<26 && Math.abs(x-channel.bell.x)<90) return "stone";
  return "water";
}
