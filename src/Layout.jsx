import React from 'react';
import BottomNav from '@/components/ui/BottomNav';
import { Toaster } from "@/components/ui/sonner";

export default function Layout({ children }) {
    return (
        <div className="min-h-screen bg-zinc-50">
            <style>{`
        :root {
          --primary: 45 93% 72%;
          --primary-foreground: 0 0% 15%;
        }
        
        .pb-safe {
          padding-bottom: env(safe-area-inset-bottom, 0px);
        }
        
        /* iOS PWA styles */
        @supports (-webkit-touch-callout: none) {
          .min-h-screen {
            min-height: -webkit-fill-available;
          }
        }
        
        /* Prevent pull-to-refresh */
        body {
          overscroll-behavior-y: contain;
        }
        
        /* Hide scrollbar but keep functionality */
        ::-webkit-scrollbar {
          width: 0px;
          background: transparent;
        }
        
        /* Smooth scrolling */
        html {
          scroll-behavior: smooth;
        }
        
        /* Input zoom prevention on iOS */
        input, select, textarea {
          font-size: 16px !important;
        }
      `}</style>

            <main className="pb-20">
                {children}
            </main>

            <BottomNav />
            <Toaster
                position="top-center"
                toastOptions={{
                    style: {
                        background: '#18181b',
                        color: 'white',
                        border: 'none',
                    },
                }}
            />
        </div>
    );
}