// Đường dẫn tới tệp trong public/, đúng cả khi triển khai ở thư mục con (base './').
export const asset = (p) => import.meta.env.BASE_URL + String(p).replace(/^\/+/, '');
