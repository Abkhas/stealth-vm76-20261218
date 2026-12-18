// ferry-render.js — top-down spatial read: the whole channel on one
// screen, red-rim cones, dashed route, reed cover, WARY signs. The
// level is legible at a glance; the HUD is two chips, not a dashboard.
import { keeperAngle, CONE_HALF } from "./keeper-sight.js";
import { reedEdgeShift } from "./reed-cover.js";

export function drawChannel(ctx, ch, t, ferry, seen, msg){
  ctx.fillStyle="#0e7d86"; ctx.fillRect(0,0,1024,640);            // water
  ctx.strokeStyle="#ffffff22";
  for(let i=0;i<26;i++){ ctx.beginPath();
    ctx.moveTo((i*173+t*14)%1024, 90+(i*61)%440);
    ctx.lineTo((i*173+t*14)%1024+46, 90+(i*61)%440); ctx.stroke(); }
  ctx.fillStyle="#f2d492";                                        // banks
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(1024,0); ctx.lineTo(1024,64);
  ctx.quadraticCurveTo(512,120,0,58); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0,640); ctx.lineTo(1024,640); ctx.lineTo(1024,566);
  ctx.quadraticCurveTo(512,512,0,578); ctx.fill();
  for(const rd of ch.reeds){                                      // reed cover
    const cx=rd.x+reedEdgeShift(t,rd.phase);
    ctx.fillStyle="#37b24d"; ctx.beginPath();
    ctx.ellipse(cx,rd.y,rd.rx,rd.ry,0,0,7); ctx.fill();
    ctx.strokeStyle="#1e7a34"; ctx.lineWidth=3; ctx.stroke();
    ctx.strokeStyle="#2f9e44";
    for(let i=-3;i<=3;i++){ ctx.beginPath();
      ctx.moveTo(cx+i*13,rd.y+rd.ry*0.5); ctx.lineTo(cx+i*13+4,rd.y-rd.ry*0.7); ctx.stroke(); }
  }
  ctx.setLineDash([10,8]); ctx.strokeStyle="#ffe066"; ctx.lineWidth=4;  // route
  ctx.beginPath(); ch.route.forEach((p,i)=> i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));
  ctx.stroke(); ctx.setLineDash([]);
  ch.route.forEach((p,i)=>{ ctx.fillStyle="#fff"; ctx.beginPath();
    ctx.arc(p.x,p.y,13,0,7); ctx.fill(); ctx.fillStyle="#07332e";
    ctx.font="bold 15px sans-serif"; ctx.textAlign="center";
    ctx.fillText(i===4?"EXIT":String(i+1),p.x,p.y+5); });
  for(const k of ch.keepers){                                     // cones
    const a=keeperAngle(k,t);
    ctx.beginPath(); ctx.moveTo(k.x,k.y);
    ctx.arc(k.x,k.y,k.range,a-CONE_HALF,a+CONE_HALF); ctx.closePath();
    ctx.fillStyle= k.state==="WARY" ? "rgba(255,60,40,.34)" : "rgba(255,80,50,.26)";
    ctx.fill(); ctx.strokeStyle="#e03131"; ctx.lineWidth=4; ctx.stroke();
    ctx.fillStyle="#fff3bf"; ctx.beginPath(); ctx.arc(k.x,k.y,20,0,7); ctx.fill();
    ctx.strokeStyle="#7a4a12"; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle="#7a4a12"; ctx.font="bold 13px sans-serif"; ctx.textAlign="center";
    ctx.fillText(k.name,k.x,k.y+4);
    if(k.state==="WARY"){ ctx.fillStyle="#e03131";
      ctx.fillRect(k.x-34,k.y-52,68,24); ctx.fillStyle="#fff";
      ctx.font="bold 16px sans-serif"; ctx.fillText("WARY",k.x,k.y-35); }
  }
  // ferry: paper hull + lantern, ripple rings when poling
  ctx.strokeStyle="#ffffff88"; ctx.lineWidth=2;
  for(let i=1;i<=3;i++){ ctx.beginPath();
    ctx.ellipse(ferry.x,ferry.y,i*16,i*8,0,0,7); ctx.stroke(); }
  ctx.fillStyle="#fff8e6"; ctx.beginPath();
  ctx.moveTo(ferry.x-30,ferry.y); ctx.lineTo(ferry.x,ferry.y-15);
  ctx.lineTo(ferry.x+32,ferry.y); ctx.lineTo(ferry.x,ferry.y+15); ctx.fill();
  ctx.strokeStyle="#7a4a12"; ctx.stroke();
  ctx.fillStyle="#ffd43b"; ctx.beginPath(); ctx.arc(ferry.x,ferry.y-8,8,0,7); ctx.fill();
  // two chips only: SEEN + message
  ctx.fillStyle="#07332ecc"; ctx.fillRect(14,14,220,40);
  ctx.fillStyle= seen>70?"#ff6b6b":"#ffe066"; ctx.font="bold 22px sans-serif";
  ctx.textAlign="left"; ctx.fillText(`SEEN ${Math.round(seen)}%`,26,42);
  ctx.fillStyle="#07332ecc"; ctx.fillRect(14,592,996,36);
  ctx.fillStyle="#fff"; ctx.font="bold 18px sans-serif"; ctx.fillText(msg,26,616);
}
