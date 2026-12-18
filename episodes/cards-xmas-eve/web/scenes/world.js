// One instance of every set for the whole episode (ES modules are singletons).
import * as SETS from '../sets.js';
import * as CS from '../csets.js';
export const SM = CS.supermarketSet();
export const HS = CS.highStreetSet();
export const RP = CS.retailParkSet();
export const NR = CS.nanaRoomSet();
export const PB = CS.pubSet();
export const KI = SETS.kitchenSet();
export const LV = SETS.livingSet();
export const SN = SETS.streetSet();
export const SH = SETS.shopSet();
export const BR = SETS.bedroomSet();
export { TILL_X, ATM_POS, queueSlot, RP as RPP, WARD, shopper, carMesh } from '../csets.js';
