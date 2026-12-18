import { createRequire } from 'node:module';
import { preview } from 'vite';
import { investigate } from '../tests/game1-investigate.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const start = Date.now();
const deadline = setTimeout(() => { console.error('Quá 90 giây'); process.exit(1); }, 89000);
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath:process.env.CHROME_PATH } : { channel:'chrome' });
const server = await preview({ preview:{ host:'127.0.0.1', port:4822 }, logLevel:'error' });

function look() {
  const scope = document.querySelector('dialog:modal') ?? document.body;
  const controls = 'button, a, summary, select, input, [role=button], [role=option], [role=radio]';
  function center(node, rect) {
    const left = Math.max(0,rect.left), right = Math.min(innerWidth,rect.right);
    const top = Math.max(0,rect.top), bottom = Math.min(innerHeight,rect.bottom);
    if (right-left < 2 || bottom-top < 6 || !node.checkVisibility({ opacityProperty:true, visibilityProperty:true })) return;
    const point = [(left+right)/2,(top+bottom)/2];
    if (node.contains(document.elementFromPoint(...point))) return point;
  }
  const lines = [], buttons = [];
  const walker = document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
  const range = new Range();
  for (let item; (item = walker.nextNode());) {
    const parent = item.parentElement;
    if (!item.textContent.trim() || parent.closest('script,style,select,option,svg')) continue;
    range.selectNodeContents(item);
    if ([...range.getClientRects()].some(rect => center(parent,rect))) lines.push(item.textContent.trim());
  }
  for (const node of scope.querySelectorAll(controls)) {
    const rect = node.getBoundingClientRect(), point = center(node,rect);
    if (!point || node.matches(':disabled,[aria-disabled=true]') || node.closest('[inert]')) continue;
    const field = node.matches('select,input');
    const label = field ? node.labels?.[0]?.firstChild?.textContent || node.getAttribute('aria-label') : node.innerText.trim().replace(/\s+/g,' ') || node.getAttribute('aria-label');
    if (!label) continue;
    const style = getComputedStyle(node);
    const light = color => {
      const [red,green,blue,alpha=1] = color.match(/[\d.]+/g)?.map(Number) ?? [];
      return alpha > 0 && red > 200 && green > 140 && blue < 194;
    };
    const ring = parseFloat(style.outlineWidth) >= 2 && !node.matches(':focus') && light(style.outlineColor);
    const primary = light(style.backgroundColor) && !node.matches('[aria-pressed]');
    buttons.push({ point, label, field, expanded:node.matches('details[open] > summary'), selected:node.matches('[aria-pressed=true]'), input:node.matches('input'), value:field ? (node.selectedOptions?.[0]?.label ?? node.value) : '',
      score:(ring ? 2 : 0) + (primary ? 4 : 0) + Math.min(1,rect.width/400) });
  }
  return { text:lines.join(' ').replace(/\s+/g,' '), buttons:buttons.sort((first,second) => second.score-first.score), dialog:scope !== document.body };
}

