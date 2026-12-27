import React, { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { X } from 'lucide-react';
import { SalonProvider, useSalon } from './context/SalonContext';
import AppRoutes from './routes/AppRoutes';
import LoadingScreen from './components/common/LoadingScreen';

function AppShell() {
  const { isLoading, loadingMessage, previewImage, setPreviewImage } = useSalon();
  const [initialSplash, setInitialSplash] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setInitialSplash(false), 1550);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {(initialSplash || isLoading) && (
        <LoadingScreen message={initialSplash ? 'PREPARING YOUR EXPERIENCE' : loadingMessage} />
      )}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="pk-img-pop relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-[#050505] p-3 text-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              aria-label="Close image preview"
              className="absolute top-4 right-4 z-10 rounded-full bg-black/60 p-2 text-white transition hover:bg-black"
            >
              <X size={18} />
            </button>
            <img
              src={previewImage.src}
              alt={previewImage.title || 'Preview'}
              className="max-h-[75vh] w-full rounded-2xl object-contain"
            />
            {(previewImage.title || previewImage.subtitle) && (
              <div className="px-2 pt-3 pb-1 text-center">
                {previewImage.title && (
                  <p className="text-sm font-bold text-[#F7E29C]">{previewImage.title}</p>
                )}
                {previewImage.subtitle && (
                  <p className="mt-0.5 text-xs text-slate-300">{previewImage.subtitle}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      <AppRoutes />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SalonProvider>
        <AppShell />
      </SalonProvider>
    </BrowserRouter>
  );
}
