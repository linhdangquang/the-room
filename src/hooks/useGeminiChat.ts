import { GoogleGenAI } from '@google/genai';
import { useCallback, useRef, useState } from 'react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface UseGeminiChatOptions {
  systemPrompt: string;
  apiKey: string;
  model?: string;
}

export function useGeminiChat({
  systemPrompt,
  apiKey,
  model = 'gemini-3-flash-preview',
}: UseGeminiChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // We keep a single chat session so history is managed by the SDK
  const chatRef = useRef<ReturnType<GoogleGenAI['chats']['create']> | null>(
    null,
  );
  const abortRef = useRef<boolean>(false);

  // Lazily initialise (or re-initialise) the chat session
  const getChat = useCallback(() => {
    if (!chatRef.current) {
      const ai = new GoogleGenAI({ apiKey });
      chatRef.current = ai.chats.create({
        model,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      });
    }
    return chatRef.current;
  }, [apiKey, model, systemPrompt]);

  const sendMessage = useCallback(
    async (userText: string) => {
      if (!userText.trim() || isLoading) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: userText.trim(),
      };
      const assistantId = crypto.randomUUID();

      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: assistantId, role: 'assistant', content: '' },
      ]);
      setIsLoading(true);
      abortRef.current = false;

      try {
        const chat = getChat();
        const stream = await chat.sendMessageStream({
          message: userText.trim(),
        });

        let accumulated = '';
        for await (const chunk of stream) {
          if (abortRef.current) break;
          const text = chunk.text ?? '';
          if (text) {
            accumulated += text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: accumulated } : m,
              ),
            );
          }
        }
      } catch (err: unknown) {
        if (abortRef.current) {
          // User stopped — leave whatever was streamed so far
        } else {
          const msg = err instanceof Error ? err.message : String(err);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: `Sorry, something went wrong: ${msg}` }
                : m,
            ),
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, getChat],
  );

  const stopGeneration = useCallback(() => {
    abortRef.current = true;
  }, []);

  return { messages, sendMessage, isLoading, stopGeneration };
}
