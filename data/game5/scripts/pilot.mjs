import * as geo from '../../../src/game5/geo.js';

export function reconstruct(data) {
  const { levels, constants, tide, tracks } = data;
  const chart = data.charts[0];
  const { points, hazards, profiles, lights } = chart;
  const { T: tower, S: step, B0: buoy, B1: moved } = points;
  const labels = levels[2].data.red_labels.map(([,time]) => geo.redToTower(time,constants.red_ahead_s));
  const convert = compass => geo.c2t(compass,data.deviation_card,constants.variation_deg_E);
  const newCourse = Math.round(geo.bearing(tower,moved));
  const line = geo.onLine(tower,moved,hazards.teeth,10);
  const danger = hazards.teeth.find(tooth => tooth.id === line);
  const reading = levels[4].data;
  const earlyTide = geo.tideAt(tide,reading.time);
  const surge = reading.gauge - earlyTide;
  const shutterTide = geo.tideAt(tide,labels[3]);
  const depthReading = levels[5].data;
  const depth = depthReading.sounder - geo.tideAt(tide,depthReading.time) - surge;
  const range = geo.profileDist(profiles[newCourse].rows,depth);
  const start = geo.project(tower,newCourse,range);
  const [first,second,,around,last] = tracks.sao_nau;
  const duration = leg => geo.spanSec(...leg.t)/60;
  const advance = (origin,leg) => geo.dr(origin,convert(leg.c),leg.kn,duration(leg));
  const silent = advance(start,first);
  const shutter = advance(silent,second);
  const eta = geo.etaSeconds(shutter,danger.p,second.kn);
  const water = geo.waterOver(tide,danger.depth,geo.parseTime(labels[3])+eta,surge);
  const observations = levels[7].data;
  const group = lights.find(light => String(light.pattern) === String(observations.pattern));
  const flash = lights.find(light => light.kind === 'flash');
  const [angleA,angleB] = observations.angles.map(angle => angle+constants.variation_deg_E);
  const drift = geo.fix2(points[group.id],angleA,points[flash.id],angleB);
  const meet = advance(drift,around);
  const rowing = geo.distance(step,meet);
  const minutes = duration(tracks.thuyen_nan[0]);
  const speed = geo.speedKn(rowing,minutes);
  const limits = levels[8].data;
  const cove = advance(meet,last);
  const need = constants.draft_m + constants.margin_m;
  const rocks = Object.fromEntries(hazards.teeth.map(tooth => [`passable_${tooth.id}`,geo.passable(tide,tooth.depth,need,surge)]));
  const track = [start,silent,shutter,drift,meet,cove];
  const nearest = geo.nearestApproach(track,hazards.teeth);
  const detour = nearest > 0 && group.from === data.bible_anchors.low_light_3_1_2 && lights.some(light => light.dark_from === labels[3].slice(0,5));
  const values = [
    { bearing_deg:geo.bearing(step,tower),dist_m:geo.distance(step,tower) },
    Object.fromEntries(levels[1].data.compass.map((angle,index) => [`true_${index+1}`,convert(angle)])),
    { ...Object.fromEntries(labels.map((stamp,index) => [`tower_${index+1}`,stamp])),gap_silent_to_shutter_s:geo.spanSec(labels[1],labels[3]) },
    { bearing_TB1:newCourse,tooth:line,dist_B0B1:geo.distance(buoy,moved),bearing_B0B1:geo.bearing(buoy,moved) },
    { table_2144:earlyTide,surge,table_2347:shutterTide,real_2347:shutterTide+surge },
    { chart_depth:depth,profile_dist:range,fix:start },
    { fix:shutter,dist_to_R5:geo.distance(shutter,danger.p),eta_s:eta,water_over_R5:water,grounds:water<constants.draft_m },
    { light_A:group.id,light_B:flash.id,bearing_A:angleA,bearing_B:angleB,fix:drift,drift_m:geo.distance(shutter,drift) },
    { bearing_S_M:geo.bearing(step,meet),dist_m:rowing,speed_kn:speed,needs_sprint:speed>limits.steady && speed<=limits.sprint && minutes<=limits.maxMinutes },
    { span_min:duration(last),dist_m:geo.distance(meet,cove),fix:cove },
    { ...rocks,first_ok_R1:geo.firstOk(tide,hazards.teeth[0].depth,need,surge) },
    { nearest_approach:nearest,choice:detour && levels[11].options.find(option => option.claim==='detour')?.id },
  ];
  return {track,values};
}
