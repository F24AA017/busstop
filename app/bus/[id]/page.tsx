import fs from 'fs/promises';
import path from 'path';
import BusMapWrapper from '@/components/BusMapWrapper';
import SeatLayout from '@/components/SeatLayout';
import TimetableWithAlarm from '@/components/TimetableWithAlarm';

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string }>;
}

export default async function BusPage({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const id = resolvedParams.id;
  const lang = resolvedSearchParams.lang === 'en' ? 'en' : 'ja';

  try {
    const indexPath = path.join(process.cwd(), 'data', 'busIndex.json');
    const indexData = JSON.parse(await fs.readFile(indexPath, 'utf-8'));
    const busStopInfo = indexData[id];
    if (!busStopInfo) return <ErrorScreen lang={lang} />;

    const routePath = path.join(process.cwd(), 'data', 'routes', busStopInfo.routeFile);
    const route = JSON.parse(await fs.readFile(routePath, 'utf-8'));

    const dict = {
      currentStop: lang === 'en' ? '📍 Current Bus Stop' : '📍 現在のバス停',
      operator: lang === 'en' ? 'Operator' : '運行事業者',
      boardingRule: lang === 'en' ? 'Boarding Rule' : '乗降口ルール',
      fare: lang === 'en' ? 'Fare' : '運賃',
      adult: lang === 'en' ? 'Adult' : '大人',
      child: lang === 'en' ? 'Child' : '小児',
      timetable: lang === 'en' ? '📅 Timetable (Takasaki Sta. West Exit)' : '📅 高崎駅西口 発車時刻表',
      routeMap: lang === 'en' ? '🗺️ Route Map & Loop Line' : '🗺️ 運行ルート・路線マップ',
      paymentMethod: lang === 'en' ? '💳 Accepted Payments' : '💳 対応決済方法',
      accessibility: lang === 'en' ? '♿ Accessibility' : '♿ バリアフリー情報',
      interiorLayout: lang === 'en' ? '🚌 Vehicle Capacity & Layout' : '🚌 車内座席配置・キャパシティ',
      switchLang: lang === 'en' ? '🇯🇵 日本語' : '🇬🇧 English',
      switchLangLink: lang === 'en' ? `/bus/${id}` : `/bus/${id}?lang=en`,
      available: lang === 'en' ? 'Available' : '対応',
      totalSeats: lang === 'en' ? 'Total Capacity' : '総座席数',
      seatsUnit: lang === 'en' ? 'seats' : '席',
    };

    return (
      <div className="max-w-md mx-auto bg-gray-50 min-h-screen text-gray-900 font-sans antialiased pb-12 shadow-xl border-x border-gray-100">
        <header className="bg-blue-700 text-white px-5 py-4 sticky top-0 shadow-md flex justify-between items-center z-50">
          <div>
            <h1 className="text-lg font-bold tracking-tight">{route.busName[lang]}</h1>
            <p className="text-xs text-blue-100 opacity-90">{route.company[lang]}</p>
          </div>
          <a href={dict.switchLangLink} className="bg-white/10 hover:bg-white/20 text-white font-medium text-xs px-3 py-1.5 rounded-full border border-white/20 backdrop-blur-sm transition-all">
            {dict.switchLang}
          </a>
        </header>

        <main className="p-4 space-y-5">
            <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100">
              <span className="text-xs font-bold text-blue-600 tracking-wide uppercase block mb-1">{dict.currentStop}</span>
              <div className="text-xl font-black text-gray-900">{busStopInfo.busStopName[lang]}</div>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 space-y-4">
              <div>
                <span className="text-xs font-bold text-gray-400 block mb-1">{dict.boardingRule}</span>
                <div className="inline-flex bg-amber-50 text-amber-800 text-sm font-bold px-3 py-1 rounded-lg border border-amber-200">
                  {route.doorRule[lang]}
                </div>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">{route.doorDetail[lang]}</p>
              </div>
              <hr className="border-gray-100" />
              <div>
                <span className="text-xs font-bold text-gray-400 block mb-1">{dict.fare}</span>
                <div className="flex items-baseline space-x-4">
                  <div className="text-sm text-gray-700">{dict.adult}: <span className="text-lg font-extrabold text-emerald-600">{route.fareAdult}円</span></div>
                  <div className="text-sm text-gray-700">{dict.child}: <span className="text-base font-bold text-emerald-600">{route.fareChild}円</span></div>
                  <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200 font-medium">{route.fareRule[lang]}</span>
                </div>
              </div>
            </div>

            {/* インタラクティブGoogle Map埋め込みセクション */}
            <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 space-y-3">
              <h3 className="text-sm font-bold text-gray-800">{dict.routeMap}</h3>
              <BusMapWrapper mapConfig={route.mapConfig} lang={lang} />
              <p className="text-[11px] text-gray-400 leading-normal text-center">
                {lang === 'en' ? 'Pins 1 to 20 show all stops. The red line highlights the loop direction.' : '1〜20のピンが全停留所です。赤い線に沿ってバスが循環します。'}
              </p>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 space-y-3">
              <h3 className="text-sm font-bold text-gray-800">{dict.timetable}</h3>
              <TimetableWithAlarm timetable={route.timetable} lang={lang} />
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 space-y-3">
              <h3 className="text-sm font-bold text-gray-800">{dict.paymentMethod}</h3>
              <div className="space-y-2.5">
                <div className="flex items-start space-x-3 text-sm">
                  <span className="bg-blue-50 text-blue-700 font-bold text-xs px-2 py-0.5 rounded mt-0.5 border border-blue-100">IC</span>
                  <div>
                    <span className="font-semibold block text-gray-800">{lang === 'en' ? 'Transit IC Cards' : '交通系ICカード'}</span>
                    <span className="text-xs text-gray-500">{route.payments.icCard.note[lang]}</span>
                  </div>
                </div>
                <div className="flex items-start space-x-3 text-sm">
                  <span className="bg-emerald-50 text-emerald-700 font-bold text-xs px-2 py-0.5 rounded mt-0.5 border border-emerald-100">現金</span>
                  <div>
                    <span className="font-semibold block text-gray-800">{lang === 'en' ? 'Cash' : '現金払い'}</span>
                    <span className="text-xs text-gray-500">{route.payments.cash.note[lang]}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 space-y-3">
              <h3 className="text-sm font-bold text-gray-800">{dict.accessibility}</h3>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-center space-x-2"><span className="bg-green-100 text-green-800 font-bold px-1.5 py-0.5 rounded text-[10px]">{dict.available}</span><span>{route.accessibility.wheelchair.note[lang]}</span></div>
                <div className="flex items-center space-x-2"><span className="bg-green-100 text-green-800 font-bold px-1.5 py-0.5 rounded text-[10px]">{dict.available}</span><span>{route.accessibility.stroller.note[lang]}</span></div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100 space-y-3">
              <h3 className="text-sm font-bold text-gray-800">{dict.interiorLayout}</h3>
              <p className="text-xs text-gray-600 leading-relaxed">{route.seats.layout[lang]}</p>
              <div className="text-xs text-gray-500">{dict.totalSeats}: <span className="font-bold text-gray-800 text-sm">{route.seats.total}</span> {dict.seatsUnit}</div>
              <SeatLayout lang={lang} />
            </div>

            <div className="text-center text-[10px] text-gray-400 px-4 pt-2">{dict.operator}: {route.phone}</div>
          </main>
      </div>
    );
  } catch (error) {
    return <ErrorScreen lang={lang} />;
  }
}

function ErrorScreen({ lang }: { lang: 'en' | 'ja' }) {
  return (
    <div className="max-w-md mx-auto bg-white min-h-screen flex flex-col justify-center items-center p-6 text-center shadow-xl">
      <div className="text-red-500 text-4xl mb-3">⚠️</div>
      <h1 className="text-lg font-bold text-gray-900">{lang === 'en' ? 'Bus Data Not Found' : 'バスデータが見つかりません'}</h1>
    </div>
  );
}
