'use client';

interface SeatLayoutProps {
  lang: string;
}

export default function SeatLayout({ lang }: SeatLayoutProps) {
  const isEn = lang === 'en';

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <div className="rounded-[28px] border border-slate-300 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4 text-center">
          <div className="text-xs uppercase tracking-[0.3em] text-slate-500">
            {isEn ? 'Smart Bus Interior' : 'スマートバス 車内図'}
          </div>
          <div className="mt-3 text-sm font-semibold text-slate-800">
            {isEn ? 'Monotone Layout' : 'モノトーン レイアウト'}
          </div>
        </div>

        <div className="px-5 py-4 space-y-4">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-slate-500">
            <div className="rounded-3xl border border-slate-200 bg-slate-100 px-3 py-2 text-center">
              {isEn ? 'Rear Boarding' : '中扉 後ろ乗り'}
            </div>
            <div className="h-0.5 w-full bg-slate-200" />
            <div className="rounded-3xl border border-slate-200 bg-slate-100 px-3 py-2 text-center">
              {isEn ? 'Front Alighting' : '前扉 前降り'}
            </div>
          </div>

          <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="rounded-3xl border border-slate-200 bg-slate-100 px-3 py-2 text-center text-[11px] uppercase tracking-[0.18em] text-slate-600">
                {isEn ? 'Driver' : '運転席'}
              </div>
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-slate-500">
                <span className="rounded-full bg-slate-100 px-3 py-2 border border-slate-200">
                  {isEn ? 'Front Door' : '前扉'}
                </span>
                <span className="text-slate-300">→</span>
                <span className="rounded-full bg-slate-100 px-3 py-2 border border-slate-200">
                  {isEn ? 'Entrance' : '中扉'}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-[minmax(0,1fr)_48px_minmax(0,1fr)] gap-x-3 gap-y-3">
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((seat) => (
                    <div
                      key={`seat-${seat}`}
                      className="rounded-2xl border border-slate-300 bg-white py-4 text-center text-sm font-semibold text-slate-800 shadow-sm"
                    >
                      {seat}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 py-4 text-[11px] uppercase tracking-[0.18em] text-slate-500">
                <div>AISLE</div>
                <div className="mt-2 h-10 w-[1px] rounded-full bg-slate-300" />
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3">
                  {[5, 6, 7].map((seat) => (
                    <div
                      key={`seat-${seat}`}
                      className="rounded-2xl border border-slate-300 bg-white py-4 text-center text-sm font-semibold text-slate-800 shadow-sm"
                    >
                      {seat}
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-span-3 rounded-3xl border border-slate-200 bg-slate-100 p-3 text-center text-[11px] uppercase tracking-[0.18em] text-slate-500">
                {isEn ? 'Step up to rear section' : 'ここから後方へ'}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[8, 9].map((seat) => (
                  <div
                    key={`seat-${seat}`}
                    className="rounded-2xl border border-slate-300 bg-white py-4 text-center text-sm font-semibold text-slate-800 shadow-sm"
                  >
                    {seat}
                  </div>
                ))}
              </div>

              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 py-4 text-[11px] uppercase tracking-[0.18em] text-slate-500">
                <div>AISLE</div>
                <div className="mt-2 h-10 w-[1px] rounded-full bg-slate-300" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[10, 11].map((seat) => (
                  <div
                    key={`seat-${seat}`}
                    className="rounded-2xl border border-slate-300 bg-white py-4 text-center text-sm font-semibold text-slate-800 shadow-sm"
                  >
                    {seat}
                  </div>
                ))}
              </div>

              <div className="col-span-3 mt-3 grid grid-cols-5 gap-3">
                {[12, 13, 14, 15, 16].map((seat) => (
                  <div
                    key={`seat-${seat}`}
                    className="rounded-2xl border border-slate-300 bg-white py-4 text-center text-sm font-semibold text-slate-800 shadow-sm"
                  >
                    {seat}
                  </div>
                ))}
              </div>

              <div className="col-span-3 mt-3 rounded-3xl border border-slate-200 bg-slate-100 p-3 text-center text-[11px] uppercase tracking-[0.18em] text-slate-500">
                {isEn ? 'Rear bench seating' : '後方ロングシート'}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 px-5 py-4">
          <div className="grid grid-cols-2 gap-3 text-[12px] text-slate-600 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-100 px-3 py-3 text-center">
              <div className="font-semibold text-slate-800">{isEn ? 'Seat' : '座席'}</div>
              <div className="text-slate-500">{isEn ? 'Standard' : '一般席'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-100 px-3 py-3 text-center">
              <div className="font-semibold text-slate-800">{isEn ? 'Aisle' : '通路'}</div>
              <div className="text-slate-500">{isEn ? 'Walkway' : '通路'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-100 px-3 py-3 text-center">
              <div className="font-semibold text-slate-800">{isEn ? 'Driver' : '運転席'}</div>
              <div className="text-slate-500">{isEn ? 'Cab' : '運転席'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-100 px-3 py-3 text-center">
              <div className="font-semibold text-slate-800">{isEn ? 'Door' : '乗降口'}</div>
              <div className="text-slate-500">{isEn ? 'Entry / Exit' : '乗降口'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
