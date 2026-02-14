import { useCopilotChatHeadless_c } from '@copilotkit/react-core';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function ChatInterface() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const chatBodyRef = useRef<HTMLDivElement>(null);

  const {
    messages = [],
    sendMessage,
    stopGeneration,
    isLoading,
  } = useCopilotChatHeadless_c();

  // Filter to only user/assistant text messages
  const textMessages = messages.filter(
    (m: { role: string }) => m.role === 'user' || m.role === 'assistant',
  );

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [textMessages.length, isLoading]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const handleSend = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    await sendMessage({
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
    });
  }, [input, isLoading, sendMessage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  };

  const handleQuickPrompt = useCallback(
    (prompt: string) => {
      setInput('');
      sendMessage({
        id: crypto.randomUUID(),
        role: 'user',
        content: prompt,
      });
    },
    [sendMessage],
  );

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className='fixed bottom-6 right-6 z-999 flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 bg-bg-secondary shadow-[0_0_30px_rgba(34,197,94,0.15)] backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-accent/60 hover:shadow-[0_0_40px_rgba(34,197,94,0.3)]'
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        data-cursor-hover
      >
        <div className='relative h-6 w-6'>
          {/* Chat icon */}
          <svg
            className={`absolute inset-0 transition-all duration-300 ${isOpen ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`}
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.5'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              d='M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z'
            />
          </svg>
          {/* Close icon */}
          <svg
            className={`absolute inset-0 transition-all duration-300 ${isOpen ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`}
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='1.5'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              d='M6 18 18 6M6 6l12 12'
            />
          </svg>
        </div>
      </button>

      {/* Chat Panel */}
      <div
        className={`fixed bottom-24 right-6 z-998 flex w-95 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-bg-secondary/95 shadow-[0_25px_60px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-all duration-500 ${
          isOpen
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-4 scale-95 opacity-0'
        }`}
        style={{ height: '520px' }}
        data-lenis-prevent
      >
        {/* Header */}
        <div className='flex items-center justify-between border-b border-border px-5 py-4'>
          <div className='flex items-center gap-3'>
            <div className='relative flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10'>
              <span className='font-mono text-xs font-bold text-accent'>
                AI
              </span>
              <span className='absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-bg-secondary bg-accent' />
            </div>
            <div>
              <h3 className='font-display text-sm font-semibold text-text'>
                Portfolio Assistant
              </h3>
              <p className='text-xs text-text-muted'>
                {isLoading ? (
                  <span className='flex items-center gap-1'>
                    <span className='inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-accent' />
                    Thinking...
                  </span>
                ) : (
                  'Ask about my work'
                )}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className='flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-bg-tertiary hover:text-text'
            aria-label='Close chat'
          >
            <svg
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.5'
              className='h-4 w-4'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                d='m19.5 8.25-7.5 7.5-7.5-7.5'
              />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div
          ref={chatBodyRef}
          className='flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4'
          data-lenis-prevent
        >
          {textMessages.length === 0 && (
            <div className='flex flex-1 flex-col items-center justify-center gap-4 py-8'>
              <div className='flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-bg-tertiary'>
                <svg
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='1'
                  className='h-7 w-7 text-accent'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    d='M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z'
                  />
                </svg>
              </div>
              <div className='text-center'>
                <p className='mb-1 font-display text-sm font-medium text-text'>
                  Hi! I'm Linh's AI assistant
                </p>
                <p className='text-xs leading-relaxed text-text-muted'>
                  Ask me about projects, tech stack,
                  <br />
                  experience, or anything else!
                </p>
              </div>
              {/* Quick prompts */}
              <div className='mt-2 flex flex-wrap justify-center gap-2'>
                {[
                  'What projects has Linh built?',
                  'Tell me about his experience',
                  'What tech stack does he use?',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleQuickPrompt(prompt)}
                    className='rounded-full border border-border bg-bg-tertiary px-3 py-1.5 font-mono text-[10px] text-text-muted transition-all hover:border-accent/40 hover:text-accent'
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {textMessages.map((message) => {
            const isUser = message.role === 'user';
            const content = message.content ?? '';
            return (
              <div
                key={message.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {isLoading &&
                message.id === textMessages[textMessages.length - 1].id ? (
                  <div className='flex items-center gap-1.5 rounded-2xl border border-border bg-bg-tertiary px-4 py-3'>
                    <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:0ms]' />
                    <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:150ms]' />
                    <span className='h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:300ms]' />
                  </div>
                ) : (
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                      isUser
                        ? 'rounded-br-md bg-accent text-bg font-medium'
                        : 'rounded-bl-md border border-border bg-bg-tertiary text-text'
                    }`}
                  >
                    {!isUser ? (
                      <div
                        className='chat-prose whitespace-pre-wrap'
                        dangerouslySetInnerHTML={{
                          __html: formatAssistantMessage(content as any),
                        }}
                      />
                    ) : (
                      <span>{content as string}</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className='border-t border-border p-3'>
          <div className='flex items-center gap-2 rounded-xl border border-border bg-bg-tertiary px-3 py-2 transition-colors focus-within:border-accent/40'>
            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder='Type a message...'
              rows={1}
              className='flex-1 resize-none bg-transparent text-[13px] text-text placeholder:text-text-dim outline-none'
              style={{ maxHeight: '120px' }}
            />
            <div className='flex items-center gap-1'>
              {isLoading ? (
                <button
                  onClick={stopGeneration}
                  className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-500/20 text-red-400 transition-colors hover:bg-red-500/30'
                  aria-label='Stop generating'
                >
                  <svg
                    viewBox='0 0 24 24'
                    fill='currentColor'
                    className='h-3.5 w-3.5'
                  >
                    <rect x='6' y='6' width='12' height='12' rx='2' />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-bg transition-all hover:bg-accent-hover disabled:opacity-30 disabled:hover:bg-accent'
                  aria-label='Send message'
                >
                  <svg
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    className='h-3.5 w-3.5'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      d='M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18'
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
          <p className='mt-2 text-center font-mono text-[9px] text-text-dim'>
            Powered by CopilotKit &middot; AI may make mistakes
          </p>
        </div>
      </div>
    </>
  );
}

function formatAssistantMessage(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(
      /\*\*(.*?)\*\*/g,
      '<strong class="font-semibold text-accent">$1</strong>',
    )
    .replace(
      /`([^`]+)`/g,
      '<code class="rounded bg-bg px-1 py-0.5 font-mono text-[11px] text-accent/80">$1</code>',
    )
    .replace(/\n/g, '<br/>');
}
