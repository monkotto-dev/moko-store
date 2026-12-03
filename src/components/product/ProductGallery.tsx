import { useEffect, useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import type { Product } from '../../types/store';
import { SmartImage } from '../SmartImage';

interface ProductGalleryProps {
  product: Product;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const [viewMode, setViewMode] = useState<'focus' | 'full'>('focus');
  const [zoomOpen, setZoomOpen] = useState(false);
  const zoomDialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(zoomDialogRef, zoomOpen);

  useEffect(() => {
    if (!zoomOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoomOpen]);

  return (
    <>
      <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
        <div className="relative group aspect-[4/3] w-full rounded-md overflow-hidden bg-[#EFEAE0] border border-[#1C1B19]/10">
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label={`Inspect ${product.name} full screen`}
            className="block w-full h-full cursor-zoom-in text-left"
          >
            <SmartImage
              src={product.image}
              alt={product.imageAlt}
              objectPosition={viewMode === 'focus' ? product.imageObjectPosition : '50% 50%'}
              scale={viewMode === 'focus' ? product.imageScale : 1}
              fallbackLabel={product.name}
              loading="eager"
              className="transition-all duration-500 ease-out"
            />
          </button>

          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label="Open full-screen zoom view"
            className="absolute bottom-3 right-3 h-9 px-3 rounded-md bg-[#1C1B19]/80 backdrop-blur-sm text-[#FBF9F5] hover:bg-[#1C1B19] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Inspect</span>
          </button>
        </div>

        {/* Framing Thumbnails */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            aria-pressed={viewMode === 'focus'}
            onClick={() => setViewMode('focus')}
            className={`group flex items-center gap-3 p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
              viewMode === 'focus'
                ? 'border-[#1C1B19] bg-[#FBF9F5]'
                : 'border-[#1C1B19]/12 bg-transparent hover:border-[#1C1B19]/30'
            }`}
          >
            <div className="w-14 sm:w-16 h-11 sm:h-12 rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0">
              <SmartImage
                src={product.image}
                alt={`${product.name} detail view`}
                objectPosition={product.imageObjectPosition}
                scale={product.imageScale}
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#1C1B19] truncate">Detail Framing</p>
              <p className="text-[11px] text-[#625D55] truncate">Focused piece study</p>
            </div>
          </button>

          <button
            type="button"
            aria-pressed={viewMode === 'full'}
            onClick={() => setViewMode('full')}
            className={`group flex items-center gap-3 p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
              viewMode === 'full'
                ? 'border-[#1C1B19] bg-[#FBF9F5]'
                : 'border-[#1C1B19]/12 bg-transparent hover:border-[#1C1B19]/30'
            }`}
          >
            <div className="w-14 sm:w-16 h-11 sm:h-12 rounded-sm overflow-hidden bg-[#EFEAE0] shrink-0">
              <SmartImage src={product.image} alt={`${product.name} collection view`} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#1C1B19] truncate">Studio Collection</p>
              <p className="text-[11px] text-[#625D55] truncate">Full styling context</p>
            </div>
          </button>
        </div>
      </div>

      {/* Full-Screen Zoom Inspection Lightbox */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141311]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen image of ${product.name}`}
          onClick={() => setZoomOpen(false)}
        >
          <div
            ref={zoomDialogRef}
            className="relative w-full max-w-4xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-[#F6F3EC]">
              <div>
                <p className="font-serif text-xl sm:text-2xl">{product.name}</p>
                <p className="text-xs text-[#C9AF79]">
                  {viewMode === 'focus' ? 'Detail Study' : 'Full Studio Collection'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Close zoom view"
                className="w-10 h-10 rounded-md bg-[#F6F3EC]/10 hover:bg-[#F6F3EC]/20 flex items-center justify-center text-[#F6F3EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-[4/3] w-full rounded-md overflow-hidden bg-[#1C1B19] border border-[#F6F3EC]/15">
              <SmartImage
                src={product.image}
                alt={product.imageAlt}
                objectPosition={viewMode === 'focus' ? product.imageObjectPosition : '50% 50%'}
                scale={viewMode === 'focus' ? product.imageScale : 1}
              />
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                aria-pressed={viewMode === 'focus'}
                onClick={() => setViewMode('focus')}
                className={`px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'focus'
                    ? 'bg-[#F6F3EC] text-[#1C1B19]'
                    : 'bg-[#F6F3EC]/12 text-[#F6F3EC] hover:bg-[#F6F3EC]/20'
                }`}
              >
                Detail Framing
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'full'}
                onClick={() => setViewMode('full')}
                className={`px-4 py-2 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'full'
                    ? 'bg-[#F6F3EC] text-[#1C1B19]'
                    : 'bg-[#F6F3EC]/12 text-[#F6F3EC] hover:bg-[#F6F3EC]/20'
                }`}
              >
                Full Studio View
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
