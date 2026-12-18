// One instance of every set for the whole episode (ES modules are singletons).
import * as SETS from '../sets.js';
import * as SS from '../ssets.js';
export const BR = SETS.bedroomSet();
export const KI = SETS.kitchenSet();
export const LV = SETS.livingSet();
export const CL = SETS.classroomSet();
export const SN = SETS.streetSet();
export const FI = SETS.fieldSet();
export const GD = SS.gardenSet();
export const NP = SS.poleSet();
export const TW = SS.townSet();
export { DESK_SEAT, SOFA_SEAT } from '../sets.js';
export { STABLE, SHOP_POS } from '../ssets.js';
