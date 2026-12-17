import * as G from '../src/game5/geo.js';
import charts from '../data/game5/charts.json' with { type: 'json' };

const P = charts.charts[0].points;
export const PLAN = [
  ['G5-01', { values: { bearing_deg: 52, dist_m: 114 } }],
  ['G5-02', { values: { true_1: 105, true_2: 141, true_3: 200 } }],
  ['G5-03', { values: { tower_1: '23:30:00', tower_2: '23:43:00', tower_3: '23:45:00', tower_4: '23:47:00', tower_5: '00:12:56', gap_silent_to_shutter_s: 240 } }],
  ['G5-05', { values: { table_2144: 2.28, surge: 0.4, table_2347: 3.27, real_2347: 3.67 } }],
  ['G5-04', { values: { bearing_TB1: 285, tooth: 'R5', dist_B0B1: 75, bearing_B0B1: 235 } }],
  ['G5-06', { plots: [{ from: 'T', bearing: 285, dist: 1100 }], values: { chart_depth: 24.95, profile_dist: 1098 } }],
  ['G5-07', { plots: [{ from: 'F43', bearing: 105, dist: 2 * G.KN * 4 }], values: { dist_to_R5: 173, eta_s: 168, water_over_R5: 2.18, grounds: true } }],
  ['G5-08', { plots: [{ point: G.fix2(P.S, 100, P.B1, 76) }], values: { light_A: 'S', light_B: 'B1', bearing_A: 100, bearing_B: 76, drift_m: 129 } }],
  ['G5-09', { values: { bearing_S_M: 239.4, dist_m: 281, speed_kn: 1.82, needs_sprint: true } }],
  ['G5-10', { plots: [{ from: 'M', bearing: 200, dist: 2 * G.KN * 14.9333 }], values: { span_min: 14.93, dist_m: 922 } }],
  ['G5-11', { values: { passable_R1: true, passable_R2: false, passable_R3: false, passable_R4: false, passable_R5: false, first_ok_R1: '21:46' } }],
  ['G5-12', { values: { nearest_approach: 109, choice: 'C' } }],
];
