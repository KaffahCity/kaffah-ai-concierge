import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  ListTree,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Send,
  SendToBack,
  Square,
  X,
} from 'lucide-react';
import { getTopicCategoryLabel, KAFFAH_EMBLEM_SRC } from '../data/kaffahKnowledge';
import {
  AssistantFocusMode,
  AssistantMessage,
  AssistantWorkspaceContext,
  ConciergeMode,
} from '../types/concierge';

interface VirtualAssistantDrawerProps {
  workspaceContext: AssistantWorkspaceContext;
  onSendToComposer: (text: string, targetMode: ConciergeMode) => void;
}

const FOCUS_OPTIONS: Array<{
  id: AssistantFocusMode;
  label: string;
  hint: string;
}> = [
  { id: 'umum', label: 'Umum', hint: 'Pendampingan seimbang empat pilar Kaffah' },
  { id: 'strategi', label: 'Strategi', hint: 'Langkah taktis moderasi & komunitas' },
  { id: 'adab', label: 'Adab', hint: 'Tinjau nada bahasa, empati, & etika' },
  { id: 'draf', label: 'Draf', hint: 'Padatkan ide siap kirim ke Mastodon' },
];

const QUICK_PROMPTS: Array<{
  label: string;
  focusMode: AssistantFocusMode;
  prompt: string;
}> = [
  {
    label: 'Redakan debat panas di Mastodon',
    focusMode: 'strategi',
    prompt:
      'Susun 3 langkah tenang dan beradab untuk meredakan komentar saling menyalahkan di utas komunitas Mastodon tanpa memihak secara emosional.',
  },
  {
    label: 'Ubah ide menjadi kerangka utas',
    focusMode: 'draf',
    prompt:
      'Bantu susun kerangka utas Mastodon 3 bagian untuk mengajak anggota berbagi praktik hemat energi dan ramah lingkungan di rumah.',
  },
  {
    label: 'Evaluasi transparansi pesan UMKM',
    focusMode: 'adab',
    prompt:
      'Apa saja informasi wajib agar pengumuman pre-order UMKM komunitas memenuhi prinsip keadilan dan transparansi muamalah?',
  },
  {
    label: 'Panduan rujukan ulama & pakar',
    focusMode: 'umum',
    prompt:
      'Bagaimana cara santun menjawab pertanyaan fikih sensitif di Mastodon sambil menegaskan batas bukan fatwa dan mengarahkan ke ulama berwenang?',
  },
];

