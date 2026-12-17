export function download(blob, name) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  document.body.append(link);
  try { link.click(); }
  finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}

function shareData(blob, name) {
  if (!navigator.share || !navigator.canShare) return null;
  try {
    const data = { files: [new File([blob], name, { type: blob.type })] };
    return navigator.canShare(data) ? data : null;
  } catch { return null; }
}

export function bindFile(button, blob, name, status) {
  button.disabled = false;
  button.onclick = () => {
    try { download(blob, name); }
    catch { status.textContent = 'Không tải được tệp. Hãy thử lại.'; }
  };
  const controls = button.parentElement;
  const existing = controls.querySelector('#share-file');
  const data = shareData(blob, name);
  if (!data) return existing?.remove();
  const share = existing ?? document.createElement('button');
  share.id = 'share-file';
  share.textContent = 'Chia sẻ tệp';
  share.onclick = async () => {
    try { await navigator.share(data); }
    catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Không chia sẻ được. Hãy tải tệp về máy.';
    }
  };
  if (!existing) controls.append(share);
}
