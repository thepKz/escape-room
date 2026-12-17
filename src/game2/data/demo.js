export default {
  start: 'ham-may',
  scenes: {
    'ham-may': {
      name: 'Hầm máy',
      image: '/img/g2-ham-may.jpg',
      hotspots: ['tu-do', 'ke', 'ong', 'cua-thang'],
    },
    thang: {
      name: 'Thang xoắn',
      image: '/img/g2-thang-xoan.jpg',
      hotspots: [],
    },
  },
  hotspots: {
    'tu-do': {
      scene: 'ham-may',
      rect: { x: 5, y: 40, w: 20, h: 35 },
      label: 'Tủ đồ nghề',
      actions: [
        { when: { flag: 'lock:tu' }, then: [{ say: 'Tủ trống.' }], else: [{ openLock: 'tu' }] },
      ],
    },
    ke: {
      scene: 'ham-may',
      rect: { x: 30, y: 30, w: 18, h: 30 },
      label: 'Kệ gỉ sét',
      actions: [
        { say: 'Có mảnh giấy ghi: 427.' },
        { when: { notFlag: 'got-van' }, then: [{ giveItem: 'van-ri' }, { setFlag: 'got-van' }] },
      ],
    },
    ong: {
      scene: 'ham-may',
      rect: { x: 55, y: 20, w: 15, h: 50 },
      label: 'Ống nước rỉ',
      actions: [{ say: 'Ống rỉ nước. Thiếu van.' }],
      useWith: {
        valve: [
          { takeItem: 'valve' },
          { setFlag: 'water-off' },
          { say: 'Nước đã ngừng chảy.' },
          { sound: 'valve' },
        ],
      },
    },
    'cua-thang': {
      scene: 'ham-may',
      rect: { x: 78, y: 25, w: 17, h: 55 },
      label: 'Cửa lên thang',
      requires: [{ flag: 'water-off' }],
      actions: [{ goto: 'thang' }],
    },
  },
  items: {
    wrench: { name: 'Cờ lê', desc: 'Nặng, còn chắc.' },
    'van-ri': { name: 'Van gỉ', desc: 'Kẹt cứng, cần cờ lê.' },
    valve: { name: 'Van', desc: 'Van đã gỡ gỉ, vừa ống.' },
  },
  combine: [{ a: 'van-ri', b: 'wrench', result: 'valve', consume: ['van-ri'] }],
  locks: {
    tu: {
      kind: 'digits',
      answer: '427',
      onOpen: [{ giveItem: 'wrench' }, { say: 'Trong tủ có cờ lê.' }],
    },
  },
  goals: [
    {
      id: 'mo-tu',
      text: 'Mở tủ đồ nghề',
      done: { flag: 'lock:tu' },
      hints: ['Tủ cần mã số.', 'Tìm mã quanh phòng.', 'Xem kệ gỉ sét: 427.'],
    },
    {
      id: 'tat-nuoc',
      text: 'Chặn nước rỉ',
      done: { flag: 'water-off' },
      hints: ['Ống thiếu van.', 'Van gỉ cần dụng cụ.', 'Ghép van gỉ với cờ lê, dùng lên ống.'],
    },
    {
      id: 'len-thang',
      text: 'Lên thang xoắn',
      done: { scene: 'thang' },
      hints: ['Cửa bị chặn.', 'Nước phải ngừng trước.', 'Chạm cửa sau khi chặn nước.'],
    },
  ],
  win: { all: [{ flag: 'water-off' }, { scene: 'thang' }] },
};
