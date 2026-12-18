// main.js — THE PAPER FERRY. Pole the route reed to reed; bank $300
// unseen at the reed dock or carry $620 to the far dock, caught = $0.
import { makeChannel, CHANNELS } from "./campaign-data.js";
import { seenRate, updateKeepers, inReeds } from "./keeper-sight.js";
import { BANK, CARRY, DECOY_COST, TIDE_WAIT_COST, settle, medalsFor } from "./ferry-economy.js";
import { drawChannel } from "./ferry-render.js";
import { codexLine } from "./codex-almanac.js";

const ctx = document.getElementById("c").getContext("2d");
let chIdx = 0, ch, ferry, seen, seenPeak, t, t0, spent, over, msg, decoy;
const keys = {};
addEventListener("keydown", e=>{ keys[e.key.toLowerCase()]=true;
  if(e.key==="1") finish("bank"); if(e.key==="4") finish("carry");
  if(e.key==="2" && !over){ spent+=DECOY_COST; decoy={x:ferry.x,y:ferry.y,until:t+3.2};
    msg=`Decoy lantern -$${DECOY_COST} — every cone follows the light`; }
  if(e.key==="3" && !over){ spent+=TIDE_WAIT_COST; t+=6;
    msg=`Waited for tide -$${TIDE_WAIT_COST} — reed edge moved, gap reopened`; }
  if(e.key.toLowerCase()==="n"){ chIdx=(chIdx+1)%CHANNELS; start(); }
  if(e.key.toLowerCase()==="r") start();
});
addEventListener("keyup", e=> keys[e.key.toLowerCase()]=false);

function start(){
  ch = makeChannel(chIdx);
  ferry = {x:ch.route[0].x, y:ch.route[0].y};
  seen=0; seenPeak=0; t=0; t0=performance.now(); spent=0; over=false; decoy=null;
  msg = `Channel ${chIdx+1}/288 ${ch.reach} — BANK $${BANK} unseen · CARRY $${CARRY} caught = lose all`;
}
function finish(choice){
  if(over) return;
  const atDock = choice==="bank"
    ? Math.hypot(ferry.x-ch.bankDock.x,ferry.y-ch.bankDock.y)<90
    : Math.hypot(ferry.x-ch.farDock.x,ferry.y-ch.farDock.y)<90;
  if(!atDock){ msg = choice==="bank" ? "Reach the reed dock (waypoint 3) to bank"
                                     : "Reach the far dock EXIT to carry"; return; }
  over=true;
  const s = settle(choice,false,t,spent);
  msg = `${s.note} → $${s.paid} · medals ${medalsFor(s.paid,seenPeak,t)}/3 · N next channel`;
}
let last = performance.now();
function frame(now){
  const dt = Math.min(0.05,(now-last)/1000); last=now;
  if(!over){
    t += dt;
    const drift = keys["shift"];
    const sp = drift? 62 : 148;                    // pole fast+heard, drift slow+silent
    let mx=0,my=0;
    if(keys["a"]||keys["arrowleft"])mx-=1; if(keys["d"]||keys["arrowright"])mx+=1;
    if(keys["w"]||keys["arrowup"])my-=1; if(keys["s"]||keys["arrowdown"])my+=1;
    const poling = (mx||my) && !drift;
    ferry.x = Math.max(24,Math.min(1000,ferry.x+mx*sp*dt));
    ferry.y = Math.max(80,Math.min(560,ferry.y+my*sp*dt));
    if(decoy && t<decoy.until) decoy.x -= 40*dt;   // floats downstream
    const ev = updateKeepers(ch,t,decoy&&t<decoy.until?decoy:ferry,seen,poling);
    if(ev.length) msg = ev[0];
    seen = Math.max(0,Math.min(100, seen + seenRate(ch,t,ferry)*dt));
    seenPeak = Math.max(seenPeak,seen);
    if(inReeds(ch,t,ferry.x,ferry.y) && seen>1)
      msg = `In reeds — SEEN cooling ${Math.round(seen)}% · REEDS = HIDE · SAFE`;
    if(seen>=100){ over=true; msg = settle("carry",true,t,spent).note+" · R retry"; }
    if(Math.floor(t)%9===0 && dt>0 && Math.random()<dt*0.4) msg = codexLine(Math.floor(t/9));
  }
  drawChannel(ctx,ch,t,ferry,seen,msg);
  requestAnimationFrame(frame);
}
start(); requestAnimationFrame(frame);
