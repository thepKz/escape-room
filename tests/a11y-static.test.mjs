import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = file => readFileSync(new URL(`../${file}`,import.meta.url),'utf8');
const theme = read('src/shared/theme.css');
const styles = ['board','game2','game3','game4','game5'].map((file,index)=>read(`src/game${index+1}/${file}.css`));
const palette = new Map([...([theme,...styles].join('\n')).matchAll(/--([\w-]+):\s*(#[a-f\d]{6})\s*;/gi)].map(([,name,value])=>[name,value]));
function luminance(hex) {
  const linear = hex.slice(1).match(/../g).map(component => {
    const channel = parseInt(component,16)/255;
    return channel <= 0.04045 ? channel/12.92 : ((channel+0.055)/1.055)**2.4;
  });
  return linear[0]*.2126 + linear[1]*.7152 + linear[2]*.0722;
}

test('AA · chữ thường trên các nền đặc, tối thiểu 4,5:1', () => {
  const pairs = [
    ['Chung','ink','bg-1'], ['Chung','ink-dim','bg-3'], ['Chung','cyan','bg-2'],
    ['Chung','danger','bg-2'], ['Chung','ok','bg-3'], ['Nút chính','#ffffff','#265fc9'],
    ['G1','brass','bg-1'], ['G1','paper-ink','#f2e2c2'], ['G1','paper-red','#f2e2c2'],
    ['G2','dim','night'], ['G2','#081626','amber'], ['G3','silver','panel'], ['G3','cream','navy'],
    ['G4','g4-ink','g4-bg'], ['G4','g4-acc','g4-film'], ['G5','lamp','bg-0'], ['G5','bg-0','cyan'],
  ];
  for (const [area,ink,bg] of pairs) {
    const colors = [ink,bg].map(name => palette.get(name) ?? name);
    for (const color of colors) assert.match(color,/^#[a-f\d]{6}$/i);
    const [dark,light] = colors.map(luminance).sort((left,right)=>left-right);
    const ratio = (light+.05)/(dark+.05);
    console.log(`| ${area} | ${colors.join(' | ')} | ${ratio.toFixed(2)}:1 |`);
    assert.ok(ratio >= 4.5,`${area}: ${ink}/${bg}`);
  }
});

test('CSS · không hạ đích chạm dưới 44 px hoặc bỏ vòng tiêu điểm', () => {
  assert.match(theme,/html :is\(button,[^{]+\{ min-width: 44px; min-height: 44px;/);
  assert.match(theme,/focus-visible\s*\{ outline: 3px solid/);
  const root = new URL('../src/',import.meta.url);
  for (const file of readdirSync(root,{recursive:true}).filter(file => /^(game[1-5]|shared|hub)[/\\].*\.css$/.test(file))) {
    const css = readFileSync(new URL(file.replaceAll('\\','/'),root),'utf8');
    for (const [,selector,rules] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/\b(button|input|select|textarea|summary|a\[href\])\b/.test(selector)) continue;
      for (const [,size] of rules.matchAll(/min-(?:width|height):\s*(\d+(?:\.\d+)?)px/g)) {
        assert.ok(Number(size)>=44,`${file}: ${selector} ${size}px`);
      }
      assert.doesNotMatch(rules,/outline:\s*(none|0)\b/);
    }
  }
});

test('Năm điểm vào có vùng an toàn, điều hướng phím và mở đầu', () => {
  styles.forEach((css,index) => {
    const game = `game${index+1}`;
    assert.match(css,/100dvh/);
    assert.match(css,/safe-area-inset/);
    const html = read(`${game}.html`);
    assert.match(html,/viewport-fit=cover/);
    assert.doesNotMatch(html,/user-scalable=no|maximum-scale=1/);
    const main = read(`src/${game}/main.js`);
    if ([0,3].includes(index)) {
      assert.match(main,/await mountSafety\(\);[^]*await story\(/);
      assert.doesNotMatch(main,/await onboarding\(/);
    } else assert.match(main,new RegExp(`await mountSafety\\(\\);\\s*await onboarding\\(${index+1}\\);`));
    assert.match(main,/dockSafety\(/);
    assert.doesNotMatch(html+main,/tabindex=["'][1-9]/i);
  });
});
