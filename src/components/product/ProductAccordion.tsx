import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { Product } from '../../types/store';

interface ProductAccordionProps {
  product: Product;
}

export function ProductAccordion({ product }: ProductAccordionProps) {
  const [openSection, setOpenSection] = useState<'story' | 'specs' | 'care' | null>('story');

  const toggle = (section: 'story' | 'specs' | 'care') => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  return (
    <div className="border-t border-[#1C1B19]/12 divide-y divide-[#1C1B19]/12">
      <div>
        <button
          type="button"
          aria-expanded={openSection === 'story'}
          onClick={() => toggle('story')}
          className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-[#1C1B19] cursor-pointer"
        >
          <span>Craft &amp; Provenance</span>
          <ChevronDown
            className={`w-4 h-4 text-[#625D55] transition-transform ${
              openSection === 'story' ? 'rotate-180' : ''
            }`}
          />
        </button>
        {openSection === 'story' && (
          <div className="pb-4 text-sm text-[#625D55] space-y-2 leading-relaxed">
            <p>{product.story}</p>
            <p className="text-xs text-[#7D612D] font-medium pt-1">
              Origin: {product.origin}
            </p>
          </div>
        )}
      </div>

      <div>
        <button
          type="button"
          aria-expanded={openSection === 'specs'}
          onClick={() => toggle('specs')}
          className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-[#1C1B19] cursor-pointer"
        >
          <span>Materials &amp; Dimensions</span>
          <ChevronDown
            className={`w-4 h-4 text-[#625D55] transition-transform ${
              openSection === 'specs' ? 'rotate-180' : ''
            }`}
          />
        </button>
        {openSection === 'specs' && (
          <div className="pb-4 text-sm text-[#625D55] space-y-2">
            <p>
              <span className="font-medium text-[#1C1B19]">Material:</span>{' '}
              {product.material}
            </p>
            <p className="font-mono text-xs text-[#32302C]">
              {product.dimensions}
            </p>
          </div>
        )}
      </div>

      <div>
        <button
          type="button"
          aria-expanded={openSection === 'care'}
          onClick={() => toggle('care')}
          className="w-full py-4 flex items-center justify-between text-left text-sm font-medium text-[#1C1B19] cursor-pointer"
        >
          <span>Care &amp; Returns</span>
          <ChevronDown
            className={`w-4 h-4 text-[#625D55] transition-transform ${
              openSection === 'care' ? 'rotate-180' : ''
            }`}
          />
        </button>
        {openSection === 'care' && (
          <div className="pb-4 text-sm text-[#625D55] space-y-2 leading-relaxed">
            <p>{product.care}</p>
            <p className="flex items-center gap-1.5 text-xs text-[#32302C]">
              <Check className="w-3.5 h-3.5 text-[#2D5E2A]" />
              7-day easy exchange at Thongju showroom or via courier.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
