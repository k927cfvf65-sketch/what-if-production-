// One instance of every set for the whole episode (ES modules are singletons).
import * as SETS from '../sets.js';
export const BR = SETS.bedroomSet();
export const KI = SETS.kitchenSet();
export const CA = SETS.canteenSet();
export const CL = SETS.classroomSet();
export const SN = SETS.streetSet();
export const TB = SETS.tableSet();
export const LB = SETS.labSet();
export { CANTEEN_SEAT, DESK_SEAT } from '../sets.js';
