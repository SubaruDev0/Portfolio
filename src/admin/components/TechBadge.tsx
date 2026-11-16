import React, { useState } from 'react';
import { Briefcase, Star } from 'lucide-react';
import es from '@/i18n/dictionaries/es';
import { resolveTech } from '@/utils/tech-icon';

// Admin-only React copy of the badge. The public site uses `src/components/TechBadge.astro`.

interface TechBadgeProps {
  name: string;
  showName?: boolean;
  className?: string;
  variant?: 'default' | 'small';
  isDarkMode?: boolean;
}

export default function TechBadge({ 
  name: rawName, 
  showName = true, 
  className = "", 
  variant = 'default',
  isDarkMode = true
}: TechBadgeProps) {
  const [error, setError] = useState(false);
  
  const { displayName, visibleName: visibleDisplayName, slug, kind, iconUrl: darkIconUrl } = resolveTech(rawName, es.filters);
  const isProductionFilter = kind === 'production';
  const isFeaturedFilter = kind === 'featured';
  const iconUrl = kind === 'simple-icon' && !isDarkMode ? darkIconUrl.replace(/\/white$/, '/black') : darkIconUrl;

  // Reset the load error when the technology changes.
  React.useEffect(() => {
    setError(false);
  }, [rawName]);

  const isSmall = variant === 'small';

  return (
    <div 
      className={`flex items-center gap-2 ${isSmall ? 'px-2 py-1' : 'px-3 py-2'} backdrop-blur-md border rounded-xl group/tech transition-all duration-700 cursor-default relative ${className} ${
        isDarkMode 
          ? 'bg-black/60 border-white/10 hover:border-white/40 hover:!bg-black group-hover:bg-black/80' 
          : 'bg-white/60 border-black/10 hover:border-black/20 hover:!bg-white group-hover:bg-white/80 shadow-sm'
      }`}
    >
      <div className={`${isSmall ? 'w-4 h-4' : 'w-5 h-5'} relative flex items-center justify-center opacity-100 group-hover/tech:scale-110 transition-all duration-700 uppercase`}>
        {isProductionFilter ? (
          <Briefcase size={isSmall ? 14 : 16} className={isDarkMode ? "text-emerald-400" : "text-emerald-600"} fill="currentColor" />
        ) : isFeaturedFilter ? (
          <Star size={isSmall ? 14 : 16} className={isDarkMode ? "text-amber-400" : "text-amber-500"} fill="currentColor" />
        ) : error ? (
          <div className="text-[10px] opacity-10 font-bold tracking-tighter overflow-hidden whitespace-nowrap">
            {slug.substring(0, 4)}
          </div>
        ) : (
          <img
            src={iconUrl}
            alt={displayName}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 w-full h-full object-contain transition-all ${
                ['java', 'videojuego', 'videojuegos'].includes(displayName.toLowerCase())
                  ? (isDarkMode ? 'brightness-0 invert opacity-90 group-hover:opacity-100' : 'opacity-90 group-hover:opacity-100')
                  : ''
            }`}
            onError={() => setError(true)}
          />
        )}
      </div>

	      {showName ? (
        <span className={`${isSmall ? 'text-[8px]' : 'text-[10px]'} font-black uppercase tracking-[0.2em] transition-colors duration-500 ${
            isDarkMode ? 'text-gray-400 group-hover/tech:text-white' : 'text-slate-900 group-hover/tech:text-black'
        }`}>
          {visibleDisplayName}
        </span>
      ) : (
        /* Tooltip para cuando no hay nombre visible (en las tarjetas) */
        <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/95 border border-white/20 rounded-lg text-[10px] uppercase tracking-[0.2em] text-white opacity-0 group-hover/tech:opacity-100 transition-all duration-500 pointer-events-none whitespace-nowrap z-50 shadow-2xl">
          {visibleDisplayName}
        </span>
      )}
    </div>
  );
}
