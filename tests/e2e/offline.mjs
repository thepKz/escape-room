import assert from 'node:assert/strict';

export async function offline(hub, base, width) {
  const context = hub.context();
  const has = file => hub.evaluate(async file => !!await caches.match(file), file);
  const errors = [];
  const visit = async (file, selector) => {
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    try {
      const response = await page.goto(`${base}${file}`);
      assert.ok(response.ok() && response.fromServiceWorker(), file);
      assert.equal(await page.evaluate(() => navigator.onLine), false);
      await page.locator(selector).waitFor();
      return true;
    } catch (error) {
      errors.push(`${file}: ${error.message.split('\n')[0]}`);
      return false;
    } finally { await page.close(); }
  };
  try {
    const cached = await has('index.html');
    await context.setOffline(true);
    const home = await visit('index.html', '#games [href="game1.html"]');
    const game = await visit('game1.html', '#app[data-page=intro]');
    let retry = false;
    if (!cached || !home) {
      await context.setOffline(false);
      await hub.reload();
      await hub.locator('#games [href="game1.html"]').waitFor();
      assert.ok(await has('index.html'));
      await context.setOffline(true);
      retry = await visit('index.html', '#games [href="game1.html"]');
    }
    console.log(`Ngoại tuyến ${width}: cache trang chủ=${cached}, trang chủ=${home}, game1=${game}, thử lại=${retry}`);
    if (!cached) errors.push('Trang chủ chưa được lưu sau lượt đầu');
    return errors;
  } finally {
    await context.setOffline(false);
  }
}
