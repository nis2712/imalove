import LZString from 'lz-string';

// ==========================================
// 🔧 URL COMPRESSION CODEC (lz-string + legacy fallback)
// ==========================================
export const compressAndEncode = (data) => {
  try {
    const jsonStr = JSON.stringify(data);
    return `z:${LZString.compressToEncodedURIComponent(jsonStr)}`;
  } catch (err) {
    console.error('Encode error:', err);
    return null;
  }
};

export const decodeAndDecompress = (encoded) => {
  try {
    if (!encoded) return null;
    if (encoded.startsWith('z:')) {
      const jsonStr = LZString.decompressFromEncodedURIComponent(encoded.slice(2));
      return jsonStr ? JSON.parse(jsonStr) : null;
    }
    // Backward compatibility with legacy base64 links
    const jsonStr = decodeURIComponent(escape(atob(encoded)));
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error('Decode error:', err);
    return null;
  }
};

// ==========================================
// ☁️ CLOUDINARY CONFIG & UPLOAD HELPERS
// ==========================================
const STORAGE_CLOUD_KEY = 'lc_cloudinary_cloud';
const STORAGE_PRESET_KEY = 'lc_cloudinary_preset';

export const getCloudinaryConfig = () => {
  const envCloud = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  const envPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();
  if (envCloud && envPreset) {
    return { cloudName: envCloud, uploadPreset: envPreset, source: 'env' };
  }
  if (typeof window !== 'undefined') {
    const localCloud = (window.localStorage.getItem(STORAGE_CLOUD_KEY) || '').trim();
    const localPreset = (window.localStorage.getItem(STORAGE_PRESET_KEY) || '').trim();
    if (localCloud && localPreset) {
      return { cloudName: localCloud, uploadPreset: localPreset, source: 'local' };
    }
  }
  return { cloudName: '', uploadPreset: '', source: 'none' };
};

export const saveLocalCloudinaryConfig = (cloudName, uploadPreset) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_CLOUD_KEY, cloudName.trim());
  window.localStorage.setItem(STORAGE_PRESET_KEY, uploadPreset.trim());
};

export const clearLocalCloudinaryConfig = () => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_CLOUD_KEY);
  window.localStorage.removeItem(STORAGE_PRESET_KEY);
};

export const resizeImageSource = (src, maxWidth = 800, quality = 0.72) => (
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = Math.round(height * (maxWidth / width));
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      canvas.toBlob(
        (blob) => resolve({ blob, dataUrl }),
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => reject(new Error('Gagal memproses gambar.'));
    img.src = src;
  })
);

export const readFileAsDataUrl = (file) => (
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  })
);

export const dataUrlToBlob = async (dataUrl) => {
  const res = await fetch(dataUrl);
  return res.blob();
};

export const uploadToCloudinary = async (blob, config) => {
  const { cloudName, uploadPreset } = config || getCloudinaryConfig();
  if (!cloudName || !uploadPreset) {
    throw new Error('Konfigurasi Cloudinary belum diisi.');
  }

  const formData = new FormData();
  formData.append('file', blob);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody?.error?.message || 'Upload foto ke Cloudinary gagal.');
  }

  const result = await response.json();
  if (!result?.secure_url) {
    throw new Error('URL foto dari Cloudinary tidak ditemukan.');
  }
  return result.secure_url;
};
