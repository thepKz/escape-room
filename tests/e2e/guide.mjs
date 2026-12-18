import assert from 'node:assert/strict';

export async function checkGuide({ hit, find }) {
  await hit('.mission:visible button', '.task-hint[open]');
  const dialog = find('.task-hint[open]');
  assert.equal(await dialog.locator('h2').innerText(), 'Việc của bạn');
  assert.ok((await dialog.locator('p').first().innerText()).length > 12);
  assert.equal(await dialog.locator('.sf-primary').innerText(), 'Nhìn vào đâu?');
  await hit('.task-hint .sf-primary', '[data-spotlight]:focus');
  const target = find('[data-spotlight]:focus');
  assert.ok(await target.evaluate(node => {
    const box = node.getBoundingClientRect();
    return getComputedStyle(node).outlineStyle !== 'none' && box.bottom > 0 && box.top < innerHeight;
  }));
}
