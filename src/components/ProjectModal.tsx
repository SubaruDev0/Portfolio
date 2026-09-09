'use client';

import React, { Fragment } from 'react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import { Project } from '@/types';
import { X, Github, ExternalLink, Code, Star, Briefcase, CheckCircle, Maximize2, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import TechBadge from './TechBadge';
import { motion, AnimatePresence } from 'framer-motion';
import { useI18n } from '@/i18n/context';

// framer-motion wrapper so next/image can animate like the previous motion.img
const MotionImage = motion.create(Image);

interface ProjectModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
  themeColor: string;
  isDarkMode?: boolean;
}

function ImageLightbox({ 
  images, 
  currentIndex, 
  onClose, 
  onPrev, 
  onNext, 
  isDarkMode 
}: { 
  images: string[], 
  currentIndex: number, 
  onClose: () => void, 
  onPrev: () => void, 
  onNext: () => void,
  isDarkMode: boolean
}) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[700] flex items-center justify-center bg-black/95 backdrop-blur-2xl p-4"
      onClick={onClose}
    >
      <button 
        onClick={onClose}
        className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors p-2"
      >
        <X size={32} />
      </button>

      <div className="relative w-full h-full flex items-center justify-center max-w-7xl" onClick={e => e.stopPropagation()}>
        <button 
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          className="absolute left-4 p-4 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all z-10"
        >
          <ChevronLeft size={32} />
        </button>

        <div className="relative w-full h-full max-h-[85vh]">
          <MotionImage
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: -20 }}
            src={images[currentIndex]}
            alt={`Gallery image ${currentIndex + 1}`}
            fill
            sizes="100vw"
            className="object-contain rounded-xl shadow-2xl"
          />
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          className="absolute right-4 p-4 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all z-10"
        >
          <ChevronRight size={32} />
        </button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-[10px] font-black tracking-[0.3em] text-white/40 uppercase">
          {currentIndex + 1} / {images.length}
        </div>
      </div>
    </motion.div>
  );
}

