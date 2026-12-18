// One instance of every set for the whole episode (ES modules are singletons).
import * as SETS from '../sets.js';
export const BR = SETS.bedroomSet();
export const KI = SETS.kitchenSet();
export const LV = SETS.livingSet();
export const CL = SETS.classroomSet();
export const SN = SETS.streetSet();
export const FI = SETS.fieldSet();
export const SH = SETS.shopSet();
export const DR = SETS.doctorSet();
export const LB = SETS.labSet();
export { DESK_SEAT, SOFA_SEAT } from '../sets.js';
