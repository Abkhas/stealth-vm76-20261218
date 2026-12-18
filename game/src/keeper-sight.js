// keeper-sight.js — red-rim cones, WARY, HEARD NOT SEEN, memory.
// A keeper sees inside his cone unless the ferry is inside a reed bed.
// A near miss (>=70% SEEN then broken) does not bust you: he goes WARY
// for his forget timer, cone narrows and slows, and he remembers the
// channel side you vanished on. Ripples are heard, not seen: poling
// hard is heard at 170px, drifting in reeds at 30px, and a heard ripple
// turns the cone toward the sound without raising SEEN.
export const CONE_HALF = 0.42;            // radians, half-angle
export const HEAR_POLE = 170, HEAR_DRIFT = 30;
export const NEAR_MISS = 70;              // % SEEN that flips WARY

export function keeperAngle(k, t){
  const slow = k.state==="WARY" ? 0.55 : 1;
  return k.base + Math.sin(t*2*Math.PI/k.turnS*slow + k.x*0.01)*k.sweep;
}
export function inCone(k, t, x, y){
  const dx=x-k.x, dy=y-k.y, d=Math.hypot(dx,dy);
  if(d>k.range) return false;
  let a=Math.atan2(dy,dx)-keeperAngle(k,t);
  while(a>Math.PI)a-=2*Math.PI; while(a<-Math.PI)a+=2*Math.PI;
  return Math.abs(a) < CONE_HALF*(k.state==="WARY"?0.8:1);
}
export function inReeds(channel, t, x, y){
  // the tide slides every reed edge: cover itself moves ~14px
  return channel.reeds.some(rd=>{
    const cx = rd.x + Math.sin(t*0.25+rd.phase)*14;
    const dx=(x-cx)/rd.rx, dy=(y-rd.y)/rd.ry;
    return dx*dx+dy*dy < 1;
  });
}
export function seenRate(channel, t, ferry){
  if(inReeds(channel,t,ferry.x,ferry.y)) return -8.5;   // cools 82->31 in 6s
  let rate = -2.2;
  for(const k of channel.keepers)
    if(inCone(k,t,ferry.x,ferry.y)) rate = Math.max(rate, k.state==="WARY"?17:13);
  return rate;
}
export function heardBy(k, ferry, poling){
  const d = Math.hypot(ferry.x-k.x, ferry.y-k.y);
  return d < (poling?HEAR_POLE:HEAR_DRIFT);
}
export function updateKeepers(channel, t, ferry, seen, poling){
  const events=[];
  for(const k of channel.keepers){
    if(k.state==="WARY" && t>k.waryUntil){ k.state="CALM"; k.memory=null; }
    if(seen>=NEAR_MISS && !inCone(k,t,ferry.x,ferry.y) && k.state==="CALM"
       && Math.hypot(ferry.x-k.x,ferry.y-k.y)<k.range+90){
      k.state="WARY"; k.waryUntil=t+k.forgetS;
      k.memory = ferry.x<k.x ? "WEST CHANNEL" : "EAST CHANNEL";
      k.memoryUntil = t+k.forgetS;
      events.push(`${k.name} WARY — remembers ${k.memory}`);
    }
    if(heardBy(k,ferry,poling) && !inCone(k,t,ferry.x,ferry.y))
      events.push(`${k.name}: ripple — HEARD, NOT SEEN`);
  }
  return events;
}