export default function ProjectModal({ project, isOpen, onClose, themeColor, isDarkMode = true }: ProjectModalProps) {
  const { dictionary } = useI18n();
  const [activeImage, setActiveImage] = React.useState(project.imageUrl);
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = React.useState(false);

  const allImages = React.useMemo(() => {
    return [project.imageUrl, ...(project.gallery || [])].filter(Boolean) as string[];
  }, [project.imageUrl, project.gallery]);
  const shouldCollapseDescription = React.useMemo(() => {
    const compactText = project.description.replace(/\s+/g, ' ').trim();
    return compactText.length > 420;
  }, [project.description]);

  const currentIdx = activeImage ? allImages.indexOf(activeImage as string) : 0;

  const nextImage = () => {
    const next = (currentIdx + 1) % allImages.length;
    setActiveImage(allImages[next]);
  };

  const prevImage = () => {
    const prev = (currentIdx - 1 + allImages.length) % allImages.length;
    setActiveImage(allImages[prev]);
  };

  // Sincronizar activeImage cuando el proyecto cambia o se abre el modal
  React.useEffect(() => {
    if (isOpen) {
      setActiveImage(project.imageUrl);
      setIsDescriptionExpanded(false);
    }
  }, [project.id, project.imageUrl, isOpen]);

  // Manejar teclado para el lightbox
  React.useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'Escape') setIsLightboxOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, currentIdx]);
  
  if (!isOpen) return null;

  return (
    <Fragment>
      <AnimatePresence>
        {isLightboxOpen && (
          <ImageLightbox 
            images={allImages}
            currentIndex={currentIdx}
            onClose={() => setIsLightboxOpen(false)}
            onPrev={prevImage}
            onNext={nextImage}
            isDarkMode={isDarkMode}
          />
        )}
      </AnimatePresence>

      <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 md:p-6">
        {/* Overlay con blur dinámico */}
        <div 
          className={`absolute inset-0 backdrop-blur-xl animate-fade-in transition-colors duration-700 ${isDarkMode ? 'bg-black/95' : 'bg-slate-100/90'}`}
          onClick={onClose}
        />
        
        {/* Modal Container */}
        <div 
          className={`relative w-full max-w-6xl border rounded-3xl overflow-hidden shadow-2xl animate-zoom-in flex flex-col lg:flex-row h-full max-h-[90vh] z-10 transition-colors duration-700 ${
            isDarkMode ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-black/5'
          }`}
          style={{ boxShadow: `0 0 50px ${themeColor}${isDarkMode ? '20' : '10'}` }}
        >
          <button 
            onClick={onClose}
            className={`absolute top-6 right-6 z-50 p-2 rounded-full transition-all active:scale-95 ${
              isDarkMode ? 'bg-black/50 hover:bg-white/10 text-white/50 hover:text-white' : 'bg-white/50 hover:bg-black/5 text-slate-400 hover:text-slate-900'
            }`}
          >
            <X size={24} />
          </button>

        {/* Lado Izquierdo: Visualizador de Galería */}
        <div className={`w-full lg:w-[63%] flex flex-col p-4 lg:p-8 overflow-hidden h-full transition-colors duration-700 ${
          isDarkMode ? 'bg-[#050505]' : 'bg-slate-50'
        }`}>
          <div className={`flex-1 relative rounded-2xl overflow-hidden flex items-center justify-center transition-colors duration-700 ${
            isDarkMode ? 'bg-[#111]' : 'bg-white shadow-inner'
          }`}>
            {activeImage ? (
              <div 
                className="relative w-full h-full group cursor-pointer overflow-hidden"
                onClick={() => setIsLightboxOpen(true)}
              >
                <Image
                  src={activeImage}
                  alt={project.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 63vw"
                  className="object-contain animate-blurred-fade-in transition-transform duration-700 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                   <div className="p-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100">
                      <Eye size={24} className="text-white" />
                   </div>
                </div>
              </div>
            ) : (
              <div className={`w-full h-full flex flex-col items-center justify-center space-y-4 ${isDarkMode ? 'text-white/5' : 'text-black/5'}`}>
                <Code size={100} strokeWidth={1} />
                <span className="text-xs uppercase tracking-[0.5em]">{dictionary.cvModal.noPreview}</span>
              </div>
            )}
          </div>

          {/* Miniaturas de la galería */}
          {(project.gallery && project.gallery.length > 0) && (
            <div className="flex gap-4 mt-6 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden shrink-0">
              {[project.imageUrl, ...(project.gallery || [])].filter(Boolean).map((img, i) => (
                <button 
                  key={i}
                  onClick={() => setActiveImage(img as string)}
                  className={`relative shrink-0 w-24 aspect-video rounded-lg overflow-hidden border-2 transition-all ${
                    activeImage === img 
                      ? 'border-emerald-500 scale-105' 
                      : (isDarkMode ? 'border-white/10 hover:border-white/30' : 'border-black/5 hover:border-black/20')
                  }`}
                >
                  <Image
                    src={img as string}
                    alt={`${project.title} - thumbnail ${i + 1}`}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Lado Derecho: Contenido */}
        <div className={`w-full lg:w-[37%] p-8 lg:p-10 overflow-y-auto border-t lg:border-t-0 lg:border-l flex flex-col focus:outline-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden transition-colors duration-700 ${
          isDarkMode ? 'border-white/10 bg-[#0a0a0a]' : 'border-black/5 bg-white'
        }`}>
          <div className="mb-8 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span 
                className={`inline-flex items-center justify-center text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1.5 rounded-xl border min-h-[26px] ${
                  isDarkMode ? 'bg-white/5 border-white/10' : 'bg-black/5 border-black/5'
                }`}
                style={{ color: themeColor }}
              >
                {project.category === 'other' ? dictionary.projectModal.categories.other : 
                 project.category === 'research' ? dictionary.projectModal.categories.research : 
                 project.category === 'frontend' ? dictionary.projectModal.categories.frontend :
                 project.category === 'backend' ? dictionary.projectModal.categories.backend :
                 dictionary.projectModal.categories.fullstack}
              </span>
              
              {project.isRealWorld && (
                <div className="group/real relative">
                  <div className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] border transition-all cursor-help shadow-lg backdrop-blur-md min-h-[26px] ${
                    isDarkMode 
                      ? 'bg-black/80 border-emerald-500/50 text-emerald-400 hover:border-emerald-400'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-300'
                  }`}>
                    <Briefcase size={10} fill="currentColor" /> {dictionary.projectModal.productionBadge}
                  </div>
                  
                  {/* Tooltip en el Modal */}
                  <div className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 w-64 p-4 border rounded-2xl text-[11px] leading-relaxed opacity-0 group-hover/real:opacity-100 transition-all duration-300 pointer-events-none shadow-2xl z-[160] translate-y-2 group-hover/real:translate-y-0 ${
                    isDarkMode ? 'bg-[#0a0a0a]/95 border-white/20 text-gray-300' : 'bg-white border-black/10 text-slate-600'
                  }`}>
                    <p className={`font-bold mb-2 flex items-center gap-1 uppercase tracking-tight ${
                      isDarkMode ? 'text-emerald-400' : 'text-emerald-700'
                    }`}>
                       <CheckCircle size={12} /> {dictionary.projectModal.productionTooltipTitle}
                    </p>
                    {dictionary.projectModal.productionTooltipText}
                  </div>
                </div>
              )}
              
              {project.isStarred && (
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500 flex items-center gap-1">
                  <Star size= {10} fill="currentColor" /> {dictionary.projectModal.featured}
                </span>
              )}
            </div>

            <h2 className={`text-4xl font-black mb-6 tracking-tighter leading-tight italic transition-colors duration-700 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {project.title}
            </h2>
            <div className="w-20 h-1 rounded-full mb-8" style={{ backgroundColor: themeColor }} />

            {/* UX: Stack y Botones primero para acción rápida */}
            <div className="mb-10 space-y-8">
              <div>
                <h4 className={`text-[10px] font-bold uppercase tracking-widest mb-4 ${isDarkMode ? 'text-white/30' : 'text-slate-400'}`}>{dictionary.projectModal.stackTitle}</h4>
                <div className="flex flex-wrap gap-2.5">
                  {project.technologies.map((tech) => (
                    <TechBadge key={tech} name={tech} isDarkMode={isDarkMode} />
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {project.liveUrl && (
                  <a 
                    href={project.liveUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-3 w-full py-4 rounded-xl text-white font-black transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-black/20"
                    style={{ backgroundColor: themeColor }}
                  >
                    <ExternalLink size={20} /> {dictionary.projectModal.liveDemo}
                  </a>
                )}
                {project.githubUrl && (
                  <a 
                    href={project.githubUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={`flex items-center justify-center gap-3 w-full py-4 border rounded-xl font-bold transition-all active:scale-[0.98] ${
                      isDarkMode ? 'bg-white/5 hover:bg-white/10 border-white/10 text-white' : 'bg-slate-50 hover:bg-slate-100 border-black/5 text-slate-800'
                    }`}
                  >
                    <Github size={20} /> {dictionary.projectModal.sourceCode}
                  </a>
                )}
              </div>
            </div>
            
            {/* Descripción después de los elementos de acción */}
            <div className={`pt-10 border-t ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}>
              <h4 className={`text-[10px] font-bold uppercase tracking-widest mb-6 ${isDarkMode ? 'text-white/30' : 'text-slate-400'}`}>{dictionary.projectModal.aboutProject}</h4>
              <div className="relative">
                <div className={`transition-all duration-300 ${
                  shouldCollapseDescription && !isDescriptionExpanded ? 'max-h-56 overflow-hidden pr-1' : ''
                }`}>
                  <div className={`prose prose-sm max-w-none leading-relaxed transition-colors duration-700 ${
                    isDarkMode 
                      ? 'prose-invert text-gray-300 prose-headings:text-white prose-strong:text-emerald-400 prose-a:text-cyan-400 prose-p:my-3 prose-p:leading-7 prose-li:my-1' 
                      : 'text-slate-700 prose-headings:text-slate-900 prose-strong:text-emerald-700 prose-a:text-cyan-700 prose-p:my-3 prose-p:leading-7 prose-li:my-1'
                  }`}>
                    <ReactMarkdown>
                      {project.description}
                    </ReactMarkdown>
                  </div>
                </div>

                {shouldCollapseDescription && !isDescriptionExpanded && (
                  <div className={`pointer-events-none absolute inset-x-0 bottom-0 h-20 ${
                    isDarkMode ? 'bg-gradient-to-t from-[#0a0a0a] to-transparent' : 'bg-gradient-to-t from-white to-transparent'
                  }`} />
                )}
              </div>

              {shouldCollapseDescription && (
                <button
                  onClick={() => setIsDescriptionExpanded((prev) => !prev)}
                  aria-expanded={isDescriptionExpanded}
                  className={`mt-5 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                    isDarkMode
                      ? 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10 hover:text-white focus:ring-white/50 focus:ring-offset-[#0a0a0a]'
                      : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 hover:text-slate-900 focus:ring-slate-400 focus:ring-offset-white'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${isDescriptionExpanded ? 'opacity-60' : 'opacity-100'}`}
                    style={{ backgroundColor: themeColor }}
                  />
                  {isDescriptionExpanded ? dictionary.projectModal.readLess : dictionary.projectModal.readMore}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  </Fragment>
);
}
