import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlayCircle,
  Sparkles,
  RefreshCw,
  AlertCircle,
  PlusCircle,
  Compass,
  CheckCircle2,
  ChevronDown,
  BookOpen,
  ArrowRight,
  Award,
  Lock,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import LevelFilter from '../components/dashboard/LevelFilter';
import CategoryFilter from '../components/dashboard/CategoryFilter';
import ModuleCard from '../components/dashboard/ModuleCard';
import ShareCardModal from '../components/common/ShareCardModal';
import LanguageScannerModal from '../components/scanner/LanguageScannerModal';
import SoftLockModal from '../components/common/SoftLockModal';
import LevelExitExamModal from '../components/exam/LevelExitExamModal';
import LanguageSelectorModal from '../components/common/LanguageSelectorModal';
import { getModuleLevel, CEFR_LEVELS } from '../utils/moduleLevel';

export default function DashboardPage() {
  const {
    fetchModules,
    getMetrics,
    user,
    weeklyXp,
    completedModules,
    fetchUserStatsFromSupabase,
    dashboardSelectedLevel,
    setDashboardSelectedLevel,
    cefrLevel,
    passedExams,
    checkWeeklyReset,
  } = useAppStore();

  const navigate = useNavigate();

  useEffect(() => {
    if (checkWeeklyReset) checkWeeklyReset();
  }, [checkWeeklyReset]);

  const [modules, setModules] = useState([]);
  const [metrics, setMetrics] = useState({
    learningCount: 0,
    reviewCount: 0,
    masteredCount: 0,
    dueCount: 0,
    totalCards: 0,
  });

  // Filter & Modal States
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState(cefrLevel || user?.cefrLevel || 'A1');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [softLockModule, setSoftLockModule] = useState(null);
  const [activeExamLevel, setActiveExamLevel] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  // Sync selected level if store triggers a one-shot level filter redirect (e.g. from placement test or exam)
  useEffect(() => {
    if (dashboardSelectedLevel) {
      setSelectedLevel(dashboardSelectedLevel);
      if (setDashboardSelectedLevel) {
        setDashboardSelectedLevel(null);
      }
    }
  }, [dashboardSelectedLevel, setDashboardSelectedLevel]);

  // Keep selected level aligned with user's CEFR level on initial load and updates
  useEffect(() => {
    const activeUserLevel = cefrLevel || user?.cefrLevel || 'A1';
    if (activeUserLevel && activeUserLevel !== 'A1') {
      setSelectedLevel(activeUserLevel);
    } else if (activeUserLevel && (!selectedLevel || selectedLevel === 'All')) {
      setSelectedLevel(activeUserLevel);
    }
  }, [cefrLevel, user?.cefrLevel]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      if (user && fetchUserStatsFromSupabase) {
        await fetchUserStatsFromSupabase(user.id, user.username);
      }
      const { data, error: err } = await fetchModules('All');
      if (err) throw err;
      setModules(data || []);
      setMetrics(getMetrics());
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError('Gagal memuat data modul.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute counts per difficulty level for badge numbers (CEFR A1-C1)
  const levelCounts = useMemo(() => {
    const counts = { All: modules.length, A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
    modules.forEach((m) => {
      const lvl = getModuleLevel(m).code;
      if (counts[lvl] !== undefined) counts[lvl]++;
    });
    return counts;
  }, [modules]);

  // Scoped Filtering: Strictly matches selectedLevel (A1-C1) and optional Category
  const filteredModules = useMemo(() => {
    return modules.filter((m) => {
      const levelInfo = getModuleLevel(m);
      const matchesLevel = levelInfo.code === selectedLevel;

      const normalizedCat =
        m.category === 'Vocab' || m.category === 'Templates'
          ? 'Kosakata'
          : m.category;

      const matchesCategory =
        selectedCategory === 'All' ||
        normalizedCat === selectedCategory ||
        m.category === selectedCategory;

      return matchesLevel && matchesCategory;
    });
  }, [modules, selectedLevel, selectedCategory]);

  // Priority Sorting: Separate into Uncompleted (TOP) and Completed (BOTTOM)
  const completedSet = useMemo(() => new Set(completedModules || []), [completedModules]);

  const { uncompletedModules, completedModulesList } = useMemo(() => {
    const uncompleted = [];
    const completed = [];
    filteredModules.forEach((m) => {
      if (completedSet.has(m.id)) {
        completed.push(m);
      } else {
        uncompleted.push(m);
      }
    });
    return { uncompletedModules: uncompleted, completedModulesList: completed };
  }, [filteredModules, completedSet]);

  // Determine the next actionable module for Smart Action Hero
  const nextActionableModule = uncompletedModules[0] || null;

  // Level progress for compact progress bar
  const levelModules = useMemo(
    () => modules.filter((m) => getModuleLevel(m).code === selectedLevel),
    [modules, selectedLevel]
  );
  const levelCompletedCount = levelModules.filter((m) =>
    (completedModules || []).includes(m.id)
  ).length;
  const levelPercent = levelModules.length > 0
    ? Math.min(100, Math.round((levelCompletedCount / levelModules.length) * 100))
    : 0;
  const isEligible = levelModules.length > 0 && levelCompletedCount >= levelModules.length;
  const isExamPassed = (passedExams || []).includes(selectedLevel);

  const selectedLevelInfo = CEFR_LEVELS[selectedLevel] || {
    code: selectedLevel,
    title: selectedLevel,
    badge: '🌱',
  };

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }, []);

  const languageLabels = {
    en: { name: 'Inggris', flag: '🇬🇧' },
    ja: { name: 'Jepang', flag: '🇯🇵' },
    ko: { name: 'Korea', flag: '🇰🇷' },
    de: { name: 'Jerman', flag: '🇩🇪' },
  };

  const currentLangInfo = languageLabels[selectedLanguage] || languageLabels.en;

  return (
    <div className="section-stack">
      {/* 1. Header & Greeting Bar with Compact Language Pill */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-[#FF85C0] border-2 border-black shadow-[2px_2px_0px_#000] flex items-center justify-center font-black text-xl text-black shrink-0 overflow-hidden">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name || user.username || 'User'}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{(user?.name || user?.username || 'K').charAt(0).toUpperCase()}</span>
            )}
          </div>

          <div className="min-w-0">
            <span className="block text-xs font-bold uppercase tracking-wider text-black/60 truncate">
              {todayFormatted}
            </span>
            <h1 className="text-lg sm:text-2xl font-black text-black tracking-tight uppercase truncate">
              HALO, {user?.name || user?.username || 'KIA'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setLangModalOpen(true)}
            className="px-3 py-2 min-h-[44px] rounded-2xl bg-white hover:bg-[#D4F63D] border-2 border-black shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-1.5 text-xs font-black text-black cursor-pointer transition"
            title="Ganti Bahasa Pembelajaran"
          >
            <span className="text-base leading-none select-none">{currentLangInfo.flag}</span>
            <span className="hidden sm:inline">{currentLangInfo.name}</span>
            <ChevronDown className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>

          <button
            onClick={loadData}
            disabled={loading}
            className="w-11 h-11 rounded-2xl bg-white border-2 border-black shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 flex items-center justify-center text-black cursor-pointer transition"
            title="Segarkan Data"
          >
            <RefreshCw className={`w-5 h-5 stroke-[2.5] ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 2. Smart Action Hero Card (compact: one badge, one title, one progress, one button) */}
      <div className="bg-[#B388FF] rounded-3xl border-2 border-black shadow-[4px_4px_0px_#000] p-5 sm:p-6 text-black space-y-4">
        {metrics.dueCount > 0 ? (
          <>
            <span className="inline-block text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-black text-white">
              Review Hari Ini
            </span>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-black leading-snug">
                {metrics.dueCount} kartu perlu direview
              </h2>
              <p className="text-xs sm:text-sm font-bold text-black/70 mt-1">
                Selesaikan review dulu sebelum lanjut ke materi baru.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="w-full bg-white/60 h-3 rounded-full border-2 border-black overflow-hidden">
                <div
                  className="bg-black h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(15, Math.round(((metrics.masteredCount || 1) / (metrics.totalCards || 20)) * 100)))}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold text-black/70">
                <span>{metrics.masteredCount || 0} dikuasai</span>
                <span>Level {selectedLevel}</span>
              </div>
            </div>

            <Link
              to="/flashcards/due"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-black text-white hover:bg-neutral-800 text-sm font-black border-2 border-black active:translate-x-0.5 active:translate-y-0.5 cursor-pointer transition"
            >
              <PlayCircle className="w-4 h-4 stroke-[2.5]" />
              <span>Mulai Review ({metrics.dueCount} Kartu)</span>
            </Link>
          </>
        ) : (
          <>
            <span className="inline-block text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-[#80ED99] border-2 border-black">
              Langkah Berikutnya
            </span>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-black leading-snug">
                {nextActionableModule
                  ? nextActionableModule.title
                  : `Semua materi Level ${selectedLevel} selesai!`}
              </h2>
              <p className="text-xs sm:text-sm font-bold text-black/70 mt-1">
                {nextActionableModule
                  ? `Level ${selectedLevel} • ${uncompletedModules.length} materi tersisa`
                  : 'Kamu siap mengambil ujian kelulusan.'}
              </p>
            </div>

            <div className="w-full bg-white/60 h-3 rounded-full border-2 border-black overflow-hidden">
              <div
                className="bg-black h-full rounded-full transition-all duration-500"
                style={{ width: `${levelPercent}%` }}
              />
            </div>

            {nextActionableModule ? (
              <Link
                to={`/module/${nextActionableModule.id}`}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-black text-white hover:bg-neutral-800 text-sm font-black border-2 border-black active:translate-x-0.5 active:translate-y-0.5 cursor-pointer transition"
              >
                <BookOpen className="w-4 h-4 stroke-[2.5]" />
                <span>Mulai Belajar</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>
            ) : (
              <button
                onClick={() => setActiveExamLevel(selectedLevel)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-black text-white hover:bg-neutral-800 text-sm font-black border-2 border-black active:translate-x-0.5 active:translate-y-0.5 cursor-pointer transition"
              >
                <Award className="w-4 h-4 stroke-[2.5]" />
                <span>Ambil Ujian Kelulusan {selectedLevel}</span>
              </button>
            )}
          </>
        )}
      </div>

      {/* 3. Materials Section (filter + progress + category in one compact block) */}
      {selectedLanguage !== 'en' ? (
        <div className="bg-white rounded-3xl border-2 border-black shadow-[3px_3px_0px_#000] p-6 sm:p-8 text-center space-y-3">
          <span className="text-4xl">🚀</span>
          <h3 className="text-base sm:text-lg font-black text-black uppercase">
            Kurikulum Sedang Dalam Tahap Kurasi
          </h3>
          <p className="text-xs sm:text-sm text-black/70 max-w-md mx-auto font-medium">
            Saat ini kurikulum <strong>Bahasa Inggris</strong> dari level A1 hingga C1 sudah lengkap dan siap dipelajari!
          </p>
          <button
            onClick={() => setSelectedLanguage('en')}
            className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#FF85C0] border-2 border-black shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 text-black font-black text-xs sm:text-sm cursor-pointer"
          >
            Kembali ke Bahasa Inggris 🇬🇧
          </button>
        </div>
      ) : (
        <>
          <section className="bg-white rounded-3xl border-2 border-black shadow-[3px_3px_0px_#000] card-pad space-y-4">
            {/* Level title + progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-black text-black uppercase tracking-tight">
                  {selectedLevelInfo.badge} Level {selectedLevel}
                </h2>
                <span className="text-xs font-black text-black">
                  {levelCompletedCount} / {levelModules.length} selesai
                </span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full border-2 border-black overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isEligible ? 'bg-[#80ED99]' : 'bg-[#B388FF]'
                  }`}
                  style={{ width: `${levelPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {isEligible ? (
                  <button
                    onClick={() => setActiveExamLevel(selectedLevel)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#FF85C0] border-2 border-black shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 text-black text-xs font-black cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>{isExamPassed ? `Ulangi Ujian ${selectedLevel}` : `Ambil Ujian ${selectedLevel}`}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-black/60">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>Selesaikan {Math.max(0, levelModules.length - levelCompletedCount)} modul untuk ujian</span>
                  </span>
                )}
                <button
                  onClick={() => setScannerOpen(true)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-xs font-black text-black underline underline-offset-2 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Tes Level</span>
                </button>
              </div>
            </div>

            {/* Level pills */}
            <div className="pt-3 border-t-2 border-black/10">
              <LevelFilter
                activeLevel={selectedLevel}
                onSelectLevel={setSelectedLevel}
                counts={levelCounts}
              />
            </div>

            {/* Category pills + add module */}
            <div className="pt-3 border-t-2 border-black/10 flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <CategoryFilter
                  activeCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                />
              </div>
              <Link
                to="/create"
                title="Buat Modul Baru"
                className="shrink-0 inline-flex items-center justify-center w-11 h-11 rounded-xl border-2 border-black bg-[#FFD166] hover:bg-[#facc15] shadow-[2px_2px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 text-black transition"
              >
                <PlusCircle className="w-4 h-4 stroke-[2.5]" />
              </Link>
            </div>
          </section>

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 py-2">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white rounded-2xl border-2 border-black p-5 h-40 animate-pulse space-y-4">
                  <div className="h-5 w-24 bg-slate-200 rounded-full"></div>
                  <div className="h-6 w-3/4 bg-slate-200 rounded"></div>
                  <div className="h-10 bg-slate-100 rounded"></div>
                </div>
              ))}
            </div>
          ) : filteredModules.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-black p-8 text-center text-black/70 space-y-3">
              <p className="font-bold text-sm">
                Tidak ada modul untuk kategori "{selectedCategory}" di Level {selectedLevel}.
              </p>
              <button
                onClick={() => setSelectedCategory('All')}
                className="px-4 min-h-[44px] rounded-xl text-xs font-black bg-[#D4F63D] border-2 border-black shadow-[2px_2px_0px_#000] text-black cursor-pointer"
              >
                Tampilkan Semua Topik
              </button>
            </div>
          ) : (
            <div className="section-stack">
              {uncompletedModules.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 fill-black text-black" />
                      <span>Siap Dipelajari ({uncompletedModules.length})</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {uncompletedModules.map((mod) => (
                      <ModuleCard
                        key={mod.id}
                        module={mod}
                        onOpenSoftLock={(m) => setSoftLockModule(m)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {completedModulesList.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-black" />
                      <span>Selesai Dipelajari ({completedModulesList.length})</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 opacity-90">
                    {completedModulesList.map((mod) => (
                      <ModuleCard
                        key={mod.id}
                        module={mod}
                        onOpenSoftLock={(m) => setSoftLockModule(m)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Compact Language Selector Modal */}
      <LanguageSelectorModal
        isOpen={langModalOpen}
        onClose={() => setLangModalOpen(false)}
        activeLanguage={selectedLanguage}
        onSelectLanguage={(langId) => setSelectedLanguage(langId)}
      />

      {/* Social Viral Share Card Modal */}
      <ShareCardModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
      />

      {/* The Language Scanner Diagnostic Modal (Adaptive 8-Question Engine) */}
      <LanguageScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onSelectLevel={(lvl) => setSelectedLevel(lvl)}
      />

      {/* Friendly Soft Lock Advisory Modal */}
      <SoftLockModal
        isOpen={!!softLockModule}
        onClose={() => setSoftLockModule(null)}
        targetModule={softLockModule}
        userCefrLevel={cefrLevel || user?.cefrLevel || 'A1'}
        onContinue={() => {
          if (softLockModule) {
            navigate(`/module/${softLockModule.id}`);
          }
        }}
        onSwitchToCurrentLevel={(userLvl) => {
          setSelectedLevel(userLvl);
        }}
      />

      {/* Level Exit Exam Modal (Comprehensive 15-Question Assessment) */}
      <LevelExitExamModal
        isOpen={!!activeExamLevel}
        onClose={() => setActiveExamLevel(null)}
        levelCode={activeExamLevel || 'A1'}
        onGraduate={(nextLvl) => {
          setSelectedLevel(nextLvl);
        }}
      />
    </div>
  );
}
