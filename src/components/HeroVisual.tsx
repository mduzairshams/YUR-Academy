export function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-slate-200 bg-[#0B1F3A] text-slate-100"
    >
      {/* Window bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
        </div>
        <span className="font-mono text-xs text-slate-400">
          ai-web-development / index.html
        </span>
      </div>

      {/* Structured Code & Session Preview */}
      <div className="grid divide-y divide-white/10 sm:grid-cols-12 sm:divide-x sm:divide-y-0">
        <div className="p-5 font-mono text-xs leading-6 sm:col-span-7">
          <p className="text-slate-400">&lt;!-- Week 1–5 Curriculum --&gt;</p>
          <p>
            <span className="text-[#C4B5FD]">&lt;main</span>{" "}
            <span className="text-slate-300">class=</span>
            <span className="text-emerald-300">&quot;workspace&quot;</span>
            <span className="text-[#C4B5FD]">&gt;</span>
          </p>
          <p className="pl-4">
            <span className="text-[#C4B5FD]">&lt;section&gt;</span>
            <span className="text-white">HTML, CSS &amp; JavaScript</span>
            <span className="text-[#C4B5FD]">&lt;/section&gt;</span>
          </p>
          <p className="pl-4">
            <span className="text-[#C4B5FD]">&lt;section&gt;</span>
            <span className="text-white">AI-Assisted Workflows</span>
            <span className="text-[#C4B5FD]">&lt;/section&gt;</span>
          </p>
          <p className="pl-4">
            <span className="text-[#C4B5FD]">&lt;section&gt;</span>
            <span className="text-white">Real-World Projects</span>
            <span className="text-[#C4B5FD]">&lt;/section&gt;</span>
          </p>
          <p>
            <span className="text-[#C4B5FD]">&lt;/main&gt;</span>
          </p>
        </div>

        <div className="flex flex-col justify-between bg-[#102A4C]/70 p-5 sm:col-span-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C4B5FD]">
              Live Session Structure
            </p>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="border-l-2 border-[#7C3AED] pl-3">
                <dt className="font-semibold text-white">60 Minutes</dt>
                <dd className="text-slate-300">
                  Core concepts and instructor-led teaching
                </dd>
              </div>
              <div className="border-l-2 border-slate-400 pl-3">
                <dt className="font-semibold text-white">30 Minutes</dt>
                <dd className="text-slate-300">
                  Hands-on implementation and doubt clearing
                </dd>
              </div>
            </dl>
          </div>
          <p className="mt-6 border-t border-white/10 pt-3 font-mono text-[11px] text-slate-300">
            Mon–Fri &middot; 26 Live Sessions
          </p>
        </div>
      </div>
    </div>
  );
}
