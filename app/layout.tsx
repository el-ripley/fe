import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import "./globals.css";
import { ReduxProvider } from "../lib/store/providers";
import { SocketProvider } from "../lib/socketio/context";
import { NotificationListener } from "../lib/socketio/NotificationListener";
import { CustomToaster } from "./components/ui/custom-toaster";
import { ThemeProvider } from "./components/theme-provider";
import { FacebookPixelPageView } from "./components/facebook-pixel-pageview";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "El Ripley - Empower Your Support Team with AI",
  description: "AI-powered assistant that works alongside your customer service team. Train your smart AI intern to handle Facebook messages and comments more effectively.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script id="fb-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '814828232035175');
            fbq('track', 'PageView');`}
        </Script>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element -- Facebook Pixel noscript fallback must be raw img */}
          <img
            height={1}
            width={1}
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=814828232035175&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <ThemeProvider>
          <ReduxProvider>
            <SocketProvider>
              <NotificationListener />
              <FacebookPixelPageView />
              {children}
              <CustomToaster />
            </SocketProvider>
          </ReduxProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
