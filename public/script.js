const API = 'http://localhost:4000/api/qr';

// ─── GENERATE ─────────────────────────────────────────
async function generateQR() {
  const text = document.getElementById('qrInput').value.trim();
  if (!text) return alert('Please enter a URL or text');

  const btn = document.getElementById('generateBtn');
  btn.textContent = 'Generating...';
  btn.disabled = true;

  try {
    const res = await fetch(`${API}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error);

    document.getElementById('qrImage').src = data.qrImage;
    document.getElementById('qrTextDisplay').textContent = text;
    document.getElementById('qrResult').style.display = 'block';
    document.getElementById('downloadBtn').setAttribute('data-img', data.qrImage);
    document.getElementById('downloadBtn').setAttribute('data-text', text);

    loadHistory();
  } catch (err) {
    alert('Error: ' + err.message);
  } finally {
    btn.textContent = 'Generate QR';
    btn.disabled = false;
  }
}

function downloadQR() {
  const btn = document.getElementById('downloadBtn');
  const img = btn.getAttribute('data-img');
  const text = btn.getAttribute('data-text');

  const link = document.createElement('a');
  link.href = img;
  link.download = `qr-${Date.now()}.png`;
  link.click();
}

function copyText() {
  const text = document.getElementById('qrTextDisplay').textContent;
  navigator.clipboard.writeText(text);
  alert('Copied to clipboard!');
}

// Allow Enter key
document.getElementById('qrInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') generateQR();
});

// ─── SCAN ─────────────────────────────────────────────
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');

uploadArea.addEventListener('click', () => fileInput.click());

uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = '#1a1a2e';
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.style.borderColor = '#ccc';
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = '#ccc';
  const file = e.dataTransfer.files[0];
  if (file) handleScanFile(file);
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files[0]) handleScanFile(e.target.files[0]);
});

async function handleScanFile(file) {
  if (!file.type.startsWith('image/')) return alert('Please upload an image file');

  uploadArea.innerHTML = `<p>🔍 Scanning...</p>`;

  // Use jsQR to decode
  const img = new Image();
  const reader = new FileReader();

  reader.onload = (e) => {
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      uploadArea.innerHTML = `
        <p>📁 Click or drag & drop a QR code image</p>
        <p>Supports PNG, JPG, JPEG</p>
      `;

      if (code) {
        document.getElementById('scanValue').textContent = code.data;
        document.getElementById('scanResult').style.display = 'block';

        // If it's a URL, show open button
        const openBtn = document.getElementById('openUrlBtn');
        if (code.data.startsWith('http')) {
          openBtn.style.display = 'inline-block';
          openBtn.onclick = () => window.open(code.data, '_blank');
        } else {
          openBtn.style.display = 'none';
        }
      } else {
        alert('Could not read QR code. Try a clearer image.');
      }
    };
    img.src = e.target.result;
  };

  reader.readAsDataURL(file);
}

function copyScanResult() {
  const text = document.getElementById('scanValue').textContent;
  navigator.clipboard.writeText(text);
  alert('Copied to clipboard!');
}

// ─── HISTORY ──────────────────────────────────────────
async function loadHistory() {
  const res = await fetch(`${API}/history`);
  const history = await res.json();
  const grid = document.getElementById('historyGrid');

  if (!history.length) {
    grid.innerHTML = '<div class="empty">No QR codes generated yet</div>';
    return;
  }

  grid.innerHTML = history.map(h => `
    <div class="history-item">
      <img src="${h.qrImage}" alt="QR" />
      <div class="history-text">${h.text}</div>
      <div class="history-date">${new Date(h.createdAt).toLocaleDateString('en-IN')}</div>
      <button class="danger" onclick="deleteQR('${h._id}')">Delete</button>
    </div>
  `).join('');
}

async function deleteQR(id) {
  await fetch(`${API}/${id}`, { method: 'DELETE' });
  loadHistory();
}

function showTab(name, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  el.classList.add('active');
  if (name === 'history') loadHistory();
}

loadHistory();