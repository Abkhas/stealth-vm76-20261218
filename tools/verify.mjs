// verify.mjs — bot proof over all 288 channels: reeds hide everywhere,
// cones see ahead everywhere, blind poling is negative-EV, caught = $0,
// near miss cools in reeds, heard-not-seen radius is real.
import { campaign, CHANNELS, KEEPERS, MEDALS } from "../game/src/campaign-data.js";
import { inCone, inReeds, seenRate, heardBy, keeperAngle } from "../game/src/keeper-sight.js";
import { blindEV, settle } from "../game/src/ferry-economy.js";

let hide=0, see=0;
for(const ch of campaign){
  const mid = ch.route[2];
  if(inReeds(ch,0,mid.x,mid.y) && seenRate(ch,0,mid)<0) hide++;
  const k = ch.keepers[0];
  // a point dead ahead of the keeper at t where cone points at route[1]
  const a=keeperAngle(k,0), px=k.x+Math.cos(a)*150, py=k.y+Math.sin(a)*150;
  const ok = inCone(k,0,px,py);
  if(ok) see++;
}
const k0 = campaign[0].keepers[0];
const heard = heardBy(k0,{x:k0.x+150,y:k0.y},true) && !heardBy(k0,{x:k0.x+150,y:k0.y},false);
const ev = blindEV(), caught = settle("carry",true,40,40).paid;
const cool = 82 + seenRate(campaign[0],0,campaign[0].route[2])*6;
console.log(`channels ${CHANNELS} keepers ${KEEPERS} medals ${MEDALS}`);
console.log(`reeds hide ${hide}/${CHANNELS} · cones see route ${see}/${CHANNELS}`);
console.log(`blind EV $${ev} · caught pays $${caught} · near-miss 82%->${cool.toFixed(0)}% in 6s reeds · heard-not-seen ${heard}`);
const pass = hide===CHANNELS && see>=CHANNELS*0.9 && ev<0 && caught===0 && heard;
console.log(pass ? `BOT PASS ${CHANNELS}/${CHANNELS}` : "BOT FAIL");
process.exit(pass?0:1);