function decide({ text, buttons, dialog }, memory) {
  const match = pattern => buttons.find(item => pattern.test(item.label));
  const best = buttons.find(item => !item.field && item.score >= 2 && !/^(Trả lời )?\d+\//.test(item.label));
  if (dialog) {
    const example = match(/^Xem mẫu$/);
    if (example && !example.expanded) return example;
    if (match(/Nhìn vào đâu/)) memory.clue = text;
    return match(/^Chơi yên tĩnh$/) ?? best ?? match(/^(Tiếp theo|Vào chơi|Tiếp tục|Nhìn vào đâu|Quay lại)$/);
  }
  if (!memory.entered) {
    const game = buttons.find(item => item.label.includes(memory.title));
    if (game) memory.entered = true;
    return game;
  }
  if (best && !best.selected && !/Kiểm|Nối hai dòng|^[+−]$|^Cạnh /.test(best.label)) return best;
  const help = match(/Làm gì tiếp|Nhìn vào đâu/);
  const times = text.match(/(\d\d:\d\d) → chuông (\d\d:\d\d).*?([+-]?\d+) phút/);
  if (times && match(/Đặt đồng hồ/i)) {
    const minutes = stamp => Number(stamp.slice(0,2))*60 + Number(stamp.slice(-2));
    const delta = minutes(times[2]) - minutes(times[1]) - Number(times[3]);
    if (delta) return match(delta > 0 ? /^\+$/ : /^−$/);
    return match(/Đặt đồng hồ/i);
  }
  if (/Soi cửa sổ rồi chọn/i.test(text)) {
    memory.detail = text.match(/chọn khung có ([^.]+)/i)?.[1];
    return match(/^Soi cửa sổ$/);
  }
  if (memory.detail) {
    const candidate = buttons.find(item => item.label.endsWith(memory.detail) && !item.selected);
    if (candidate) return candidate;
    if (match(/^Kiểm tra/)) return match(/^Kiểm tra/);
  }
  const goal = text.split('Bạn đang tìm:').at(-1).split(/Làm gì tiếp|Nhìn vào đâu/)[0].trim();
  const clue = memory.clue || '';
  const pieces = buttons.filter(item => /^Cạnh \d+/.test(item.label));
  if (pieces.length && /tăng dần|nhỏ đến lớn/i.test(clue + text)) {
    const edge = item => {
      const number = item.label.match(/\d+/)[0];
      return Number(/←|◀|ngược/.test(item.label) ? [...number].reverse().join('') : number);
    };
    return pieces.sort((first,second) => edge(first)-edge(second))[0];
  }
  if (goal && help && !memory.clue && (!best || buttons.some(item => item.field && /^Chọn|^$/.test(item.value)))) return help;
  const stated = buttons.find(item => !item.field && clue.includes(`“${item.label}”`));
  if (stated) return stated;
  for (const field of buttons.filter(item => item.field)) {
    const target = clue.split(field.label + ': ')[1]?.split(/[,;!?]|\.(?= |$)/)[0];
    if (target && !field.value.startsWith(target)) return { ...field, target };
  }
  if (best && !pieces.length && !buttons.some(item => item.field && /^Chọn|^$/.test(item.value))) return best;
  return help;
}

async function play(width,height,title,goal) {
  const touch = width === 390;
  const page = await browser.newPage({ viewport:{width,height}, isMobile:touch, hasTouch:touch });
  const name = `${width}x${height} ${title}`;
  page.on('pageerror', error => { console.error(name,error.message); process.exitCode = 1; });
  const memory = { title }, wins = new Set(), visited = new Set();
  await page.goto(server.resolvedUrls.local[0]);
  let idle = 0, screen;
  const trace = [];
  while (trace.length < 160 && idle < 20) {
    await page.waitForTimeout(100);
    screen = await page.evaluate(look);
    const { text,buttons } = screen;
    if (memory.entered && title === 'Lam Đảo' && buttons.some(item => item.label === 'Làm gì tiếp?')) {
      try {
        const signed = await investigate(page, touch, trace, goal);
        console.log(`${name}: ${signed.join(', ')} / ${trace.length} bước / 0 kẹt`);
      } catch (error) {
        console.error(`${name}: KẸT sau ${trace.slice(-6).join(' > ')}: ${error.stack}`, (await page.evaluate(look)).text);
        process.exitCode = 1;
      } finally { await page.close(); }
      return;
    }
    if (memory.entered) {
      const signed = text.match(/(?:Xong|Đã xong) (M\d+)|([A-Z]\d+) \/ Đã ký/i);
      if (signed) wins.add(signed[1] ?? signed[2]);
      if (wins.size === goal) {
        console.log(`${name}: ${[...wins].join(', ')} / ${trace.length} bước / 0 kẹt`);
        await page.close();
        return;
      }
    }
    const onHome = !memory.entered;
    const action = decide(screen,memory);
    const signature = JSON.stringify([text,buttons.map(item => [item.label,item.value,item.selected]),action?.label,action?.target]);
    if (process.env.TRACE) console.log(name,text,'=>',action?.label,action?.target ?? '',buttons.filter(item=>item.score>=2).map(item=>[item.label,item.score]));
    if (!action || visited.has(signature)) {
      idle += 5;
      await page.mouse.move(width*.75,height*.72);
      await page.mouse.wheel(0,Math.round(height*.53));
      continue;
    }
    visited.add(signature);
    if (!screen.dialog && !/Làm gì tiếp|Nhìn vào đâu/.test(action.label)) {
      idle = 0;
      if (!action.field) memory.clue = '';
    } else if (/Làm gì tiếp|Nhìn vào đâu/.test(action.label)) idle += 3;
    trace.push(action.label);
    if (action.label === 'Chơi yên tĩnh') visited.clear();
    if (action.field && !action.input) {
      await page.mouse.click(...action.point);
      const list = page.locator('select:focus');
      const choices = await list.evaluate(menu => Array.from(menu.options, option => option.label), null, { timeout:2000 });
      const label = choices.find(option => option === action.target || option.startsWith(action.target + ' /'));
      await page.keyboard.press('Escape');
      if (label) await list.selectOption({ label });
    } else {
      const previous = page.url();
      if (touch) await page.touchscreen.tap(...action.point);
      else await page.mouse.click(...action.point);
      if (onHome && memory.entered) await page.waitForURL(url => url.href !== previous, { timeout:10000 });
      if (action.label === 'Chơi yên tĩnh') await page.waitForTimeout(300);
      if (action.input) {
        await page.keyboard.press('Control+a');
        await page.keyboard.insertText(action.target);
      }
    }
  }
  console.error(`${name}: KẸT ${idle >= 20 ? '20 giây mô phỏng' : 'vượt ngân sách bước'} sau ${trace.slice(-6).join(' > ')}: ${screen.text}`);
  process.exitCode = 1;
  await page.close();
}

try {
  console.log('Chrome', browser.version());
  await Promise.all([[390,844],[1366,768]].flatMap(size => [play(...size,'Lam Đảo',3),play(...size,'Khung Hình Cuối',3)]));
} finally {
  await browser.close();
  await server.close();
  clearTimeout(deadline);
  console.log(`${(Date.now()-start)/1000} s`);
}
