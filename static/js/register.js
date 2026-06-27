const video = document.getElementById('video');
const scanLine = document.getElementById('scanLine');
const scannerStatus = document.getElementById('scannerStatus');
const loading = document.getElementById('loading');
const statusBox = document.getElementById('statusBox');

// Start webcam
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    video.srcObject = stream;
    scanLine.style.display = 'block';
    scannerStatus.textContent = 'ALIGN FACE';
  })
  .catch(err => {
    showStatus('Could not access camera: ' + err.message, 'error');
  });

// Capture photo and send to Flask
function capture() {
  const name = document.getElementById('name').value.trim();
  if (!name) {
    showStatus('Please enter your name first.', 'error');
    return;
  }

  // Draw the current video frame to a hidden canvas
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);

  // Convert to base64
  const imageData = canvas.toDataURL('image/jpeg');

  // Show loading
  scannerStatus.textContent = 'SCANNING...';
  loading.classList.add('active');

  // Send to Flask
  fetch('/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: name, image: imageData })
  })
  .then(res => res.json())
  .then(data => {
    loading.classList.remove('active');
    if (data.success) {
      scannerStatus.textContent = 'REGISTERED ✓';
      showStatus('✅ ' + data.message, 'success');
    } else {
      scannerStatus.textContent = 'ALIGN FACE';
      showStatus('❌ ' + data.error, 'error');
    }
  })
  .catch(err => {
    loading.classList.remove('active');
    scannerStatus.textContent = 'ALIGN FACE';
    showStatus('❌ Something went wrong: ' + err.message, 'error');
  });
}

function showStatus(msg, type) {
  statusBox.textContent = msg;
  statusBox.className = 'status-box ' + type;
  statusBox.style.display = 'block';
}