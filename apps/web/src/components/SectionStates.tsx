"use client";

import type { ReactNode } from "react";

const ICON_PATHS: Record<string, ReactNode> = {
  car: (
    <>
      <path d="m5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11" />
      <path d="M3 11h18v7H3zM6 18v2m12-2v2M6 14h.01M18 14h.01" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  message: (
    <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
  ),
  bookmark: <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z" />,
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z" />
    </>
  ),
};

export function StateIcon({ name, size = 30 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name] ?? ICON_PATHS.car}
    </svg>
  );
}

export function LoadingCard({
  label,
  message,
  icon,
}: {
  label: string;
  message: string;
  icon: ReactNode;
}) {
  return (
    <div className="min-h-[440px] p-[44px_35px] flex flex-col items-center justify-center text-center rounded-[12px] border border-[#1c2921] bg-[#0d130f] overflow-hidden">
      <div className="w-[63px] h-[63px] grid place-items-center rounded-[19px] text-[#39ff88] border border-[#39ff8850] bg-[#12251a] shadow-[0_0_35px_#39ff8817] mb-[23px]">
        {icon}
      </div>
      <span className="text-[9px] font-mono tracking-[1.5px] text-[#39ff88]">{label}</span>
      <p className="mt-2.5 text-[12px] text-[#87948b]">{message}</p>
    </div>
  );
}

export function ErrorCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="min-h-[440px] p-[44px_35px] flex flex-col items-center justify-center text-center rounded-[12px] border border-[#1c2921] bg-[#0d130f] overflow-hidden">
      <span className="text-[9px] font-mono tracking-[1.5px] text-[#ff7a7a]">
        ERRO DE CONEXÃO
      </span>
      <h3 className="mt-3 mb-2 text-[23px] tracking-[-0.7px] text-[#f0f5f1]">{message}</h3>
      <button
        className="flex items-center gap-2.5 mt-4 px-4 py-[11px] rounded-[7px] border border-[#294333] bg-[#102017] text-[#39ff88] text-[11px] cursor-pointer hover:bg-[#173323] transition-colors"
        onClick={onRetry}
      >
        Tentar novamente
        <svg
          width={15}
          height={15}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 17 17 7M7 7h10v10" />
        </svg>
      </button>
    </div>
  );
}

export function EmptyCard({
  title,
  message,
  icon,
}: {
  title: string;
  message: string;
  icon: ReactNode;
}) {
  return (
    <div className="min-h-[440px] p-[44px_35px] flex flex-col items-center justify-center text-center rounded-[12px] border border-[#1c2921] bg-[#0d130f] overflow-hidden">
      <div className="relative w-[130px] h-[130px] grid place-items-center mb-[27px]">
        <div className="absolute inset-1 rounded-full border border-[#39ff8824]" />
        <div className="absolute inset-[18px] rounded-full border border-dashed border-[#39ff8830]" />
        <div className="w-[63px] h-[63px] grid place-items-center rounded-[19px] text-[#39ff88] border border-[#39ff8850] bg-[#12251a] shadow-[0_0_35px_#39ff8817]">
          {icon}
        </div>
      </div>
      <h3 className="text-[23px] tracking-[-0.7px] text-[#f0f5f1]">{title}</h3>
      <p className="mt-2 max-w-[350px] text-[12px] leading-relaxed text-[#87948b]">{message}</p>
    </div>
  );
}
