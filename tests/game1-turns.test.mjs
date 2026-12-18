import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cases } from '../src/game1/game.js';
import { turns, audience, layerError } from '../src/game1/turns.js';
import { route, settings } from './game1-route.mjs';
import { route as second, settings as instruments } from './game1-route2.mjs';

for (const [key, game] of Object.entries(cases)) {
  test(`${key}: mô phỏng tìm dấu, đối chiếu, ký, 5 đến 8 phút mỗi phát hiện`, () => {
    let state = game.play(game.fresh(), { type:'start' });
    const send = (type, params) => { state = game.play(state, { type, ...params }); };
    const routeBook = key === 'lam-dao' ? route : second;
    const minutes = [];
    for (const [index, focus] of game.dossier.focuses.entries()) {
      const { threads, answer } = routeBook[index];
      let seconds = 0;
      const ids = new Set([...focus.evidence.flat(2), ...focus.overlays.flatMap(name => game.dossier.overlays[name].points)]);
      for (const id of ids) {
        if (!game.points.has(id) || state.opened.includes(id)) continue;
        seconds += 15;
        for (const action of game.points.get(id).point.actions) {
          send('act', { id, action });
          seconds += 4;
        }
      }
      for (const name of focus.overlays) {
        const { shift, ...value } = settings[name] ?? instruments[name];
        if (shift != null) send('shift', { value:shift });
        send('tune', { name, value });
        send('check', { name });
        assert.ok(state.proofs[name], name);
        assert.ok(layerError(name,game.dossier.overlays[name],{}));
        seconds += 35;
      }
      for (const value of threads) { send('thread', { value }); seconds += 35; }
      for (const [name,value] of Object.entries(answer)) { send('answer', { name,value }); seconds += 12; }
      send('submit');
      assert.equal(state.done,index+1);
      const [photo, line] = turns[focus.id];
      assert.ok(existsSync(`public/img/g1-photo-${photo}.webp`));
      assert.ok(line.length > 40 && line.split(/[.?]/).filter(Boolean).length <= 2);
      assert.ok(seconds >= 300 && seconds <= 480, `${focus.id}: ${seconds}s`);
      minutes.push(`${focus.id}:${seconds}s`);
    }
    console.log(minutes.join(' '));
    for (const value of Object.keys(audience)) {
      send('audience',{ value });
      assert.equal(game.restore(state).audience,value);
      assert.equal(game.total(state),100);
    }
    assert.notEqual(audience.family[1],audience.port[1]);
  });
}
