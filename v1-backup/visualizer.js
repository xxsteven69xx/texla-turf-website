/* Texla Turf — Visualizer JS
   Ported from original site visualizer.html
   API: https://vercel-blue-alpha-66.vercel.app/api/transform
*/

(function () {
  'use strict';

  const API_ENDPOINT    = 'https://vercel-blue-alpha-66.vercel.app/api/transform';
  const OUTPUT_SIZE     = 1024;
  const TARGET_MAX_BYTES = 1.8 * 1024 * 1024;
  const START_JPEG_QUALITY = 0.88;
  const MIN_JPEG_QUALITY   = 0.6;

  const $ = id => document.getElementById(id);

  const fileInput         = $('fileInput');
  const dropzone          = $('dropzone');
  const previewSection    = $('previewSection');
  const previewThumb      = $('previewThumb');
  const previewName       = $('previewName');
  const previewSize       = $('previewSize');
  const changeFileBtn     = $('changeFileBtn');
  const instructionsInput = $('instructionsInput');
  const charCount         = $('charCount');
  const transformButton   = $('transformButton');
  const reprocessButton   = $('reprocessButton');
  const loadingSection    = $('loadingSection');
  const loadingText       = $('loadingText');
  const progressFill      = $('progressFill');
  const resultSection     = $('resultSection');
  const beforeImage       = $('beforeImage');
  const afterImage        = $('afterImage');
  const slider            = $('beforeAfterSlider');
  const downloadBtn       = $('downloadBtn');
  const downloadOriginalBtn = $('downloadOriginalBtn');
  const shareBtn          = $('shareBtn');
  const newPhotoBtn       = $('newPhotoBtn');
  const toastContainer    = $('toastContainer');

  let selectedFile      = null;
  let sliderInitialized = false;
  let transformedDataUrl = null;
  let originalDataUrl    = null;

  /* ---- Toast ---- */
  function showToast(message, type = 'error', duration = 5000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = document.createElement('span');
    icon.textContent = type === 'error' ? '✕' : '✓';
    icon.style.fontWeight = '700';

    const msg = document.createElement('span');
    msg.className = 'toast-message';
    msg.textContent = String(message ?? '');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close';
    closeBtn.textContent = '✕';
    closeBtn.setAttribute('aria-label', 'Dismiss');

    toast.append(icon, msg, closeBtn);
    toastContainer.appendChild(toast);

    const close = () => {
      toast.style.animation = 'slideOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    };
    closeBtn.onclick = close;
    if (duration > 0) setTimeout(close, duration);
  }

  /* ---- File size helpers ---- */
  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function bytesFromDataUrl(dataUrl) {
    const comma = dataUrl.indexOf(',');
    const b64 = dataUrl.slice(comma + 1);
    const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
    return (b64.length * 3) / 4 - padding;
  }

  /* ---- Image helpers ---- */
  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  function loadImage(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = dataUrl;
    });
  }

  async function toSquareJpegDataUrl(file) {
    const dataUrl = await readFileAsDataURL(file);
    const img = await loadImage(dataUrl);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;

    // Scale to fill, center-crop
    const scale = Math.max(OUTPUT_SIZE / img.width, OUTPUT_SIZE / img.height);
    const dw = Math.round(img.width * scale);
    const dh = Math.round(img.height * scale);
    const dx = Math.round((OUTPUT_SIZE - dw) / 2);
    const dy = Math.round((OUTPUT_SIZE - dh) / 2);
    ctx.drawImage(img, dx, dy, dw, dh);

    let q = START_JPEG_QUALITY;
    let out = canvas.toDataURL('image/jpeg', q);
    while (bytesFromDataUrl(out) > TARGET_MAX_BYTES && q > MIN_JPEG_QUALITY) {
      q = Math.max(MIN_JPEG_QUALITY, q - 0.06);
      out = canvas.toDataURL('image/jpeg', q);
    }
    return out;
  }

  /* ---- Progress ---- */
  function updateProgress(step, percent, text) {
    progressFill.style.width = percent + '%';
    loadingText.textContent = text;

    ['step1', 'step2', 'step3'].forEach((id, i) => {
      const el = $(id);
      if (!el) return;
      const icon = el.querySelector('.step-icon');
      if (i < step) {
        el.classList.add('done');
        el.classList.remove('active');
        if (icon) icon.textContent = '✓';
      } else if (i === step) {
        el.classList.add('active');
        el.classList.remove('done');
        if (icon) icon.textContent = '⟳';
      } else {
        el.classList.remove('done', 'active');
        if (icon) icon.textContent = '○';
      }
    });
  }

  /* ---- File handling ---- */
  function handleFile(file) {
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) {
      showToast('File must be less than 40MB');
      return;
    }
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file');
      return;
    }
    selectedFile = file;
    const reader = new FileReader();
    reader.onload = e => {
      previewThumb.src = e.target.result;
      previewName.textContent = file.name.length > 28
        ? file.name.slice(0, 25) + '...'
        : file.name;
      previewSize.textContent = formatBytes(file.size);
      dropzone.style.display = 'none';
      previewSection.style.display = 'block';
      transformButton.disabled = false;
    };
    reader.readAsDataURL(file);
  }

  // Drag & drop
  dropzone.addEventListener('dragover', e => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone.addEventListener('dragleave', e => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
  });
  dropzone.addEventListener('drop', e => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    handleFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', e => handleFile(e.target.files[0]));

  changeFileBtn.addEventListener('click', () => {
    dropzone.style.display = 'block';
    previewSection.style.display = 'none';
    selectedFile = null;
    transformButton.disabled = true;
    reprocessButton.disabled = true;
    fileInput.value = '';
  });

  instructionsInput.addEventListener('input', () => {
    charCount.textContent = instructionsInput.value.length;
  });

  /* ---- Main transform ---- */
  async function processImage() {
    if (!selectedFile) {
      showToast('Please select an image first');
      return;
    }

    loadingSection.style.display = 'block';
    resultSection.style.display = 'none';
    transformButton.disabled = true;
    reprocessButton.disabled = true;
    loadingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      updateProgress(0, 20, 'Preparing your image...');
      const squared = await toSquareJpegDataUrl(selectedFile);
      originalDataUrl = squared;
      beforeImage.src = squared;

      updateProgress(1, 50, 'Sending to AI...');
      const instructions = instructionsInput.value.trim().slice(0, 400);
      const resp = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: squared, instructions })
      });

      updateProgress(2, 80, 'Generating turf visualization...');

      if (!resp.ok) {
        const text = await resp.text();
        let msg = 'Failed to transform image';
        try { msg = JSON.parse(text).error || msg; } catch (_) { msg = text || msg; }
        throw new Error(msg);
      }

      const data = await resp.json();
      if (!data.success) throw new Error(data.error || 'Transformation failed');

      transformedDataUrl = data.transformed;
      afterImage.src = transformedDataUrl;
      updateProgress(3, 100, 'Complete!');

      setTimeout(() => {
        loadingSection.style.display = 'none';
        resultSection.style.display = 'block';

        let loaded = 0;
        const onLoad = () => {
          loaded++;
          if (loaded === 2) {
            if (!sliderInitialized) {
              initializeSlider();
              sliderInitialized = true;
            }
            updateSliderPosition(50);
          }
        };
        beforeImage.onload = onLoad;
        afterImage.onload = onLoad;
        if (beforeImage.complete) onLoad();
        if (afterImage.complete) onLoad();

        resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast('Done! Drag the slider to compare.', 'success', 4000);
      }, 500);

    } catch (err) {
      console.error(err);
      showToast(err.message || 'Something went wrong. Please try again.');
      loadingSection.style.display = 'none';
    } finally {
      transformButton.disabled = !selectedFile;
      reprocessButton.disabled = !selectedFile;
    }
  }

  transformButton.addEventListener('click', processImage);
  reprocessButton.addEventListener('click', processImage);

  /* ---- Slider ---- */
  function updateSliderPosition(pct) {
    const p = Math.max(0, Math.min(100, pct));
    afterImage.style.clipPath = `inset(0 0 0 ${p}%)`;
    const handle = slider.querySelector('.slider-handle');
    const line = slider.querySelector('.slider-line');
    if (handle) handle.style.left = `${p}%`;
    if (line) line.style.left = `${p}%`;
  }

  function initializeSlider() {
    let dragging = false;
    const getX = e => e.touches?.[0]?.clientX ?? e.clientX;
    const start = e => { e.preventDefault(); dragging = true; move(e); };
    const move = e => {
      if (!dragging) return;
      const rect = slider.getBoundingClientRect();
      const x = getX(e) - rect.left;
      updateSliderPosition((x / rect.width) * 100);
    };
    const end = () => { dragging = false; };

    slider.addEventListener('mousedown', start);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    slider.addEventListener('touchstart', start, { passive: false });
    window.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);
  }

  /* ---- Download / Share ---- */
  function downloadImage(dataUrl, filename) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  downloadBtn.addEventListener('click', () => {
    if (transformedDataUrl) {
      downloadImage(transformedDataUrl, 'texlaturf-result.jpg');
      showToast('Downloading...', 'success', 2000);
    }
  });

  downloadOriginalBtn.addEventListener('click', () => {
    if (originalDataUrl) {
      downloadImage(originalDataUrl, 'texlaturf-original.jpg');
      showToast('Downloading...', 'success', 2000);
    }
  });

  shareBtn.addEventListener('click', async () => {
    if (!transformedDataUrl) return;
    if (navigator.share) {
      try {
        const blob = await fetch(transformedDataUrl).then(r => r.blob());
        const file = new File([blob], 'texlaturf-result.jpg', { type: 'image/jpeg' });
        await navigator.share({
          title: 'My Turf Transformation — Texla Turf',
          text: 'See how my yard would look with artificial turf from Texla Turf!',
          files: [file]
        });
      } catch (err) {
        if (err.name !== 'AbortError') showToast('Unable to share. Try downloading instead.');
      }
    } else {
      showToast('Download the image to share it', 'success', 3000);
    }
  });

  newPhotoBtn.addEventListener('click', () => {
    resultSection.style.display = 'none';
    dropzone.style.display = 'block';
    previewSection.style.display = 'none';
    selectedFile = null;
    transformButton.disabled = true;
    reprocessButton.disabled = true;
    fileInput.value = '';
    instructionsInput.value = '';
    charCount.textContent = '0';
    transformedDataUrl = null;
    originalDataUrl = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

})();
