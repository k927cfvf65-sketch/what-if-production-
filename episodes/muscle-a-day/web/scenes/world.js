// One instance of every set for the whole episode (ES modules are singletons).
import * as SETS from '../sets.js';
import * as CS from '../csets.js';
import * as MS from '../msets.js';
import { shrink, dress } from './rig.js';
export const KI = SETS.kitchenSet();
export const LV = SETS.livingSet();
export const SN = SETS.streetSet();
export const BR = SETS.bedroomSet();
export const DR = SETS.doctorSet();
export const FI = SETS.fieldSet();
export const CL = SETS.classroomSet();
export const NR = CS.nanaRoomSet();
export const HL = MS.hallSet();
export const PL = MS.poolSet();
export const LF = MS.liftSet();
export const FA = MS.farmSet();
// every set's copy of the kid goes back to day-0 size before each frame (frames never depend on the one before)
for (const S of [KI, LV, SN, BR, DR, FI, CL, NR, HL, PL, LF, FA]) {
  const r0 = S.reset || (() => {});
  S.reset = () => { r0(); for (const P of [...Object.values(S.people || {}), S.you]) if (P) { shrink(P); if (P._orig) dress(P, null); } };
}
export { MS };
