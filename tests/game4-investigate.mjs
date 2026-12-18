import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await preview({ preview:{ host:'127.0.0.1', port:4847 }, logLevel:'error' });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath:process.env.CHROME_PATH } : { channel:'chrome' });
const page = await browser.newPage({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true });
page.setDefaultTimeout(3000);
const body = () => page.locator('body').innerText();
const btn = name => page.getByRole('button',{name,exact:typeof name === 'string'});
const text = name => page.getByText(name,{exact:typeof name === 'string'});
const tap = async target => { await target.tap(); };
const hit = name => tap(btn(name));
const photo = async name => {
  await page.evaluate(() => Promise.all([...document.images].filter(image => image.offsetWidth).map(image => image.decode())));
  if (process.env.R17) await sharp(await page.screenshot()).png({palette:true,colours:256}).toFile(`docs/astra/r17-${name}.png`);
};
const task = async () => {
  const words = await body();
  const brief = await page.locator('.g4-task').innerText();
  assert.ok(words.includes(brief));
  console.log(brief);
  return brief;
};
async function next() {
  await hit('Kiểm tra');
  const done = text(/^Xong M\d+$/);
  await done.waitFor();
  await tap(done);
  console.log(await done.innerText(), await page.locator('.g4-okline:visible').last().innerText());
  await hit(/^Màn kế/);
  return task();
}
async function align() {
  await hit('So hai ảnh');
  for (let attempt = 0; attempt < 40; attempt++) {
    const note = await page.getByRole('status').filter({hasText:/Dịch |Đã khớp/}).first().innerText();
    if (/Đã khớp/.test(note)) return;
    const direction = ['Trái','Phải','Lên','Xuống'].find(word => note.includes(word.toLowerCase()));
    assert.ok(direction, note);
    await hit(direction);
  }
  throw Error('Không căn được hai ảnh');
}
async function investigate() {
  await page.goto(server.resolvedUrls.local[0] + 'game4.html');
  await hit('Chơi yên tĩnh');
  await hit('Bỏ qua');
  await text(/Xếp số/).first().waitFor();
  await task();
  await photo('01-mep-phim');
  assert.match(await body(), /Mép trái đọc ngược/);
  const prints = await btn(/^Số \d+, mép/).allInnerTexts();
  const value = label => {
    const digits = label.match(/\d+/)[0];
    return Number(/trái/.test(label) ? [...digits].reverse().join('') : digits);
  };
  for (const print of prints.sort((left,right) => value(left)-value(right))) await hit(print.trim().replace(/\s+/g,' '));
  await next();
  const minute = clock => 60*Number(clock.slice(0,2)) + Number(clock.slice(3));
  const [,camera,bell] = (await body()).match(/(\d+:\d+), chuông (\d+:\d+)/);
  const delta = minute(camera)-minute(bell);
  for (let step=0; step<Math.abs(delta); step++) await hit(delta>0 ? 'Lùi một phút' : 'Tiến một phút');
  await hit('Đặt đồng hồ');
  const windows = await next();
  await hit('Soi cửa sổ');
  const detail = windows.match(/bốn ô \p{L}+/u)[0];
  for (const label of await btn(new RegExp(detail)).allInnerTexts()) await hit('Chọn ảnh '+label.trim());
  await photo('02-cua-so');
  const exposure = await next();
  const [minimum,maximum] = exposure.match(/\d+/g).map(Number);
  await tap(text('Thử in ảnh'));
  const samples = page.getByRole('radio');
  for (const sample of await samples.all()) await tap(sample);
  for (const sample of await samples.all()) {
    const [,kept,white] = (await sample.innerText()).match(/\d+/g).map(Number);
    if (kept>=minimum && white<=maximum) await tap(sample);
  }
  await next();
  await align();
  await photo('03-so-anh');
  await tap(text(/^Chọn vật/));
  for (const object of [/cột cửa/i,/thùng đã buộc/i,/đèn kho/i,/đỉnh tháp/i]) await tap(text(object).first());
  await next();
  await tap(text('So dấu giày'));
  await page.getByRole('radio').last().scrollIntoViewIfNeeded();
  await photo('04-dau-giay');
  const foot = /lõm bên phải/i.test(await body()) ? 'trái' : 'phải';
  const chip = /mẻ bên trái/i.test(await body()) === (foot==='trái') ? 'ngoài' : 'trong';
  await tap(page.getByRole('radio',{name:new RegExp(`giày ${foot}, sứt ${chip}`,'i')}));
  await next();
  await tap(text(/^Chọn ảnh/));
  await btn(/^Chọn ảnh/).last().scrollIntoViewIfNeeded();
  await photo('05-bac');
  for (const card of await btn(/^Chọn ảnh/).all()) {
    const pixels = await sharp(await card.locator('img').screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject:true });
    const {width,height} = pixels.info;
    let wood=0, chalk=0;
    for (let row=0; row<height; row++) for (let col=0; col<width; col++) {
      const start = 3*(row*width+col);
      const [red,green,blue] = pixels.data.subarray(start,start+3);
      if (row>height*.65 && col<width*.62 && red>150 && red>green+20 && green>blue+16) wood++;
      if (blue>158 && green>174 && red>175) chalk++;
    }
    if (wood>width*height*.005 && chalk>width*height*.03) await tap(card);
  }
  await next();
  await align();
  await photo('06-got');
  await tap(text('Chọn câu trả lời'));
  await hit('Không rõ số người');
  await tap(text(/gót sắc in sau/));
  await next();
  await hit('Đo góc');
  for (let point=0; point<3; point++) await hit('Chấm tiếp');
  await photo('07-do');
  const degrees = Math.round(Number((await body()).match(/Góc giữa hai tia: ([\d.]+)/)[1]));
  await tap(text('Chọn câu trả lời'));
  await tap(text(new RegExp(`${degrees} độ, tắt ngay`)));
  await next();
  await hit('Đo bóng');
  for (const frame of ['F10','F11']) {
    await tap(page.getByRole('option',{name:`Ảnh ${frame}`}));
    await hit('Đo cột');
    await hit('Đo thùng');
  }
  await tap(text('Chọn câu trả lời'));
  await tap(text('Số đo bóng'));
  await photo('08-bong');
  const measurements = [...(await body()).matchAll(/(Cột|Thùng): ([\d.]+) lần chiều cao, góc ([\d.]+)/g)];
  for (const item of ['Cột','Thùng']) {
    const [before,after] = measurements.filter(match => match[1]===item);
    assert.ok(Math.abs(after[2]/before[2]-1)<.05 && Math.abs(after[3]-before[3])<3);
  }
  await tap(text(/^Không đổi/));
  const inspect = await next();
  const [start,end] = inspect.match(/F\d+/g).map(label => Number(label.slice(1)));
  await hit('Đèn đỏ');
  const positions = new Set();
  for (let frame=start;frame<=end;frame++) {
    await tap(page.getByRole('option',{name:`Ảnh F${frame}`}));
    positions.add((await body()).match(/ngang \d+%, dọc \d+%/)[0]);
  }
  assert.equal(positions.size,1);
  await tap(text('Chọn câu trả lời'));
  await tap(page.getByRole('radio',{name:/trên phim$/}));
  const report = await next();
  assert.match(report,/hai đèn/);
  await tap(text('Chọn bằng chứng'));
  for (const subject of [/Giờ/,/Chỗ/,/trong kho/,/đèn tháp/]) await tap(btn(subject));
  await tap(page.getByRole('radio',{name:/Chưa rõ vì sao/}));
  await hit('Kiểm tra');
  await text('Phiếu rửa đã ký').waitFor();
  const result = await page.getByRole('dialog').innerText();
  assert.match(result,/12\/12 màn .*0 gợi ý .*0 lần sai/);
  console.log(result);
}
try {
  await investigate();
} catch (error) {
  console.error(error.message,await body());
  process.exitCode=1;
} finally {
  await browser.close();
  await server.close();
}
