// campaign-data.js — the delta: 18 reaches x 16 bends = 288 channels,
// 4 named keepers per channel (1,152), 3 medals per channel (864).
export const REACHES = ["Reed Delta","Lock Stairs","Tide Flats","Far Dock",
  "Eel Bend","Copper Sluice","Moth Causeway","Salt Pans","Heron Shallows",
  "Bell Narrows","Drowned Orchard","Lantern Cut","Mud Cathedral",
  "Toll Bridge","Fog Garden","Weir Steps","Night Market Reach","Dawn Gate"];
export const KEEPER_NAMES = ["MARA","JOSS","PIET","NOOR"];
export const CHANNELS = 288, KEEPERS = 1152, MEDALS = 864, REED_BEDS = 36;

function rng(seed){ let s = seed>>>0; return ()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }; }

// One channel: a spatial route of 5 waypoints up the water, reed beds as
// cover islands, four keeper towers whose cones sweep the route. The
// geometry is the level: the dashed route must thread reed gaps between
// cones, and the tide slides every reed edge sideways over time.
export function makeChannel(index){
  const r = rng(0x9e3779b9 ^ (index*2654435761));
  const reach = REACHES[Math.floor(index/16)%18], bend = index%16;
  const route = [];
  for(let i=0;i<5;i++) route.push({x:110+i*205+(r()*70-35), y:430-i*72+(r()*56-28)});
  route[4] = {x:920, y:150};
  const reeds = [];
  for(let i=0;i<7;i++) reeds.push({x:90+r()*850, y:130+r()*360,
    rx:52+r()*46, ry:30+r()*22, phase:r()*6.28});
  // guarantee cover on the route itself: a reed bed at waypoints 1..3
  for(let i=1;i<4;i++) reeds.push({x:route[i].x, y:route[i].y, rx:64, ry:38, phase:i});
  const keepers = KEEPER_NAMES.map((name,i)=>({
    name, x:180+i*230+(r()*60-30), y:(i%2? 150:452)+(r()*40-20),
    base:(i%2? Math.PI*0.62 : -Math.PI*0.38), sweep:0.55+r()*0.35,
    turnS:3.1+i*0.7+r()*0.8, forgetS:4+i*2.6, range:265+r()*40,
    state:"CALM", waryUntil:0, memory:null, memoryUntil:0,
  }));
  return {index, reach, bend, route, reeds, keepers,
    bankDock:{x:route[2].x, y:route[2].y+58}, farDock:{x:936,y:128},
    bell:{x:route[3].x+70, y:route[3].y-64}};
}
export const campaign = Array.from({length:CHANNELS},(_,i)=>makeChannel(i));
