// Đăng ký service worker để chơi ngoại tuyến sau lần tải đầu. Bỏ qua khi chạy dev.
export function registerPwa() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}));
}
