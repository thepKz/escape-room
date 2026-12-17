export const settings = {
  ticket: { face:'Lật ngang', left:2, right:6 }, shares: { net:80, crew:3 },
  bell: { shift:-4 }, break: { time:'23:43', gap:4 },
  reef: { old:2, new:6, cover:'Ngọn cao' },
  pulse: { first:3, light:'Bậc Tây' }, sight: { face:'Lật ngang', fixed:5, moving:2 },
  rail: { time:'23:58', gap:60 }, return: { need:24, have:17 },
  burst: { start:'00:12:56', second:'00:12:59', last:'00:13:02' },
};

export const route = [
  {
    answer: { shares:4, crew:3, extra:'Máy tàu' },
    threads: [['B06.a','khớp','B02.a'], ['B06.b','khớp','B07.a'], ['B03.a','khớp','B02.b'], ['B09.a','bác','B01.a']],
  }, {
    answer: { time:'23:43', light:'Còn sáng', cause:'Gãy giàn phát' },
    threads: [['B10.a','khớp','B09.b'], ['B09.c','khớp','B05.a'], ['B11.a','khớp','B10.b'], ['B08.a','bác','B01.b']],
  }, {
    answer: { safe:'Bến Trong', hazard:'Đá Răng Lược', left:'Phao thấp' },
    threads: [['B11.b','khớp','B04.a'], ['B12.a','khớp','B13.a'], ['B08.b','khớp','B12.b'], ['B03.b','khớp','B11.a']],
  }, {
    answer: { code:'3–1–2', guide:'Đèn tay', time:'23:54' },
    threads: [['B13.b','khớp','B04.b'], ['B13.c','khớp','B14.a'], ['B03.c','khớp','B14.b'], ['B08.c','trước','B15.a']],
  }, {
    answer: { time:'23:58', count:4, earliest:'00:21', land:'Không' },
    threads: [['B15.b','khớp','B16.a'], ['B05.b','khớp','B16.b'], ['B08.d','khớp','B04.c'], ['B15.c','bác','B01.c']],
  }, {
    answer: { name:'Tạ Quang Minh', time:'00:13', radio:'Máy dự phòng', heard:'Sau bão' },
    threads: [['B17.a','khớp','B05.c'], ['B17.b','khớp','B18.a'], ['B17.c','khớp','B18.b'], ['B18.c','trước','B17.b']],
  },
];

export function* steps(game, index) {
  const focus = game.dossier.focuses[index];
  const { threads, answer } = route[index];
  const sources = focus.overlays.flatMap(name => game.dossier.overlays[name].points);
  for (const id of new Set([...sources, ...threads.flatMap(([from, , to]) => [from, to])])) {
    for (const action of game.points.get(id).point.actions) yield { type:'act', id, action };
  }
  for (const name of focus.overlays) {
    const { shift, ...value } = settings[name];
    if (shift != null) yield { type:'shift', value:shift };
    else yield { type:'tune', name, value };
    yield { type:'check', name };
  }
  for (const value of threads) yield { type:'thread', value };
  for (const [name, value] of Object.entries(answer)) yield { type:'answer', name, value };
  yield { type:'submit' };
}
