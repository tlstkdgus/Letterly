import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Letterly — AI 자소서 생성기",
  description: "Claude + Gemini 기반 맞춤형 자기소개서 생성 서비스",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className={`${inter.className} bg-black text-white`}>
        <nav className="fixed top-0 inset-x-0 z-50 h-14 flex items-center border-b border-[#111] bg-black/90 backdrop-blur-xl">
          <div className="max-w-5xl mx-auto px-6 w-full flex items-center justify-between">
            <Link href="/" className="text-sm font-semibold tracking-tight text-white">
              Letterly
            </Link>
            <div className="flex items-center gap-6">
              <Link href="/company" className="text-[13px] text-[#555] hover:text-white transition-colors">
                기업 분석
              </Link>
            </div>
          </div>
        </nav>
        <div className="pt-14">{children}</div>
      </body>
    </html>
  );
}
