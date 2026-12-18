import assert from 'node:assert/strict';

const decimal = value => Number(value.replace(',', '.').replace('−', '-'));
const values = text => [...text.matchAll(/[−-]?\d+(?:[.,]\d+)?/g)].map(match => decimal(match[0]));

export async function storm({ page, hit, look, audit, shot, touch, seconds, clock, unique, drag }) {
  const sheet = page.locator('#sheet');
  const tool = page.locator('#station');
  const read = () => page.locator('#reading').innerText();
  const task = () => page.locator('#brief p').innerText();
  const adjust = tool.locator('summary');
  const close = async () => {
    if (await tool.locator('details[open]').count()) await hit(adjust);
  };
  const work = async name => {
    await tool.getByRole('combobox', { name:'Dụng cụ' }).selectOption({ label:name });
    if (!await tool.locator('details[open]').count()) await hit(adjust);
    await audit(name);
  };
  const set = (name, value) => tool.getByRole('textbox', { name, exact:true }).fill(String(value));
  const info = async () => {
    await hit(page.getByRole('button', { name:'Cách đo' }));
    const dialog = page.locator('dialog[open]');
    const paper = await dialog.innerText();
    const rows = await dialog.locator('.records span').evaluateAll(nodes => nodes.map(node => [node.firstChild.textContent,node.querySelector('b').innerText]));
    await hit(dialog.getByRole('button', { name:'Đóng', exact:true }));
    return { paper, rows };
  };
  const record = async (expected, value) => {
    await close();
    const label = sheet.locator('label');
    assert.match(await label.innerText(), expected);
    const menu = label.getByRole('combobox');
    if (value == null) assert.match(await label.locator('input').inputValue(), /^-?\d+ ; -?\d+$/);
    else if (await menu.count()) {
      const options = await menu.locator('option').allTextContents();
      await menu.selectOption({ label:unique(options.filter(option => option.includes(value)), 'Ô chọn') });
    } else {
      assert.ok(Number.isFinite(value));
      await label.locator('input').fill(String(+value.toFixed(2)));
    }
    await hit(sheet.getByRole('button', { name:/^(Ghi |Kiểm tra)/ }));
    assert.equal(await page.locator('#feedback').innerText(), '');
  };
  const start = async number => {
    await hit(`Màn ${number}`);
    const goal = await task();
    await look(`Màn ${number}`);
    return goal;
  };
  const measure = async prompt => {
    const [,from,to] = prompt.match(/từ (\w+) đến (\w+)/i);
    await work('Đo hướng');
    for (const [name, id] of [['Từ mốc',from],['Đến mốc',to]]) {
      const menu = tool.getByLabel(name);
      const labels = await menu.locator('option').allTextContents();
      await menu.selectOption({ label:unique(labels.filter(label => label.startsWith(`${id}: `)), name) });
    }
    return values(await read());
  };

  const direction = await start(4);
  const original = await read();
  await measure(direction);
  await hit(page.getByRole('button', { name:'Cách đo' }));
  await hit('Đặt lại dụng cụ');
  assert.equal(await read(),original);
  const [first] = await measure(direction);
  if (touch) {
    const mark = name => page.locator(`.markers [data-mark="${name}"] .beacon`);
    const [origin,destination] = direction.match(/\b[A-Z]\d?\b/g);
    const before = await read();
    await drag(mark(origin),mark(destination));
    assert.notEqual(await read(), before);
    await drag(mark(destination),mark(origin));
    assert.equal(await read(), before);
  }
  await record(/T đến B/, first);
  const centers = await page.locator('#chart').evaluate(chart => Object.fromEntries(
    [...chart.querySelectorAll('.markers [data-mark]')].map(mark => {
      const box = mark.querySelector('.rock,.beacon').getBoundingClientRect();
      return [mark.dataset.mark, [box.x + box.width/2, box.y + box.height/2]];
    })
  ));
  const [tower, buoy] = direction.match(/(?<!\p{L})[A-Z]\d?\b/gu);
  const [west,north] = centers[tower];
  const [east,south] = centers[buoy];
  const rocks = (await sheet.locator('option').allTextContents()).filter(name => /^R\d+$/.test(name));
  const line = rocks.map(id => {
    assert.ok(centers[id], `Thiếu đá ${id} trên hải đồ`);
    const [across,down] = centers[id];
    const gap = Math.abs((down-north)*(east-west) - (across-west)*(south-north)) / Math.hypot(east-west,south-north);
    return { id, gap };
  });
  const [closest,runnerUp] = line.sort((left,right) => left.gap - right.gap);
  assert.ok(closest.gap < 6 && runnerUp.gap > 6, 'Đường ngắm chưa phân biệt được hai tảng đá');
  await record(/Răng/, closest.id);
  const [drift, distance] = await measure(await task());
  if (touch) await shot('g5-phao');
  await record(/m\)/,distance);
  await record(/Hướng trôi/,drift);

  const table = await start(5);
  await work('Xem mực nước');
  await set('Giờ tháp',table.match(/\d+:\d+/)[0]);
  const [tide] = values(await read());
  await record(/Bảng/,tide);
  const surge = values(await task())[0] - tide;
  await record(/Nước dâng/,surge);
  const hour = (await task()).match(/\d+:\d+/)[0];
  await work('Xem mực nước');
  await set('Giờ tháp',hour);
  await set('Dâng (m)',surge.toFixed(2));
  const [mark,water] = values(await read());
  await record(/Bảng/,mark);
  await record(/Thực/,water);

  await start(6);
  const { paper:depth } = await info();
  await work('Xem mực nước');
  await set('Giờ tháp',depth.match(/lúc (\d+:\d+)/)[1]);
  const bottom = decimal(depth.match(/([\d,]+) m/)[1]) - values(await read())[1];
  await record(/Độ sâu/,bottom);
  await work('Ngắm phao');
  const profile = await info();
  const rows = profile.rows.map(row => row.map(decimal));
  const index = rows.findIndex(([,value]) => value >= bottom);
  const [left,low] = rows[index-1];
  const [right,high] = rows[index];
  const range = left + (right-left)*(bottom-low)/(high-low);
  await record(/Cách tháp/,range);
  await work('Ngắm phao');
  await set('Hướng (°)',profile.paper.match(/Mặt cắt (\d+)°/)[1]);
  await set('Tầm (m)',Math.round(range));
  await hit('Đặt tàu');
  await hit('Ghim vị trí');
  await record(/Đông ; Bắc/);

  await start(7);
  const { paper } = await info();
  const journey = paper.split('Từ F40,')[0];
  await work('Đổi hướng');
  await set('La bàn (°)',journey.match(/C(\d+)°/)[1]);
  const course = (await read()).match(/Thật (\d+)/)[1];
  await work('Vẽ đường');
  await set('Hướng thật (°)',course);
  for (const [,speed,minutes] of journey.matchAll(/(\d+) nút trong (\d+) phút/g)) {
    await set('Nút',speed);
    await set('Phút',minutes);
    await hit('Đi tiếp');
  }
  const result = await read();
  const [,rock,metres,arrival] = result.match(/(R\d+): ([\d.]+) m \/ (\d+) s/);
  if (!touch) await shot('g5-duong');
  await hit(page.getByRole('button', { name:'Đóng chú thích' }));
  await record(/Đông ; Bắc/);
  await record(/Tới R/,decimal(metres));
  await record(/giây/,decimal(arrival));
  await work('Xem mực nước');
  const when = seconds(paper.match(/sau (\d+:\d+)/)[1]) + Number(arrival);
  await set('Giờ tháp',clock(Math.round(when / 60)*60).slice(0,5));
  const rocksTable = await info();
  const depthRock = rocksTable.rows.find(([name]) => name === rock)[1];
  const overRock = values(await read())[1] + values(depthRock)[0];
  await record(/Nước trên/, overRock);
  await record(/mắc cạn/, overRock < decimal(paper.match(/mớn ([\d,]+)/)[1]) ? 'Có' : 'Không');

  await start(8);
  const { paper:lights } = await info();
  const patterns = [...lights.matchAll(/(Bậc Tây|Phao|Kho): ([^.]+)\./g)];
  for (const letter of ['A','B']) {
    const [,name] = unique(patterns.filter(([, , pattern]) =>
      lights.includes(`${letter} chớp ${pattern.replace(/^chớp /, '')}`)), `Nhịp ${letter}`);
    await record(new RegExp(`Đèn ${letter}`), name);
  }
  const angles = [];
  for (const letter of ['A','B']) {
    const [angle,variation] = values(await task());
    angles.push(angle+variation);
    await record(new RegExp(`Thật ${letter}`),angles.at(-1));
  }
  await work('Nối hai tia');
  for (const [index,angle] of angles.entries()) await tool.getByRole('textbox').nth(index).fill(String(angle));
  await hit('Dựng giao điểm');
  const movement = decimal((await read()).match(/Trôi ([\d.]+)/)[1]);
  await record(/Đông ; Bắc/);
  if (!touch) await shot('g5-tia');
  await record(/Trôi/,movement);
  await sheet.getByText('Màn 9',{exact:true}).waitFor();
  return 'màn 1–8';
}
