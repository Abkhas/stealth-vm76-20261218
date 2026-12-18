// ferry-economy.js — every verb is priced; blind poling is negative-EV.
// Bank $300 at the reed dock halfway up, or carry the full $620 to the
// far dock and lose ALL of it if a cone fills. The decoy lantern and
// the tide wait are real purchases of safety, not free buttons.
export const BANK = 300, CARRY = 620, DECOY_COST = 40, BELL_COST = 45;
export const DAWN_PER_S = 2, TIDE_WAIT_COST = 25;
export const BLIND_EV = -413;   // E[poling blind through a live cone]

export function blindEV(pSeen=0.78){
  // caught pays $0 and loses the cargo; unseen keeps the carry margin
  return Math.round((1-pSeen)*(CARRY-BANK) - pSeen*CARRY);
}
export function settle(choice, caught, seconds, spent){
  if(caught) return {paid:0, note:"CAUGHT — lose all, $0"};
  const gross = choice==="carry" ? CARRY : BANK;
  const dawn = Math.round(seconds*DAWN_PER_S);
  return {paid:Math.max(0,gross-dawn-spent),
    note:`${choice.toUpperCase()} $${gross} - dawn $${dawn} - spent $${spent}`};
}
export function medalsFor(paid, seenPeak, seconds){
  let m=0;
  if(paid>=BANK) m++;
  if(seenPeak<NEAR_MISS_MEDAL) m++;
  if(seconds<75) m++;
  return m;                       // 3 per channel x 288 = 864 medals
}
const NEAR_MISS_MEDAL = 70;
