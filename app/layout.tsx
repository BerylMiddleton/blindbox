import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BlindBox - FHEVM Powered NFT Mystery Boxes",
  description: "Experience the thrill of opening mystery boxes with provably fair randomness powered by FHEVM technology",
  keywords: ["FHEVM", "NFT", "BlindBox", "Zama", "Ethereum", "DApp", "Mystery Box"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
            <header className="border-b border-white/10 bg-black/20 backdrop-blur-sm">
              <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"></div>
                    <h1 className="text-2xl font-bold text-white">BlindBox</h1>
                  </div>
                  <div className="text-sm text-gray-300">
                    Powered by FHEVM
                  </div>
                </div>
              </div>
            </header>
            <main className="container mx-auto px-4 py-8">
              {children}
            </main>
            <footer className="border-t border-white/10 bg-black/20 backdrop-blur-sm mt-16">
              <div className="container mx-auto px-4 py-6">
                <div className="text-center text-gray-400">
                  <p>© 2024 BlindBox. Built with FHEVM for provably fair randomness.</p>
                </div>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
