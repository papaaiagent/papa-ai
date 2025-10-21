'use client';

import { getChartAnalysis, getChatResponse } from '@/lib/actions';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Paperclip, Mic, Send, Sparkles, User } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState, useEffect, type FormEvent } from 'react';
import { ScrollArea } from './ui/scroll-area';
import { useLanguage } from '@/contexts/LanguageContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: React.ReactNode;
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();
  const { t } = useLanguage();

  const { toast } = useToast();
  const { isListening, transcript, startListening, stopListening } = useSpeechRecognition({
    language: language === 'or' ? 'or-IN' : 'en-US',
    onSpeechEnd: (text) => {
      setInput(text);
      stopListening();
    },
  });

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTo({
            top: scrollAreaRef.current.scrollHeight,
            behavior: 'smooth',
        });
    }
  }, [messages]);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsSending(true);

    const result = await getChatResponse(userMessage.content as string, language);

    let aiContent;
    if (result.success) {
      aiContent = result.response;
    } else {
      aiContent = `Error: ${result.error}`;
      toast({
        variant: 'destructive',
        title: t('error'),
        description: result.error,
      });
    }

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: aiContent,
    };
    setMessages((prev) => [...prev, aiMessage]);
    setIsSending(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        variant: 'destructive',
        title: t('invalidFileTypeTitle'),
        description: t('invalidFileTypeDescription'),
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUri = event.target?.result as string;

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: (
          <div className="flex flex-col gap-2">
            <p>{t('analyzeChart')}</p>
            <Image
              src={dataUri}
              alt="Uploaded chart"
              width={300}
              height={200}
              className="rounded-lg border"
              data-ai-hint="chart analysis"
            />
          </div>
        ),
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsSending(true);

      const result = await getChartAnalysis(dataUri);

      let aiContent;
      if (result.success) {
        aiContent = result.insights;
      } else {
        aiContent = `Error: ${result.error}`;
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiContent,
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsSending(false);
    };
    reader.readAsDataURL(file);
    // Reset file input
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="flex-1 flex flex-col w-full max-w-3xl mx-auto h-full p-0">
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-6">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground mt-8">
              <Sparkles className="mx-auto h-12 w-12 mb-4" />
              <h2 className="text-xl font-semibold">{t('welcomeTitle')}</h2>
              <p>{t('welcomeMessage')}</p>
            </div>
          )}
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex items-start gap-3',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              {message.role === 'assistant' && (
                <Avatar className="w-8 h-8 border">
                  <AvatarFallback className="bg-primary text-primary-foreground"><Sparkles className="h-4 w-4" /></AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  'rounded-lg p-3 max-w-[80%] break-words',
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border'
                )}
              >
                {typeof message.content === 'string' ? <p className="leading-relaxed">{message.content}</p> : message.content}
              </div>
              {message.role === 'user' && (
                <Avatar className="w-8 h-8 border">
                  <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isSending && (
            <div className="flex items-start gap-3 justify-start">
              <Avatar className="w-8 h-8 border">
                <AvatarFallback className="bg-primary text-primary-foreground"><Sparkles className="h-4 w-4" /></AvatarFallback>
              </Avatar>
              <div className="rounded-lg p-3 bg-card border">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse delay-0"></div>
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse delay-200"></div>
                  <div className="w-2 h-2 rounded-full bg-muted-foreground animate-pulse delay-400"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <form
          onSubmit={handleSendMessage}
          className="relative"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? t('listening') : t('typeMessage')}
            className="pr-28 pl-12 h-12 text-base"
            disabled={isSending}
          />
          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSending}
              aria-label={t('attachFile')}
            >
              <Paperclip className="w-5 h-5" />
            </Button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
          </div>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <Button
              type="button"
              variant={isListening ? "secondary" : "ghost"}
              size="icon"
              onClick={toggleListening}
              disabled={isSending}
              aria-label={t('useVoice')}
            >
              <Mic className={cn("w-5 h-5", isListening && "text-destructive")} />
            </Button>
            <Button type="submit" size="icon" disabled={!input.trim() || isSending} aria-label={t('sendMessage')}>
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
