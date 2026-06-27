const video = document.getElementById('video');
const scanLine = document.getElementById('scanLine');
const scannerStatus = document.getElementById('scannerStatus');
const loading = document.getElementById('loading');
const statusBox = document.getElementById('statusBox');
const resultName = document.getElementById('resultName');

// Start webcam
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
    scanLine.style.display = 'block';
    scannerStatus.textContent = 'READY';
  })
  .catch(err => {
    showStatus('Could not access camera: ' + err.message, 'error');
  });

// Recognize face
function recognize() {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);

  const imageData = canvas.toDataURL('image/jpeg');

  // Show loading
  scannerStatus.textContent = 'SCANNING...';
  resultName.textContent = '';
  statusBox.style.display = 'none';
  loading.classList.add('active');

  // Send to Flask
  fetch('/recognize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageData })
  })
  .then(res => res.json())
  .then(data => {
    loading.classList.remove('active');

    if (data.success) {
      if (data.name === 'Unknown') {
        scannerStatus.textContent = 'NOT FOUND';
        resultName.textContent = '? Unknown';
        resultName.className = 'result-name unknown';
        showStatus('No match found in the system.', 'error');
      } else {
        scannerStatus.textContent = 'MATCH FOUND ✓';
        resultName.textContent = '✓ ' + data.name;
        resultName.className = 'result-name';
        showStatus('Identity confirmed: ' + data.name, 'success');
      }
    } else {
      scannerStatus.textContent = 'READY';
      showStatus('❌ ' + data.error, 'error');
    }
  })
  .catch(err => {
    loading.classList.remove('active');
    scannerStatus.textContent = 'READY';
    showStatus('❌ Something went wrong: ' + err.message, 'error');
  });
}

function showStatus(msg, type) {
  statusBox.textContent = msg;
  statusBox.className = 'status-box ' + type;
  statusBox.style.display = 'block';
}