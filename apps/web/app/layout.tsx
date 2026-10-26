import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";
import { LanguageProvider } from "@/context/LanguageContext";
import { BeekeeperAudioProvider } from "@/context/BeekeeperAudioContext";
import { WalletProvider } from "@/hooks/useWallet";
import RouteTracker from "@/components/RouteTracker";
import NavigationProgressBar from "@/components/NavigationProgressBar";
import { DevImpersonationBanner } from "@/components/dev/DevImpersonationBanner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-devanagari",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "HoneyChain — Blockchain Honey Traceability",
  description:
    "Blockchain-based honey traceability and smart beekeeping management system with QR-code consumer verification, AI-IoT analytics, and supply chain transparency.",
  keywords: ["honey", "blockchain", "traceability", "beekeeping", "IoT", "AI", "KVIC", "smart agriculture"],
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAF5EB",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className={`${inter.variable} ${devanagari.variable} font-sans antialiased min-h-screen`}>
        <NavigationProgressBar />
        <LanguageProvider>
          <AuthProvider>
            <WalletProvider>
              <BeekeeperAudioProvider>
                <DevImpersonationBanner />
                <RouteTracker />
                {children}
              </BeekeeperAudioProvider>
            </WalletProvider>
          </AuthProvider>
        </LanguageProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                var isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
                if (isLocal) {
                  navigator.serviceWorker.getRegistrations().then(function(regs) {
                    for (var r of regs) { r.unregister(); }
                  }).catch(function() {});
                } else {
                  window.addEventListener('load', function() {
                    navigator.serviceWorker.register('/sw.js').catch(function() {});
                  });
                }
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
