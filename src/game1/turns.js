export const turns = {
  F1: ['wharf', 'Viễn đã bỏ phiếu báo nguy vào túi áo. Ngoài kia, Sáo Nâu vẫn gọi về bến.'],
  F2: ['boat-deck', 'Tàu đã im tiếng bốn phút rồi đèn mới tắt. Vậy lúc ấy trên tháp đã xảy ra chuyện gì?'],
  F3: ['generator', 'Máy vẫn nổ đều sau vách kho. Ai đó đã kéo màn che ngọn đèn.'],
  F4: ['lamp-door', 'Sau tiếng rè là giọng một cô gái gọi cha. Minh đã nghe thấy.'],
  F5: ['boot-print', 'Gót giày in tới Bậc Tây rồi mất hút. Bên kia mặt nước, một con tàu đang quay mũi.'],
  B1: ['wharf', 'Người soát vé chỉ nhớ ba cái bóng đi qua cầu. Còn cái bóng thứ tư trên boong thì sao?'],
  B2: ['boat-deck', 'Giàn phát đã gãy. Trên boong, người lái chỉ còn biết nhìn theo đèn.'],
  B3: ['boat-bow', 'Hai đốm trắng dẫn thẳng vào đá. Khi một đốm vụt tắt, mũi tàu mới có cơ hội tránh đi.'],
  B4: ['shore-night', 'Có người xách đèn chạy dọc ghềnh. Sáo Nâu rẽ theo những nhịp chớp ấy.'],
  B5: ['hook-a', 'Bốn bàn tay bám lấy mạn kéo người thứ tư lên. Trên đảo, người ta vẫn đợi ông về.'],
  B6: ['dusk-sky', 'Qua nửa đêm, giọng Minh lại vang lên trên sóng. Trong phòng trực chẳng còn ai.'],
};

export const audience = {
  family: ['Chỉ gửi cho Yên', 'Yên nghe trọn lời cha. Ngoài bến, mọi người vẫn đổ lỗi cho ông.'],
  port: ['Phát cho cả bến', 'Cả bến biết vì sao Minh che đèn. Lời riêng của cha con Yên cũng theo loa ra biển.'],
};

export function correction(game, state) {
  const focus = game.current(state);
  const { missing, extra } = game.grade(state);
  const [wrong] = extra;
  if (wrong) {
    const [from, relation, to] = wrong;
    const reversed = focus.evidence.flat().some(edge => edge[0] === to && edge[1] === relation && edge[2] === from);
    const reason = reversed ? 'Bạn đang nối ngược chiều.' : `Bạn thử tìm lại ý “${focus.slots[missing[0]?.group] ?? focus.title}”.`;
    return `${reason} Vào Nối ý, mở Đã nối rồi gỡ cặp ${from} và ${to}.`;
  }
  const field = missing.find(item => item.field)?.field;
  if (!field) return focus.retry;
  const tip = { recipient:'Đọc tên cạnh dấu NHẬN ở D09.c.', order:focus.id === 'F1' ? 'Soi lời hằn trên giấy than D10.b.' : focus.retry,
    shift:'Máy chạy nhanh thì phải trừ phút.', speaker:'Người bấm nút chưa chắc đã nói.', current:'Đọc kim ngay khi màn khép.' };
  return `${focus.fields[field].label} chưa khớp. ${tip[field] ?? focus.retry}`;
}

export function layerError(name, spec, values) {
  const tips = {
    carbon:'Đổi mặt để răng sứt nằm bên phải.', clocks:'Thử lùi giờ đỏ đến khi hai tiếng chuông trùng nhau.',
    photo:'Ảnh sau in giờ đỏ. Bạn đổi sang giờ tháp nhé.', call:'Đổi giờ gọi màu đỏ rồi so với sổ trực.',
    sole:values.mirror ? 'Hai đinh đang ngược bên. Thử giữ nguyên mặt.' : 'Xoay mũi sao cho hai đinh cùng khít.',
    chart:'Che thử từng đèn xem khi nào cả hai tia cùng mất.', ticket:'Lật ngang cho khía đen ôm lấy khía đỏ.',
    shares:'Bạn trừ cân sọt rồi hãy tính phần của máy.', bell:'Dịch giờ đỏ lùi lại cho cả hai cặp trùng nhau.',
    break:'Bạn tính từ lúc tàu im đến khi màn khép, theo giờ tháp.', reef:'Kéo tia qua phao đến hàng 4, đừng dừng ở hàng 2.',
    pulse:'Khoảng nghỉ dài nằm ngay trước nhóm đầu.', sight:'Nhìn từ tàu nên hai mép đổi bên.',
    rail:'Tính từ lúc hai mạn chạm nhau, đừng đếm từ lúc dây tuột.', return:'Bạn đếm cả phút sau nửa đêm nhé.',
    burst:'Cộng từng khoảng giây và nhớ đổi phút sau giây 59.',
  };
  for (const [key,expected] of Object.entries(spec.expected)) {
    if (key === 'columns') {
      const left = values.columns?.[0] !== expected[0];
      if (!left && values.columns?.[1] === expected[1]) continue;
      if (name === 'carbon') return `Lỗ ${left ? 'trái' : 'phải'} chưa khớp. Đếm lại cột sau khi lật, từ trái sang phải.`;
      return `Cột ${left ? 'cũ' : 'mới'} chưa khớp. Bạn kéo tia lên hàng 4 nhé.`;
    }
    if (values[key] !== expected) {
      const label = spec.controls?.[key]?.[0];
      return (label ? `${label} chưa khớp. ` : '') + tips[name];
    }
  }
  return tips[name];
}
