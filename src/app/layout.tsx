import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { Web3Provider } from "@/hooks/useWeb3";
import Navbar from "@/components/layout/Navbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "UniChain | Smart University Reassessment",
  description: "Automated, transparent, and fair university backlog and reassessment system powered by Blockchain.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${outfit.variable} font-sans antialiased overflow-x-hidden selection:bg-white selection:text-black`}>
        <Web3Provider>
          <div className="relative min-h-screen flex flex-col">
            {/* Background elements */}
            <div className="fixed inset-0 -z-10 pointer-events-none">
              <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[140px] opacity-40 animate-pulse" />
              <div className="absolute bottom-[5%] left-[-5%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px] opacity-20 animate-pulse" />
              <div className="absolute top-[40%] left-[20%] w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-[100px] opacity-10 animate-pulse" />
            </div>
            
            <Navbar />
            <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-10 py-12">
              {children}
            </main>
          </div>
        </Web3Provider>
      </body>
    </html>
  );
}
