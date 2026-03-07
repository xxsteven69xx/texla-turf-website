/* ============================================
   TEXLA TURF — AI Visualizer
   Uses Vercel serverless endpoint for image transformation
   ============================================ */

(function() {
  // Use local proxy on localhost to avoid CORS, direct API on production
  const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? '/api/transform'
    : 'https://vercel-blue-alpha-66.vercel.app/api/transform';
  const MAX_SIZE = 1024;
  const QUALITY_START = 0.88;
  const QUALITY_MIN = 0.6;
  const MAX_BYTES = 1.8 * 1024 * 1024; // ~1.8MB target

  const fileInput = document.getElementById('vizFile');
  const uploadArea = document.getElementById('vizUpload');
  const instructionsInput = document.getElementById('vizInstructions');
  const transformBtn = document.getElementById('vizTransform');
  const loading = document.getElementById('vizLoading');
  const preview = document.getElementById('vizPreview');
  const error = document.getElementById('vizError');
  const originalImg = document.getElementById('vizOriginal');
  const resultImg = document.getElementById('vizResult');
  const downloadWrap = document.getElementById('vizDownload');
  const downloadLink = document.getElementById('vizDownloadLink');

  let currentImageData = null;

  // Drag and drop
  ['dragenter', 'dragover'].forEach(evt => {
    uploadArea.addEventListener(evt, e => {
      e.preventDefault();
      uploadArea.classList.add('--dragover');
    });
  });
  ['dragleave', 'drop'].forEach(evt => {
    uploadArea.addEventListener(evt, e => {
      e.preventDefault();
      uploadArea.classList.remove('--dragover');
    });
  });
  uploadArea.addEventListener('drop', e => {
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFile(files[0]);
  });

  // File input change
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) handleFile(fileInput.files[0]);
  });

  // Process image file
  function handleFile(file) {
    if (!file.type.startsWith('image/')) {
      showError('Please upload an image file (JPG or PNG).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showError('Image too large. Please use a file under 10MB.');
      return;
    }

    hideError();
    const reader = new FileReader();
    reader.onload = (e) => {
      processImage(e.target.result);
    };
    reader.readAsDataURL(file);
  }

  // Crop/scale to 1024x1024 square JPEG
  function processImage(dataUrl) {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = MAX_SIZE;
      canvas.height = MAX_SIZE;
      const ctx = canvas.getContext('2d');

      // Center crop to square
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;

      ctx.drawImage(img, sx, sy, size, size, 0, 0, MAX_SIZE, MAX_SIZE);

      // Compress to target size
      let quality = QUALITY_START;
      let result = canvas.toDataURL('image/jpeg', quality);

      while (result.length > MAX_BYTES && quality > QUALITY_MIN) {
        quality -= 0.05;
        result = canvas.toDataURL('image/jpeg', quality);
      }

      currentImageData = result;
      transformBtn.disabled = false;

      // Show upload feedback
      uploadArea.querySelector('.viz-upload__text').textContent = 'Photo loaded ✓ — click to change';
      uploadArea.querySelector('.viz-upload__icon').textContent = '✅';
    };
    img.src = dataUrl;
  }

  // Transform button
  transformBtn.addEventListener('click', async () => {
    if (!currentImageData) return;

    hideError();
    preview.classList.remove('--active');
    downloadWrap.classList.remove('--active');
    loading.classList.add('--active');
    transformBtn.disabled = true;

    const instructions = instructionsInput.value.trim() ||
      'Replace all grass, dirt, and ground areas with realistic, high-quality artificial turf. Keep all structures, hardscape, and non-ground elements unchanged.';

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: currentImageData,
          instructions: instructions
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Transformation failed. Please try again.');
      }

      // Show results
      originalImg.src = currentImageData;
      resultImg.src = data.transformed;
      downloadLink.href = data.transformed;
      preview.classList.add('--active');
      downloadWrap.classList.add('--active');

    } catch (err) {
      showError(err.message || 'Something went wrong. Please try again.');
    } finally {
      loading.classList.remove('--active');
      transformBtn.disabled = false;
    }
  });

  function showError(msg) {
    error.textContent = msg;
    error.classList.add('--active');
  }

  function hideError() {
    error.classList.remove('--active');
  }

})();
