import { audio } from '../shared/audio.js';
import { prefs, reducedMotion } from '../shared/prefs.js';
import { esc } from './controls.js';

export function finale(shell, ended) {
  const { main, data, game, track } = shell;
  const { after, prompt, publicReport, endings } = data.decision;
  const { ending, firstEnding, seenEndings } = game.state;
  const knock = 'Một tiếng gõ, rồi rất khẽ:';
  const [head, tail] = game.index.get(after).reveal.split(knock);
  const label = id => endings.find(item => item.id === id).label;
  const report = `<details><summary>Bản công vụ</summary><div class="paper"><b>Phát cho cả bến</b><p>${esc(publicReport)}</p></div></details>`;
  const listen = tokens => track.speech(tokens, {
    tick: index => main.querySelectorAll('[data-part]').forEach(node => node.classList.toggle('playing', node.dataset.part === tokens[index])),
    finish: () => {
      if (ended && ending === 'seal' && audio.on && !prefs.get().quiet && !reducedMotion()) {
        audio.tone(960, 0.24, 'sine', 0.08);
        audio.tone(190, 0.14, 'triangle', 0.21, 0.07);
      }
    },
  });
  main.className = 'finale';
  if (ended) {
    const air = ending === 'air';
    const complete = seenEndings.length === endings.length;
    shell.room(air ? 'img/g3-end-a.webp' : 'img/g3-end-b.webp');
    main.className = air ? 'finale ending air' : 'finale ending seal';
    const chosen = endings.find(item => item.id === ending);
    const broadcast = ending === 'air' ? ['report', 'before', 'knock', 'after'] : ['report', 'before', 'knock'];
    main.innerHTML = `<article>
      <h1>${esc(chosen.label)}</h1>
      <p class="coda">${air ? 'Cả bến nghe tiếng “ba”.' : 'Chỉ Yên nghe tiếng “ba”.'}</p>
      <details><summary>Sau buổi phát</summary><blockquote>${esc(chosen.text)}</blockquote></details>${report}
      <details><summary>Lời trên băng</summary><p data-part="before">${esc(head)}</p><strong data-part="knock">Một tiếng gõ.</strong>
      ${ending === 'air' ? `<p data-part="after">${esc(tail)}</p>` : '<p>Hết bản phát. Phần sau tiếng gõ đã niêm cho Yên.</p>'}</details>
      <div class="actions">
        <button id="listen">Nghe lại</button>
        <button data-action="visit" data-id="decision" class="${complete ? '' : 'primary'}">Về bản sao</button>
        ${complete ? '<button id="epilogue" class="primary">Hậu truyện</button>' : ''}
      </div>
      <p>Kết đầu: ${esc(label(firstEnding))} / Đã xem ${seenEndings.length}/${endings.length}</p>
      <button data-action="coast">Băng thứ hai</button>
      <button data-action="restart">Chơi lại</button>
    </article>`;
    main.querySelector('#listen').onclick = () => listen(broadcast);
    if (complete) main.querySelector('#epilogue').onclick = () => {
      shell.stop();
      shell.room('img/g3-end-epilogue.webp');
      main.className = 'finale ending epilogue';
      main.innerHTML = `<article><h1>Hết ca trực</h1>
        <p class="coda">Trời sáng. Chiếc áo mưa vẫn vắt trên lưng ghế.</p>
        <button data-action="visit" data-id="ending">Về bản phát</button></article>`;
      main.focus();
      window.scrollTo(0, 0);
    };
    if (navigator.userActivation?.isActive) listen(broadcast);
    return;
  }
  shell.room('img/g3-dai-vo-tuyen.jpg');
  main.innerHTML = `<article>
    <h1>${esc(prompt)}</h1>
    <div class="splice-point">
      <button data-part="before"><b>Nghe đoạn đầu</b></button>
      <strong data-part="knock">${knock}</strong>
      <button data-part="after"><b>Nghe đoạn riêng</b></button>
    </div><details><summary>Lời trên băng</summary><p>${esc(head)}</p><strong>${knock}</strong><p>${esc(tail)}</p></details>${report}
    <div class="actions choices">${endings.map(item => `<button data-choice="${esc(item.id)}" aria-label="${esc(item.label)}">${item.id === 'seal' ? 'Niêm cho Yên' : esc(item.label)}</button>`).join('')}</div>
  </article>`;
  const buttons = main.querySelectorAll('[data-part]');
  buttons[0].onclick = () => listen(['before', 'knock']);
  buttons[2].onclick = () => listen(['knock', 'after']);
  main.querySelectorAll('[data-choice]').forEach(button => {
    button.onclick = () => {
      track.stop();
      main.querySelectorAll('.playing').forEach(node => node.classList.remove('playing'));
      const id = button.dataset.choice;
      const air = id === 'air';
      shell.sheet(label(id), `<p>Bản công vụ luôn được phát. ${air ? 'Cả bến sẽ nghe phần sau tiếng gõ.' : 'Chỉ Yên được nghe phần sau tiếng gõ.'}</p>
        <div class="actions"><button data-action="close">Quay lại nghe</button>
        <button id="confirm" class="primary">${air ? 'Phát trọn cho cả bến' : 'Niêm đoạn riêng cho Yên'}</button></div>`);
      shell.dialog.querySelector('#confirm').onclick = () => {
        if (game.choose(id)) {
          shell.select('ending');
          shell.radio.cue('ending:chosen', { after });
        }
      };
    };
  });
  if (navigator.userActivation?.isActive) listen(['before', 'knock', 'after']);
}
