import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ListTree,
  Loader2,
  Send,
  SendToBack,
} from 'lucide-react';
import { MASTODON_MAX_CHARS } from '../data/kaffahKnowledge';
import {
  getSdgGoalByNumber,
  SDG_CLUSTER_OPTIONS,
  SDG_GOALS,
  SDG_SAMPLE_IDEAS,
  SdgCluster,
} from '../data/sdgsData';
import { ConciergeMode, SdgAnalysisResult } from '../types/concierge';

interface SdgsWorkspaceProps {
  onSendToComposer: (text: string, targetMode: ConciergeMode) => void;
}

const STORAGE_KEY = 'kaffah-sdgs-commitments';

export const SdgsWorkspace: React.FC<SdgsWorkspaceProps> = ({ onSendToComposer }) => {
  const [idea, setIdea] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<SdgAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [selectedCluster, setSelectedCluster] = useState<'semua' | SdgCluster>('semua');
  const [trackedSdgs, setTrackedSdgs] = useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 17)
        : [];
    } catch {
      return [];
    }
  });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trackedSdgs));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [trackedSdgs]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const toggleTrackedSdg = (num: number) => {
    setTrackedSdgs((prev) =>
      prev.includes(num) ? prev.filter((item) => item !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleAnalyze = async (e?: React.FormEvent, overrideText?: string) => {
    if (e) e.preventDefault();
    const targetText = (overrideText ?? idea).trim();
    if (!targetText || isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const res = await fetch('/api/sdgs/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: targetText }),
      });

      const data = (await res.json()) as SdgAnalysisResult & { error?: string };
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Gagal menganalisis keselarasan SDGs.');
      }

      setAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kendala saat menghubungi layanan.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSample = (sampleText: string) => {
    setIdea(sampleText);
    setError(null);
    textareaRef.current?.focus();
  };

  const handleCopyDraft = async (text: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      setCopiedDraft(true);
      copiedTimerRef.current = window.setTimeout(() => {
        setCopiedDraft(false);
        copiedTimerRef.current = null;
      }, 2400);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSendThreadFromAnalysis = () => {
    if (!analysis) return;
    const outlineText = analysis.threadOutline
      .map((item, i) => `${i + 1}. ${item}`)
      .join('\n');
    const sdgTags = analysis.relevantSdgs.map((s) => `#SDG${s.number}`).join(' ');
    const prompt = `Kembangkan kerangka ini menjadi utas Mastodon 3 bagian yang santun dan ringkas (sertakan ${sdgTags}):\n${outlineText}`;
    onSendToComposer(prompt, 'thread');
  };

  const filteredGoals =
    selectedCluster === 'semua'
      ? SDG_GOALS
      : SDG_GOALS.filter((g) => g.cluster === selectedCluster);

  const trackedCount = trackedSdgs.length;
  const trackedRatio = Math.min(1, trackedCount / SDG_GOALS.length);

  return (
    <div className="space-y-10">
      {/* Page Editorial Header */}
      <section className="pb-6 border-b border-[#E5E2DA] dark:border-[#2B312D] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs uppercase tracking-widest text-[#5E645F] dark:text-[#9CA49E] font-medium">
            Maslahat Sosial &amp; Keberlanjutan · 17 Tujuan Global PBB
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] leading-snug text-balance">
            SDGs Cerdas Berlandaskan Islamicity Kaffah
          </h1>
          <p className="text-sm leading-relaxed text-[#5E645F] dark:text-[#9CA49E]">
            Petakan program komunitas atau draf postingan Anda ke 17 Tujuan Pembangunan Berkelanjutan (SDGs) PBB, lengkap dengan langkah penguatan dampak nyata dan draf siap terbit untuk Mastodon di bawah 480 karakter.
          </p>
        </div>

        {/* Real local commitment summary */}
        <div className="shrink-0 w-full lg:w-64 space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="font-medium text-[#1A1D1B] dark:text-[#ECEEEB]">
              Komitmen SDG Komunitas
            </span>
            <span className="font-mono tabular-nums text-[#14532D] dark:text-[#52C488] font-medium">
              {trackedCount} / {SDG_GOALS.length}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Progres komitmen SDGs komunitas"
            aria-valuemin={0}
            aria-valuemax={SDG_GOALS.length}
            aria-valuenow={trackedCount}
            className="w-full h-1.5 rounded-full bg-[#ECEAE3] dark:bg-[#262C28] overflow-hidden"
          >
            <div
              className="h-full w-full origin-left rounded-full bg-[#14532D] dark:bg-[#52C488] transition-transform duration-200"
              style={{ transform: `scaleX(${trackedRatio})` }}
            />
          </div>
          <p className="text-[11px] text-[#5E645F] dark:text-[#9CA49E]">
            Tandai SDG aktif pada daftar di bawah (tersimpan di perangkat ini).
          </p>
        </div>
      </section>

      {/* AI SDG Impact Analyzer */}
      <section
        aria-label="Analis SDGs Cerdas"
        className="bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="space-y-1">
          <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
            Analis Dampak &amp; Pemetaan SDGs
          </h2>
          <p className="text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E]">
            Ceritakan rencana kegiatan, inisiatif UMKM, atau draf kampanye Anda. Concierge akan memetakan SDG yang relevan, penyelarasan nilai Islamicity Kaffah, serta merumuskan draf Mastodon siap salin.
          </p>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#5E645F] dark:text-[#9CA49E]">Contoh cepat:</span>
            {SDG_SAMPLE_IDEAS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => handleSelectSample(sample.text)}
                className="px-2.5 py-1 text-xs font-medium text-[#1A1D1B] dark:text-[#ECEEEB] bg-[#F7F6F2] dark:bg-[#141715] border border-[#E5E2DA] dark:border-[#2B312D] rounded-md hover:border-[#14532D]/50 dark:hover:border-[#52C488]/50 transition-colors whitespace-nowrap shrink-0"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="sdg-idea-input" className="sr-only">
              Ide kegiatan atau draf kampanye komunitas
            </label>
            <textarea
              ref={textareaRef}
              id="sdg-idea-input"
              rows={3}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Contoh: Kami ingin menggalang program tukar buku dan seragam sekolah layak pakai di lingkungan masjid tanpa biaya…"
              className="w-full bg-[#F7F6F2] dark:bg-[#141715] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg p-3.5 text-sm leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB] placeholder:text-[#8A8F8A] dark:placeholder:text-[#6E7771] resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#5E645F] dark:text-[#9CA49E] font-mono tabular-nums">
              {idea.length} karakter
            </span>

            <button
              type="submit"
              disabled={isAnalyzing || !idea.trim()}
              className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-sm font-medium text-white bg-[#14532D] dark:bg-[#166534] rounded-lg hover:bg-[#0F3F22] dark:hover:bg-[#15803D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] dark:focus-visible:ring-offset-[#181C19]"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Menganalisis SDGs…</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Analisis Dampak SDGs</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="pt-4 border-t border-[#E5E2DA] dark:border-[#2B312D] flex items-start gap-2.5 text-sm text-[#B91C1C] dark:text-[#F87171]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {analysis && (
          <div className="pt-5 border-t border-[#E5E2DA] dark:border-[#2B312D] space-y-6">
            {/* Qualitative Impact Assessment */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-[#5E645F] dark:text-[#9CA49E]">
                  Tingkat Kesiapan Dampak
                </p>
                <p className="font-display text-lg font-semibold text-[#14532D] dark:text-[#52C488]">
                  {analysis.impactLevel}
                </p>
                <p className="text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E]">
                  {analysis.impactSummary}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#5E645F] dark:text-[#9CA49E]">
                  Penyelarasan Islamicity Kaffah
                </p>
                <p className="text-sm leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB]">
                  {analysis.kaffahAlignment}
                </p>
              </div>
            </div>

            {/* Matched SDGs */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                Tujuan SDGs PBB yang Paling Relevan ({analysis.relevantSdgs.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.relevantSdgs.map((match) => {
                  const goal = getSdgGoalByNumber(match.number);
                  const isTracked = trackedSdgs.includes(match.number);
                  return (
                    <div
                      key={match.number}
                      className="flex items-start gap-3.5 pt-3 border-t border-[#E5E2DA]/80 dark:border-[#2B312D]"
                    >
                      <span
                        className="w-10 h-10 rounded-lg text-white font-mono tabular-nums text-sm font-semibold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: goal?.color ?? '#14532D' }}
                        aria-hidden="true"
                      >
                        {match.number}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] truncate">
                            SDG {match.number}: {goal?.titleId ?? 'Tujuan Berkelanjutan'}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleTrackedSdg(match.number)}
                            className="text-[11px] font-medium text-[#14532D] dark:text-[#52C488] hover:underline whitespace-nowrap shrink-0"
                          >
                            {isTracked ? 'Aktif' : '+ Tandai'}
                          </button>
                        </div>
                        <p className="text-xs text-[#5E645F] dark:text-[#9CA49E] leading-relaxed">
                          {match.relevanceReason}
                        </p>
                        <p className="text-xs text-[#1A1D1B] dark:text-[#ECEEEB]">
                          <span className="font-medium">Aksi nyata:</span> {match.suggestedAction}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Improvement Steps & Thread Outline */}
            {(analysis.improvementSteps.length > 0 || analysis.threadOutline.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E5E2DA] dark:border-[#2B312D]">
                {analysis.improvementSteps.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                      Langkah Penguatan Dampak
                    </h3>
                    <ol className="space-y-1.5 text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E] list-decimal pl-4">
                      {analysis.improvementSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {analysis.threadOutline.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                      Kerangka Utas Mastodon (3 Bagian)
                    </h3>
                    <ol className="space-y-1.5 text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E] list-decimal pl-4">
                      {analysis.threadOutline.map((outline, idx) => (
                        <li key={idx}>{outline}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}

            {/* Ready-to-Publish Mastodon Draft */}
            <div className="pt-4 border-t border-[#E5E2DA] dark:border-[#2B312D] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
                  Draf Mastodon Siap Terbit
                </span>
                <span className="font-mono tabular-nums text-[#5E645F] dark:text-[#9CA49E]">
                  {analysis.mastodonDraft.length} / {MASTODON_MAX_CHARS} karakter
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB] bg-[#F7F6F2] dark:bg-[#141715] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg p-4 whitespace-pre-line">
                {analysis.mastodonDraft}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyDraft(analysis.mastodonDraft)}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    copiedDraft
                      ? 'bg-[#14532D] dark:bg-[#166534] text-white border-[#14532D] dark:border-[#166534]'
                      : 'bg-white dark:bg-[#181C19] text-[#1A1D1B] dark:text-[#ECEEEB] border-[#E5E2DA] dark:border-[#2B312D] hover:bg-[#ECEAE3] dark:hover:bg-[#222824]'
                  }`}
                >
                  {copiedDraft ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                      <span>Tersalin ke Clipboard</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#5E645F] dark:text-[#9CA49E]" aria-hidden="true" />
                      <span>Salin ke Clipboard</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSendToComposer(analysis.mastodonDraft, 'refine')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border border-[#E5E2DA] dark:border-[#2B312D] bg-white dark:bg-[#181C19] text-[#14532D] dark:text-[#52C488] hover:bg-[#ECEAE3] dark:hover:bg-[#222824] transition-colors whitespace-nowrap shrink-0"
                >
                  <SendToBack className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kirim ke Penyusun</span>
                </button>

                {analysis.threadOutline.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSendThreadFromAnalysis}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border border-[#E5E2DA] dark:border-[#2B312D] bg-white dark:bg-[#181C19] text-[#1A1D1B] dark:text-[#ECEEEB] hover:bg-[#ECEAE3] dark:hover:bg-[#222824] transition-colors whitespace-nowrap shrink-0"
                  >
                    <ListTree className="w-3.5 h-3.5 text-[#5E645F] dark:text-[#9CA49E]" aria-hidden="true" />
                    <span>Buat Utas 3 Bagian</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 17 UN SDGs Explorer & Local Commitment Tracker */}
      <section aria-label="Peta 17 Tujuan SDGs" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
              Peta 17 Tujuan SDGs &amp; Prinsip Kaffah
            </h2>
            <p className="text-xs text-[#5E645F] dark:text-[#9CA49E]">
              Pilih klaster untuk menjelajahi aksi komunitas, tandai komitmen aktif, atau langsung susun draf Mastodon.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter klaster SDGs"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#ECEAE3]/70 dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg"
          >
            {SDG_CLUSTER_OPTIONS.map((cluster) => {
              const isSelected = selectedCluster === cluster.id;
              return (
                <button
                  key={cluster.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCluster(cluster.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] ${
                    isSelected
                      ? 'bg-white dark:bg-[#222824] text-[#1A1D1B] dark:text-[#ECEEEB] border border-[#E5E2DA] dark:border-[#363E39] shadow-2xs'
                      : 'text-[#5E645F] dark:text-[#9CA49E] hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB]'
                  }`}
                >
                  {cluster.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGoals.map((goal) => {
            const isTracked = trackedSdgs.includes(goal.number);
            return (
              <article
                key={goal.number}
                className={`bg-white dark:bg-[#181C19] border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors duration-150 ${
                  isTracked
                    ? 'border-[#14532D]/55 dark:border-[#52C488]/55'
                    : 'border-[#E5E2DA] dark:border-[#2B312D]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-9 h-9 rounded-lg text-white font-mono tabular-nums text-sm font-semibold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: goal.color }}
                        aria-hidden="true"
                      >
                        {goal.number}
                      </span>
                      <h3 className="font-display text-sm font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] leading-snug">
                        {goal.titleId}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleTrackedSdg(goal.number)}
                      aria-pressed={isTracked}
                      aria-label={`${isTracked ? 'Hapus tanda aktif' : 'Tandai aktif'} SDG ${goal.number}`}
                      className="text-[#5E645F] dark:text-[#9CA49E] hover:text-[#14532D] dark:hover:text-[#52C488] shrink-0 p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
                    >
                      {isTracked ? (
                        <CheckCircle2 className="w-5 h-5 text-[#14532D] dark:text-[#52C488]" aria-hidden="true" />
                      ) : (
                        <Circle className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <p className="text-[11px] text-[#5E645F] dark:text-[#9CA49E]">
                    <span className="font-medium text-[#1A1D1B] dark:text-[#ECEEEB]">
                      {goal.kaffahPillar}
                    </span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{goal.islamicPrinciple}</span>
                  </p>

                  <p className="text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E]">
                    {goal.communityAction}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E2DA]/80 dark:border-[#2B312D] flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[11px] text-[#5E645F] dark:text-[#9CA49E]">
                    {goal.hashtag}
                    {isTracked ? ' · Aktif' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSendToComposer(goal.draftPrompt, 'single')}
                    className="inline-flex items-center gap-1 font-medium text-[#14532D] dark:text-[#52C488] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Susun Draf</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
