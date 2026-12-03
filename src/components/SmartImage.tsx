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
}

export function SmartImage({
  src,
  alt,
  className = '',
  objectPosition = '50% 50%',
  scale = 1,
  fallbackLabel,
  loading = 'lazy',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFEAE0] via-[#E8E0D1] to-[#DDD3BE] text-[#625D55] p-6 text-center ${className}`}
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
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
      style={{
        objectPosition,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
      }}
    />
  );
}
