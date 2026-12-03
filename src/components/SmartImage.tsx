import { useState } from 'react';
import { Package } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  scale?: number;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function SmartImage({
  src,
  alt,
  className = '',
  objectPosition = '50% 50%',
  scale = 1,
  fallbackLabel,
  loading = 'lazy',
  fetchPriority,
}: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;

  if (failed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEAE0] via-[#E8E0D1] to-[#DDD3BE] text-[#625D55] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-7 h-7 stroke-[1.5] text-[#9A7B3E] mb-2" />
        <span className="font-serif text-base text-[#1C1B19]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`w-full h-full overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding={loading === 'eager' ? 'sync' : 'async'}
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className="w-full h-full object-cover"
        style={{
          objectPosition,
          transform: scale !== 1 ? `scale(${scale})` : undefined,
        }}
      />
    </div>
  );
}
