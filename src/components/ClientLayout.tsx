'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, Eye, MessageSquare, Languages } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarFooter
} from '@/components/ui/sidebar';
import { Button } from './ui/button';

export function ClientLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t, setLanguage, language } = useLanguage();
  const pageTitle = pathname === '/' ? t('papa') : t('sizeDetector');
  
  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'or' : 'en');
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2.5">
            <div className="bg-primary rounded-md p-1.5 flex items-center justify-center">
              <Eye className="h-5 w-5 text-primary-foreground" />
            </div>
            <h2 className="font-headline text-lg font-semibold tracking-wide">VisualSizeAI</h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive={pathname === '/'} asChild tooltip={t('papa')}>
                <Link href="/">
                  <MessageSquare />
                  <span>{t('papa')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton isActive={pathname === '/size-detector'} asChild tooltip={t('sizeDetector')}>
                <Link href="/size-detector">
                  <Camera />
                  <span>{t('sizeDetector')}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            <Button variant="ghost" onClick={toggleLanguage} className="w-full justify-start gap-2">
                <Languages className="w-4 h-4"/>
                <span className='group-data-[collapsible=icon]:hidden'>{language === 'en' ? 'Odia' : 'English'}</span>
            </Button>
        </SidebarFooter>
      </Sidebar>
      <div className="flex flex-col min-h-screen w-full peer-data-[state=collapsed]:peer-data-[collapsible=icon]:pl-[--sidebar-width-icon] peer-data-[state=expanded]:peer-data-[collapsible=icon]:pl-[--sidebar-width-icon] md:pl-[--sidebar-width] peer-data-[collapsible=offcanvas]:pl-0 transition-[padding] ease-linear duration-200">
        <SidebarInset className="bg-background flex flex-col flex-1">
          <header className="flex h-14 items-center gap-4 border-b bg-background/95 px-4 sm:px-6 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-30">
            <div className="md:hidden">
              <SidebarTrigger />
            </div>
            <h1 className="text-xl font-headline font-semibold">{pageTitle}</h1>
          </header>
          <main className="flex-1 flex flex-col overflow-hidden">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
