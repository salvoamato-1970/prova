(() => {
  'use strict';

  let currentBytes = new Uint8Array(16);
  let deferredPrompt = null;

  // DOM Elements
  const btnGenerate = document.getElementById('btn-generate');
  const btnInstall = document.getElementById('btn-install');
  const statusBadge = document.getElementById('status-badge');
  const optUppercase = document.getElementById('opt-uppercase');
  const optRfc4122 = document.getElementById('opt-rfc4122');

  const valHex = document.getElementById('val-hex');
  const valUuid = document.getElementById('val-uuid');
  const valBase64 = document.getElementById('val-base64');
  const valBase64Url = document.getElementById('val-base64url');
  const valBytes = document.getElementById('val-bytes');
  const binaryContainer = document.getElementById('binary-container');

  const bulkCount = document.getElementById('bulk-count');
  const bulkFormat = document.getElementById('bulk-format');
  const btnBulkGen = document.getElementById('btn-bulk-gen');
  const btnBulkCopy = document.getElementById('btn-bulk-copy');
  const btnExportTxt = document.getElementById('btn-export-txt');
  const btnExportJson = document.getElementById('btn-export-json');
  const btnExportCsv = document.getElementById('btn-export-csv');
  const bulkOutput = document.getElementById('bulk-output');
  const toast = document.getElementById('toast');

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 2000);
  }

  function getRandom128Bytes() {
    if (!window.crypto || !window.crypto.getRandomValues) {
      throw new Error('Web Crypto API non supportata in questo browser.');
    }
    const arr = new Uint8Array(16);
    window.crypto.getRandomValues(arr);
    return arr;
  }

  function formatBytes(bytes, upper, rfc4122) {
    const b = new Uint8Array(bytes);
    if (rfc4122) {
      // Version 4 (0100xxxx) and Variant 1 (10xxxxxx)
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
    }

    const hexArr = Array.from(b).map((byte) => byte.toString(16).padStart(2, '0'));
    let hex = hexArr.join('');
    let uuid = [
      hex.slice(0, 8),
      hex.slice(8, 12),
      hex.slice(12, 16),
      hex.slice(16, 20),
      hex.slice(20, 32)
    ].join('-');

    if (upper) {
      hex = hex.toUpperCase();
      uuid = uuid.toUpperCase();
    }

    let binaryStr = '';
    for (let i = 0; i < b.length; i++) {
      binaryStr += String.fromCharCode(b[i]);
    }
    const base64 = btoa(binaryStr);
    const base64url = base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const byteArrayStr = `[${Array.from(b).join(', ')}]`;

    return { bytes: b, hex, uuid, base64, base64url, byteArrayStr };
  }

  function renderSingle() {
    const upper = optUppercase.checked;
    const rfc = optRfc4122.checked;
    const formatted = formatBytes(currentBytes, upper, rfc);

    valHex.textContent = formatted.hex;
    valUuid.textContent = formatted.uuid;
    valBase64.textContent = formatted.base64;
    valBase64Url.textContent = formatted.base64url;
    valBytes.textContent = formatted.byteArrayStr;

    binaryContainer.innerHTML = '';
    formatted.bytes.forEach((byte, idx) => {
      const div = document.createElement('div');
      div.className = 'octet';
      const bin = byte.toString(2).padStart(8, '0');
      div.innerHTML = `<span>Byte ${idx.toString().padStart(2, '0')}</span>${bin}`;
      binaryContainer.appendChild(div);
    });
  }

  function regenerateSingle() {
    currentBytes = getRandom128Bytes();
    renderSingle();
  }

  function generateBulkList() {
    let count = parseInt(bulkCount.value, 10);
    if (isNaN(count) || count < 1) count = 1;
    if (count > 500) count = 500;
    bulkCount.value = count;

    const fmt = bulkFormat.value;
    const upper = optUppercase.checked;
    const rfc = optRfc4122.checked;
    const list = [];

    for (let i = 0; i < count; i++) {
      const f = formatBytes(getRandom128Bytes(), upper, rfc);
      list.push(f[fmt]);
    }
    return list;
  }

  function renderBulk() {
    const list = generateBulkList();
    bulkOutput.value = list.join('\n');
  }

  function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Esportato ${filename}`);
  }

  // Event Listeners
  btnGenerate.addEventListener('click', () => {
    regenerateSingle();
    showToast('Nuovo token 128-bit generato');
  });

  optUppercase.addEventListener('change', () => {
    renderSingle();
    renderBulk();
  });

  optRfc4122.addEventListener('change', () => {
    renderSingle();
    renderBulk();
  });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy');
      const text = document.getElementById(targetId).textContent;
      try {
        await navigator.clipboard.writeText(text);
        showToast('Copiato negli appunti!');
      } catch {
        showToast('Errore durante la copia');
      }
    });
  });

  btnBulkGen.addEventListener('click', () => {
    renderBulk();
    showToast('Lista massiva generata');
  });

  btnBulkCopy.addEventListener('click', async () => {
    if (!bulkOutput.value) return;
    try {
      await navigator.clipboard.writeText(bulkOutput.value);
      showToast('Lista copiata negli appunti!');
    } catch {
      showToast('Errore durante la copia');
    }
  });

  btnExportTxt.addEventListener('click', () => {
    if (!bulkOutput.value) renderBulk();
    downloadFile(bulkOutput.value, 'csprng-128bit-tokens.txt', 'text/plain;charset=utf-8');
  });

  btnExportJson.addEventListener('click', () => {
    if (!bulkOutput.value) renderBulk();
    const lines = bulkOutput.value.split('\n').filter(Boolean);
    const payload = {
      algorithm: 'WebCrypto CSPRNG (128-bit)',
      generatedAt: new Date().toISOString(),
      format: bulkFormat.value,
      count: lines.length,
      tokens: lines
    };
    downloadFile(JSON.stringify(payload, null, 2), 'csprng-128bit-tokens.json', 'application/json');
  });

  btnExportCsv.addEventListener('click', () => {
    if (!bulkOutput.value) renderBulk();
    const lines = bulkOutput.value.split('\n').filter(Boolean);
    const csv = ['index,token', ...lines.map((t, i) => `${i + 1},"${t}"`)].join('\n');
    downloadFile(csv, 'csprng-128bit-tokens.csv', 'text/csv;charset=utf-8');
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      regenerateSingle();
      showToast('Nuovo token 128-bit generato');
    }
  });

  // Online / Offline indicator
  function updateOnlineStatus() {
    if (navigator.onLine) {
      statusBadge.textContent = 'CSPRNG Locale • Pronto';
      statusBadge.classList.remove('offline');
    } else {
      statusBadge.textContent = 'Modalità Offline • Attiva';
      statusBadge.classList.add('offline');
    }
  }
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  // PWA Install Prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    btnInstall.classList.remove('hidden');
  });

  btnInstall.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      btnInstall.classList.add('hidden');
    }
    deferredPrompt = null;
  });

  window.addEventListener('appinstalled', () => {
    btnInstall.classList.add('hidden');
    showToast('App installata sul dispositivo!');
  });

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Registrazione Service Worker fallita:', err);
      });
    });
  }

  // Initial generation
  regenerateSingle();
  renderBulk();
})();
