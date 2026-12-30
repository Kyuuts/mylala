import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, ArrowRight } from 'lucide-react';
import { getModuleLevel, getModuleJourneyStatus } from '../../utils/moduleLevel';
import { useAppStore } from '../../store/useAppStore';

export default function ModuleCard({ module, onOpenSoftLock }) {
  const navigate = useNavigate();
  const { completedModules, cefrLevel, user } = useAppStore();
  const userCefr = cefrLevel || user?.cefrLevel || 'A1';

  const levelInfo = getModuleLevel(module);
  const journey = getModuleJourneyStatus(levelInfo.code, userCefr);
  const isCompleted = completedModules?.includes(module.id);

  const getCategoryBadge = (category) => {
    switch (category) {
      case 'Grammar':
        return 'bg-[#70D6FF] text-black border-2 border-black shadow-[1px_1px_0px_#000]';
      case 'Kosakata':
      case 'Vocab':
      case 'Templates':
        return 'bg-[#B388FF] text-black border-2 border-black shadow-[1px_1px_0px_#000]';
      case 'Konjungsi':
        return 'bg-[#FFD166] text-black border-2 border-black shadow-[1px_1px_0px_#000]';
      default:
        return 'bg-white text-black border-2 border-black shadow-[1px_1px_0px_#000]';
    }
  };

  const getCategoryIconColor = (category) => {
    switch (category) {
      case 'Grammar':
        return 'bg-[#70D6FF]';
      case 'Kosakata':
      case 'Vocab':
      case 'Templates':
        return 'bg-[#FF85C0]';
      case 'Konjungsi':
        return 'bg-[#FFD166]';
      default:
        return 'bg-[#D4F63D]';
    }
  };

  // Extract a brief text summary from markdown
  const previewText = module.content_markdown
    ? module.content_markdown
        .replace(/^#+.*$/gm, '')
        .replace(/[*_`$]/g, '')
        .trim()
        .slice(0, 135) + '...'
    : 'Materi ringkas cheat sheet 1 halaman.';

  const handleOpenModule = (e) => {
    if (journey.softLock && onOpenSoftLock) {
      e.preventDefault();
      onOpenSoftLock(module);
    } else {
      navigate(`/module/${module.id}`);
    }
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-black shadow-[2px_2px_0px_#000] sm:shadow-[4px_4px_0px_#000] p-3 sm:p-5 flex flex-col justify-between hover:translate-x-0.5 hover:translate-y-0.5 transition">
      <div className="space-y-2 sm:space-y-3">
        {/* Top Header: Category, Status & Level */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <span
              className={`px-2 py-0.5 rounded-lg text-[11px] font-black uppercase tracking-wider whitespace-nowrap ${getCategoryBadge(
                module.category
              )}`}
            >
              {module.category === 'Vocab' || module.category === 'Templates' ? 'Kosakata' : module.category}
            </span>

            {isCompleted && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-black bg-[#80ED99] text-black border-2 border-black shadow-[1px_1px_0px_#000] whitespace-nowrap">
                <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                <span>Selesai</span>
              </span>
            )}
          </div>

          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-black border-2 border-black bg-white text-black shadow-[1px_1px_0px_#000] shrink-0"
            title={`CEFR: ${levelInfo.code} - ${levelInfo.tagline}`}
          >
            <span>{levelInfo.badge}</span>
            <span>{levelInfo.code}</span>
          </span>
        </div>

        {/* Title, Preview & Main Action */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl ${getCategoryIconColor(module.category)} border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center shrink-0`}>
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-black stroke-[2.5]" />
          </div>

          <div className="min-w-0 flex-1">
            <h3
              onClick={handleOpenModule}
              className="font-black text-black text-sm sm:text-base hover:underline transition leading-snug cursor-pointer line-clamp-2"
            >
              {module.title}
            </h3>
            <p className="hidden sm:block text-xs text-black/70 mt-1 line-clamp-2 leading-relaxed font-medium">
              {previewText}
            </p>
          </div>

          <button
            onClick={handleOpenModule}
            aria-label={`Buka Modul ${module.title}`}
            className="sm:hidden shrink-0 inline-flex items-center justify-center gap-1 px-2 min-h-[44px] rounded-xl border-2 border-black bg-[#D4F63D] hover:bg-[#c5e82f] text-black text-xs font-black shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000] transition cursor-pointer"
          >
            <span>Buka Modul</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      <div className="hidden sm:block pt-4 mt-3 border-t-2 border-black/10">
        <button
          onClick={handleOpenModule}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 min-h-[44px] rounded-xl border-2 border-black bg-[#D4F63D] hover:bg-[#c5e82f] text-black text-xs font-black shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#000] transition cursor-pointer"
        >
          <span>Buka Modul</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
