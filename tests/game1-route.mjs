export const settings = {
  carbon: { mirror: true, columns: [5, 8] }, clocks: { shift: -4 },
  photo: { time: '23:47' }, call: { time: '23:45' },
  chart: { columns: [2, 6], cover: 'Ngọn cao' }, sole: { mirror: false, rotation: 180 },
};

export const route = [
  {
    answer: { recipient: 'Bùi Viễn', time: '22:16', order: 'GIỮ TIN' },
    threads: [['D06.a', 'bác', 'D04.a'], ['D09.a', 'khớp', 'D10.b'], ['D10.c', 'khớp', 'D09.b'], ['D09.c', 'bác', 'D04.a']],
  }, {
    answer: { shift: -4, time: '23:43', order: 'Trước' },
    threads: [['D12.a', 'khớp', 'D11.a'], ['D12.d', 'khớp', 'D11.b'], ['D12.b', 'khớp', 'D02.b'], ['D12.b', 'trước', 'D11.b']],
  }, {
    answer: { blackout: 'Không', current: 8, barrier: 'Màn sắt' },
    threads: [['D07.a', 'bác', 'D05.a'], ['D08.a', 'khớp', 'D11.a'], ['D08.b', 'khớp', 'D11.b'], ['D11.c', 'bác', 'D05.a']],
  }, {
    answer: { speaker: 'Tạ Thu Yên', time: '23:45', receiver: 'Tháp', request: 'Xuống Bậc Tây' },
    threads: [['D06.b', 'bác', 'D03.a'], ['D12.c', 'khớp', 'D03.b'], ['D12.c', 'khớp', 'D01.b'], ['D12.c', 'trước', 'D11.b']],
  }, {
    answer: { keeper: 'Tạ Quang Minh', hazard: 'Đá Răng Lược', route: 'Thang ngoài xuống Bậc Tây' },
    threads: [['D01.a', 'khớp', 'D11.b'], ['D09.a', 'khớp', 'D13.a'], ['D13.b', 'khớp', 'D01.c'], ['D14.a', 'khớp', 'D01.d']],
  },
];
