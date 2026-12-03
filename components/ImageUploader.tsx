import React, { useRef, useState } from 'react';

interface Props {
  onImageSelect: (base64: string) => void;
  currentImage: string | null;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;
const COMPRESSION_TARGET_LENGTH = 2 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Görsel okunamadı.'));
      }
    };
    reader.onerror = () => reject(new Error('Görsel okunurken bir hata oluştu.'));
    reader.readAsDataURL(file);
  });
}

function optimizeImageDataUrl(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth, naturalHeight } = img;
      const needsResize =
        naturalWidth > MAX_IMAGE_DIMENSION || naturalHeight > MAX_IMAGE_DIMENSION;
      const needsCompress = dataUrl.length > COMPRESSION_TARGET_LENGTH;

      if (!needsResize && !needsCompress) {
        resolve(dataUrl);
        return;
      }

      const scale = needsResize
        ? Math.min(MAX_IMAGE_DIMENSION / naturalWidth, MAX_IMAGE_DIMENSION / naturalHeight)
        : 1;
      const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
      const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      let optimized = canvas.toDataURL('image/jpeg', 0.86);
      if (optimized.length > COMPRESSION_TARGET_LENGTH) {
        optimized = canvas.toDataURL('image/jpeg', 0.72);
      }

      resolve(optimized.length < dataUrl.length ? optimized : dataUrl);
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export const ImageUploader: React.FC<Props> = ({ onImageSelect, currentImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = async (file: File) => {
    setUploadError(null);

    if (!file.type.startsWith('image/')) {
      setUploadError('Lütfen geçerli bir görsel dosyası (JPG, PNG veya WEBP) seçin.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError('Dosya boyutu 10MB sınırını aşıyor. Lütfen daha küçük bir görsel yükleyin.');
      return;
    }

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      const optimizedDataUrl = await optimizeImageDataUrl(rawDataUrl);
      onImageSelect(optimizedDataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Görsel yüklenirken bir hata oluştu.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-8 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[300px] ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50/60 scale-[1.01]'
            : currentImage
              ? 'border-indigo-400 bg-indigo-50/30'
              : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
        />

        {currentImage ? (
          <div className="relative w-full h-full flex items-center justify-center">
            <img
              src={currentImage}
              alt="Preview"
              className="max-h-[400px] rounded-lg shadow-lg object-contain"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
              <span className="text-white font-medium">Değiştirmek için tıkla</span>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="bg-indigo-100 p-4 rounded-full inline-block mb-4">
              <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-gray-700">Ürün fotoğrafını yükle veya sürükle</p>
            <p className="text-sm text-gray-500 mt-2">JPG, PNG veya WEBP (Max 10MB)</p>
          </div>
        )}
      </div>

      {uploadError && (
        <p className="mt-3 text-sm text-red-600 text-center font-medium">{uploadError}</p>
      )}
    </div>
  );
};
