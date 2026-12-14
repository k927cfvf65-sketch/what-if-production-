// One instance of every set for the whole episode (ES modules are singletons).
import * as SETS from '../sets.js';
export const BR = SETS.bedroomSet();
export const KI = SETS.kitchenSet();
export const CA = SETS.canteenSet();
export const CL = SETS.classroomSet();
export const LV = SETS.livingSet();
export const ST = SETS.stageSet();
export const SN = SETS.streetSet();
export const TP = SETS.tipSet();
export const DM = SETS.dormSet();
export const DR = SETS.doctorSet();
export const TB = SETS.tableSet();
export { CANTEEN_SEAT, DESK_SEAT, SOFA_SEAT } from '../sets.js';
