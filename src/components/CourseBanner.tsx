"use client";

import Image from "next/image";

export function CourseBanner() {
  return (
    <div className="group flex items-center justify-center py-2 lg:px-4">
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_20px_45px_-18px_rgba(11,31,58,0.22)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:[transform:perspective(1100px)_rotateY(-7deg)_rotateX(2deg)] lg:group-hover:[transform:perspective(1100px)_rotateY(-2deg)_rotateX(0deg)_translateY(-4px)] lg:group-hover:shadow-[0_28px_55px_-16px_rgba(11,31,58,0.28)]"
      >
        <Image
          src="/images/ai-web-development-banner.png"
          alt="YUR Academy AI Web Development — Master Frontend Web Development Online"
          width={900}
          height={1273}
          priority
          className="h-auto w-full object-cover"
        />
      </div>
    </div>
  );
}