function formatClockTime(date: Date): string {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[12px] px-1 py-0.5 rounded bg-[#ECEAE3] dark:bg-[#232925] text-[#1A1D1B] dark:text-[#ECEEEB]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const flushList = (keySuffix: string) => {
    if (listItems.length === 0 || !listType) return;
    if (listType === 'ul') {
      blocks.push(
        <ul key={`ul-${keySuffix}`} className="list-disc pl-5 space-y-1">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
    } else {
      blocks.push(
        <ol key={`ol-${keySuffix}`} className="list-decimal pl-5 space-y-1">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(`empty-${index}`);
      return;
    }

    const bulletMatch = /^[-*•]\s+(.+)/.exec(trimmed);
    if (bulletMatch) {
      if (listType !== 'ul') {
        flushList(`switch-${index}`);
        listType = 'ul';
      }
      listItems.push(bulletMatch[1]);
      return;
    }

    const orderedMatch = /^\d+\.\s+(.+)/.exec(trimmed);
    if (orderedMatch) {
      if (listType !== 'ol') {
        flushList(`switch-${index}`);
        listType = 'ol';
      }
      listItems.push(orderedMatch[1]);
      return;
    }

    flushList(`p-${index}`);
    if (trimmed.startsWith('### ')) {
      blocks.push(
        <p key={`h3-${index}`} className="font-semibold text-[#1A1D1B] dark:text-[#ECEEEB]">
          {renderInlineFormatting(trimmed.slice(4))}
        </p>
      );
    } else {
      blocks.push(<p key={`p-${index}`}>{renderInlineFormatting(trimmed)}</p>);
    }
  });

  flushList('end');
  return <div className="space-y-2">{blocks}</div>;
}

export const VirtualAssistantDrawer: React.FC<VirtualAssistantDrawerProps> = ({
  workspaceContext,
  onSendToComposer,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusMode, setFocusMode] = useState<AssistantFocusMode>('umum');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 140);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m))
    );
  };

  const handleResetChat = () => {
    handleStopStreaming();
    setMessages([]);
    setInput('');
    inputRef.current?.focus();
  };

  const handleCopyMessage = async (id: string, text: string) => {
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
      setCopiedId(id);
      copiedTimerRef.current = window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
        copiedTimerRef.current = null;
      }, 2200);
    } catch {
      // Clipboard blocked by browser environment
    }
  };

  const handleHandoff = (text: string, targetMode: ConciergeMode) => {
    onSendToComposer(text, targetMode);
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  const sendMessage = async (rawText: string, overrideFocus?: AssistantFocusMode) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    const effectiveFocus = overrideFocus ?? focusMode;
    if (overrideFocus) {
      setFocusMode(overrideFocus);
    }

    const now = formatClockTime(new Date());
    const userMsgId = `va-u-${Date.now()}`;
    const assistantMsgId = `va-a-${Date.now() + 1}`;

    const history = messages
      .filter((m) => !m.error && m.text.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        role: 'user',
        text: trimmed,
        timestamp: now,
        focusMode: effectiveFocus,
      },
      {
        id: assistantMsgId,
        role: 'assistant',
        text: '',
        timestamp: now,
        focusMode: effectiveFocus,
        isStreaming: true,
      },
    ]);
    setInput('');
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          focusMode: effectiveFocus,
          history,
          workspaceContext,
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok || !contentType.includes('text/event-stream') || !response.body) {
        let errorMessage = 'Terjadi kendala saat menghubungi Asisten Kaffah.';
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) errorMessage = errJson.error;
        } catch {
          // Keep default error message
        }
        throw new Error(errorMessage);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamError: string | null = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const chunk of events) {
          const line = chunk
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!line) continue;

          try {
            const payload = JSON.parse(line.slice(6)) as {
              delta?: string;
              done?: boolean;
              error?: string;
            };
            if (payload.error) {
              streamError = payload.error;
              break;
            }
            if (payload.delta) {
              const deltaText = payload.delta;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: m.text + deltaText } : m
                )
              );
            }
          } catch {
            // Skip malformed SSE frame
          }
        }

        if (streamError) break;
      }

      if (streamError) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, isStreaming: false, error: streamError }
              : m
          )
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, isStreaming: false } : m
          )
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, isStreaming: false } : m
          )
        );
      } else {
        const message =
          err instanceof Error ? err.message : 'Gagal terhubung ke layanan Asisten Kaffah.';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, isStreaming: false, error: message }
              : m
          )
        );
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const activeFocus = FOCUS_OPTIONS.find((f) => f.id === focusMode) ?? FOCUS_OPTIONS[0];

  return (
    <>
      {/* Floating Virtual Assistant Launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Buka Virtual Assistant Cerdas Kaffah"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 min-h-[46px] pl-2.5 pr-4 py-2 rounded-full bg-[#14532D] dark:bg-[#166534] text-white border border-[#0F3F22] dark:border-[#52C488]/40 shadow-lg hover:bg-[#0F3F22] dark:hover:bg-[#15803D] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] dark:focus-visible:ring-offset-[#111412]"
        >
          {avatarFailed ? (
            <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <MessageSquareText className="w-4 h-4" aria-hidden="true" />
            </span>
          ) : (
            <img
              src={KAFFAH_EMBLEM_SRC}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="w-7 h-7 rounded-full object-cover border border-white/30 shrink-0"
            />
          )}
          <span className="text-sm font-medium">Asisten Kaffah</span>
        </button>
      )}

      {/* Subtle Backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/25 dark:bg-black/50 backdrop-blur-[1px]"
        />
      )}

      {/* Slide-Over Virtual Assistant Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Virtual Assistant Cerdas Kaffah AI Concierge"
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-[440px] flex flex-col bg-[#F7F6F2] dark:bg-[#111412] border-l border-[#E5E2DA] dark:border-[#2B312D] shadow-2xl transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="shrink-0 px-5 py-4 bg-white dark:bg-[#181C19] border-b border-[#E5E2DA] dark:border-[#2B312D] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {avatarFailed ? (
              <div className="w-9 h-9 rounded-lg bg-[#14532D]/10 dark:bg-[#52C488]/15 border border-[#14532D]/20 dark:border-[#52C488]/30 flex items-center justify-center shrink-0 text-[#14532D] dark:text-[#52C488]">
                <MessageSquareText className="w-4 h-4" aria-hidden="true" />
              </div>
            ) : (
              <img
                src={KAFFAH_EMBLEM_SRC}
                alt="Emblem Virtual Assistant Kaffah"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-9 h-9 rounded-lg object-cover border border-[#E5E2DA] dark:border-[#2B312D] shrink-0"
              />
            )}
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] truncate">
                Asisten Cerdas Kaffah
              </h2>
              <p className="text-[11px] text-[#5E645F] dark:text-[#9CA49E] truncate">
                Pendamping diskusi &amp; strategi Mastodon
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleResetChat}
                aria-label="Mulai ulang percakapan asisten"
                title="Percakapan baru"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#5E645F] dark:text-[#9CA49E] hover:bg-[#ECEAE3] dark:hover:bg-[#222824] hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup panel asisten"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-[#5E645F] dark:text-[#9CA49E] hover:bg-[#ECEAE3] dark:hover:bg-[#222824] hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Focus Mode Selector */}
        <div className="shrink-0 px-5 py-3 bg-white dark:bg-[#181C19] border-b border-[#E5E2DA] dark:border-[#2B312D] space-y-2">
          <div
            role="group"
            aria-label="Fokus asisten virtual"
            className="grid grid-cols-4 gap-1 p-1 bg-[#F7F6F2] dark:bg-[#111412] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg"
          >
            {FOCUS_OPTIONS.map((opt) => {
              const isSelected = focusMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFocusMode(opt.id)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488] ${
                    isSelected
                      ? 'bg-white dark:bg-[#222824] text-[#14532D] dark:text-[#52C488] border border-[#E5E2DA] dark:border-[#363E39] shadow-2xs'
                      : 'text-[#5E645F] dark:text-[#9CA49E] hover:text-[#1A1D1B] dark:hover:text-[#ECEEEB]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5E645F] dark:text-[#9CA49E]">
            <span>{activeFocus.hint}</span>
            {(workspaceContext.category !== 'umum' || workspaceContext.selectedPostText) && (
              <span className="text-[#14532D] dark:text-[#52C488] font-medium whitespace-nowrap">
                Konteks: {getTopicCategoryLabel(workspaceContext.category)}
                {workspaceContext.selectedPostText ? ' · Draf aktif' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {messages.length === 0 ? (
            <div className="space-y-5">
              <div className="space-y-2">
                <p className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#ECEEEB] leading-snug">
                  Ada yang bisa dibantu untuk komunitas Anda hari ini?
                </p>
                <p className="text-xs leading-relaxed text-[#5E645F] dark:text-[#9CA49E]">
                  Diskusikan strategi komunikasi, tinjau adab pesan, atau rancang kerangka utas Mastodon. Setiap hasil dapat langsung dikirim ke penyusun pesan utama.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-medium text-[#5E645F] dark:text-[#9CA49E]">
                  Mulai cepat
                </p>
                <div className="space-y-2">
                  {QUICK_PROMPTS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => void sendMessage(item.prompt, item.focusMode)}
                      className="w-full text-left px-3.5 py-3 bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] hover:border-[#14532D]/50 dark:hover:border-[#52C488]/50 rounded-xl transition-colors duration-150 flex items-center justify-between gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#1A1D1B] dark:text-[#ECEEEB] group-hover:text-[#14532D] dark:group-hover:text-[#52C488] transition-colors">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-[#5E645F] dark:text-[#9CA49E] mt-0.5 truncate">
                          Mode {FOCUS_OPTIONS.find((f) => f.id === item.focusMode)?.label}
                        </p>
                      </div>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-[#5E645F] dark:text-[#9CA49E] group-hover:text-[#14532D] dark:group-hover:text-[#52C488] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isCopied = copiedId === msg.id;

              if (isUser) {
                return (
                  <div key={msg.id} className="space-y-1 flex flex-col items-end">
                    <div className="text-[11px] text-[#5E645F] dark:text-[#9CA49E] flex items-center gap-1.5">
                      <span>Anda</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{msg.timestamp}</span>
                    </div>
                    <div className="max-w-[90%] bg-[#ECEAE3] dark:bg-[#1F2521] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB] whitespace-pre-wrap">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="space-y-1.5">
                  <div className="text-[11px] text-[#5E645F] dark:text-[#9CA49E] flex items-center gap-1.5">
                    <span className="font-medium text-[#1A1D1B] dark:text-[#ECEEEB]">
                      Asisten Kaffah
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{msg.timestamp}</span>
                    {msg.focusMode && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {FOCUS_OPTIONS.find((f) => f.id === msg.focusMode)?.label ?? 'Umum'}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="bg-white dark:bg-[#181C19] border border-[#E5E2DA] dark:border-[#2B312D] rounded-xl px-4 py-3.5 text-sm leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB]">
                    {msg.error ? (
                      <div role="alert" className="flex items-start gap-2 text-[#B91C1C] dark:text-[#F87171]">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{msg.error}</span>
                      </div>
                    ) : msg.text ? (
                      renderFormattedText(msg.text)
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-[#5E645F] dark:text-[#9CA49E]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#14532D] dark:text-[#52C488]" aria-hidden="true" />
                        <span>Sedang merumuskan jawaban…</span>
                      </div>
                    )}

                    {msg.isStreaming && msg.text && (
                      <span className="inline-flex items-center gap-1.5 mt-2 text-[11px] text-[#5E645F] dark:text-[#9CA49E]">
                        <Loader2 className="w-3 h-3 animate-spin text-[#14532D] dark:text-[#52C488]" aria-hidden="true" />
                        <span>Menulis…</span>
                      </span>
                    )}

                    {!msg.isStreaming && !msg.error && msg.text && (
                      <div className="mt-3 pt-2.5 border-t border-[#E5E2DA]/80 dark:border-[#2B312D] flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleCopyMessage(msg.id, msg.text)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                            isCopied
                              ? 'bg-[#14532D] dark:bg-[#166534] text-white border-[#14532D] dark:border-[#166534]'
                              : 'bg-[#F7F6F2] dark:bg-[#141715] text-[#1A1D1B] dark:text-[#ECEEEB] border-[#E5E2DA] dark:border-[#2B312D] hover:bg-[#ECEAE3] dark:hover:bg-[#222824]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-[#5E645F] dark:text-[#9CA49E]" aria-hidden="true" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleHandoff(msg.text, 'refine')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-[#E5E2DA] dark:border-[#2B312D] bg-[#F7F6F2] dark:bg-[#141715] text-[#14532D] dark:text-[#52C488] hover:bg-[#ECEAE3] dark:hover:bg-[#222824] transition-colors whitespace-nowrap shrink-0"
                        >
                          <SendToBack className="w-3 h-3" aria-hidden="true" />
                          <span>Kirim ke Penyusun</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleHandoff(msg.text, 'thread')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-[#E5E2DA] dark:border-[#2B312D] bg-[#F7F6F2] dark:bg-[#141715] text-[#1A1D1B] dark:text-[#ECEEEB] hover:bg-[#ECEAE3] dark:hover:bg-[#222824] transition-colors whitespace-nowrap shrink-0"
                        >
                          <ListTree className="w-3 h-3 text-[#5E645F] dark:text-[#9CA49E]" aria-hidden="true" />
                          <span>Jadikan Utas</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={endOfMessagesRef} />
        </div>

        {/* Input Composer Footer */}
        <form
          onSubmit={handleSubmit}
          className="shrink-0 p-4 bg-white dark:bg-[#181C19] border-t border-[#E5E2DA] dark:border-[#2B312D] space-y-2.5"
        >
          <label htmlFor="assistant-chat-input" className="sr-only">
            Tulis pertanyaan untuk Virtual Assistant Kaffah
          </label>
          <textarea
            ref={inputRef}
            id="assistant-chat-input"
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            placeholder="Tanyakan strategi, tinjau adab kalimat, atau rancang draf… (Enter kirim)"
            className="w-full bg-[#F7F6F2] dark:bg-[#141715] border border-[#E5E2DA] dark:border-[#2B312D] rounded-lg px-3 py-2.5 text-sm leading-relaxed text-[#1A1D1B] dark:text-[#ECEEEB] placeholder:text-[#8A8F8A] dark:placeholder:text-[#6E7771] resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-[#5E645F] dark:text-[#9CA49E] truncate">
              <span className="font-mono tabular-nums">{input.length} kar</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>Bukan fatwa mengikat</span>
            </span>

            {isStreaming ? (
              <button
                type="button"
                onClick={handleStopStreaming}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 text-xs font-medium text-[#B91C1C] dark:text-[#F87171] bg-[#F7F6F2] dark:bg-[#141715] border border-[#B91C1C]/40 dark:border-[#F87171]/40 rounded-lg hover:bg-[#FEE2E2]/40 dark:hover:bg-[#7F1D1D]/25 transition-colors whitespace-nowrap shrink-0"
              >
                <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Hentikan</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 text-xs font-medium text-white bg-[#14532D] dark:bg-[#166534] rounded-lg hover:bg-[#0F3F22] dark:hover:bg-[#15803D] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] dark:focus-visible:ring-[#52C488]"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kirim</span>
              </button>
            )}
          </div>
        </form>
      </aside>
    </>
  );
};
