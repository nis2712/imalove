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

const cleanCredential = (value) => (
  String(value || '').trim().replace(/^['"]+|['"]+$/g, '').trim()
);

const formatCloudinaryErrorMessage = (rawMessage) => {
  const msg = String(rawMessage || '').trim();
  if (/unknown api key/i.test(msg)) {
    return 'Cloud Name Cloudinary tidak ditemukan (pastikan bukan API Key/Display Name)';
  }
  if (/upload preset/i.test(msg)) {
    return 'Upload Preset tidak ditemukan atau belum diset ke Unsigned';
  }
  return msg || 'Upload ke Cloudinary gagal.';
};

export const getCloudinaryConfig = () => {
  const envCloud = cleanCredential(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME);
  const envPreset = cleanCredential(import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET);
  if (envCloud && envPreset) {
    return { cloudName: envCloud, uploadPreset: envPreset, source: 'env' };
  }
  if (typeof window !== 'undefined') {
    const localCloud = cleanCredential(window.localStorage.getItem(STORAGE_CLOUD_KEY));
    const localPreset = cleanCredential(window.localStorage.getItem(STORAGE_PRESET_KEY));
    if (localCloud && localPreset) {
      return { cloudName: localCloud, uploadPreset: localPreset, source: 'local' };
    }
  }
  return { cloudName: '', uploadPreset: '', source: 'none' };
};

export const saveLocalCloudinaryConfig = (cloudName, uploadPreset) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_CLOUD_KEY, cleanCredential(cloudName));
  window.localStorage.setItem(STORAGE_PRESET_KEY, cleanCredential(uploadPreset));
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

const postUnsignedToCloudinary = async (resourceType, fileOrBlob, filename, config) => {
  const { cloudName, uploadPreset } = config || getCloudinaryConfig();
  if (!cloudName || !uploadPreset) {
    throw new Error('Konfigurasi Cloudinary belum diisi.');
  }

  const formData = new FormData();
  if (filename) {
    formData.append('file', fileOrBlob, filename);
  } else {
    formData.append('file', fileOrBlob);
  }
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(formatCloudinaryErrorMessage(errBody?.error?.message));
  }

  const result = await response.json();
  if (!result?.secure_url) {
    throw new Error('URL hasil upload Cloudinary tidak ditemukan.');
  }
  return result.secure_url;
};

export const uploadToCloudinary = (blob, config) => (
  postUnsignedToCloudinary('image', blob, null, config)
);

export const uploadCanvasJsonToCloudinary = async (canvasData, config) => {
  const jsonBlob = new Blob([JSON.stringify(canvasData)], { type: 'application/json' });
  const secureUrl = await postUnsignedToCloudinary('raw', jsonBlob, 'lovecanvas.json', config);
  const match = secureUrl.match(
    /^https:\/\/res\.cloudinary\.com\/([a-zA-Z0-9_-]+)\/raw\/upload\/([a-zA-Z0-9_/.-]+)$/
  );
  if (!match || match[2].includes('..') || match[2].startsWith('/')) {
    throw new Error('Format URL data Cloudinary tidak sesuai.');
  }
  return `c:${match[1]}/${match[2]}`;
};

export const parseRemoteCanvasRef = (hash) => {
  if (!hash || typeof hash !== 'string' || !hash.startsWith('c:')) return null;
  const body = hash.slice(2);
  const slashIdx = body.indexOf('/');
  if (slashIdx <= 0) return null;
  const cloudName = body.slice(0, slashIdx);
  const rest = body.slice(slashIdx + 1);
  if (
    !/^[a-zA-Z0-9_-]+$/.test(cloudName) ||
    !/^[a-zA-Z0-9_/.-]+$/.test(rest) ||
    rest.includes('..') ||
    rest.startsWith('/')
  ) {
    return null;
  }
  return `https://res.cloudinary.com/${cloudName}/raw/upload/${rest}`;
};

export const isRemoteCanvasHash = (hash) => parseRemoteCanvasRef(hash) !== null;

export const resolveCanvasFromHash = async (hash) => {
  if (!hash) return { status: 'empty', data: null };
  const remoteUrl = parseRemoteCanvasRef(hash);
  if (remoteUrl) {
    try {
      const response = await fetch(remoteUrl);
      if (!response.ok) return { status: 'invalid', data: null };
      const parsed = await response.json();
      if (!parsed || typeof parsed !== 'object' || !parsed.image) {
        return { status: 'invalid', data: null };
      }
      return { status: 'ok', data: parsed };
    } catch (err) {
      console.error('Remote canvas load error:', err);
      return { status: 'invalid', data: null };
    }
  }
  const decoded = decodeAndDecompress(hash);
  if (!decoded || typeof decoded !== 'object' || !decoded.image) {
    return { status: 'invalid', data: null };
  }
  return { status: 'ok', data: decoded };
};
