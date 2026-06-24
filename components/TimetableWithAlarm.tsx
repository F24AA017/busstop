'use client';

import React, { useState } from 'react';

interface TimetableWithAlarmProps {
  timetable: string[];
  lang: string;
}

export default function TimetableWithAlarm({ timetable, lang }: TimetableWithAlarmProps) {
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  const getText = (en: string, ja: string) => (lang === 'en' ? en : ja);

  function openClockApp() {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);

    try {
      if (isAndroid) {
        // Best-effort: Android intent to show alarms
        const intentUrl = 'intent://#Intent;action=android.intent.action.SHOW_ALARMS;end';
        window.location.href = intentUrl;
      } else if (isIOS) {
        // iOS clock scheme
        window.location.href = 'clock://';
      } else {
        // Fallback
        window.location.href = 'clock://';
      }
    } catch (err) {
      try {
        if (isAndroid) window.open('intent://#Intent;action=android.intent.action.SHOW_ALARMS;end', '_self');
        else window.open('clock://', '_self');
      } catch (e) {
        // ignore
      }
    }
  }

  const handleTimeClick = (time: string) => {
    setSelectedTime(time);
    setStatusMessage(null);
    setIsOpening(true);

    setStatusMessage(getText('Opening clock app...', '時計アプリへ遷移します'));

    openClockApp();

    setTimeout(() => {
      setIsOpening(false);
      setStatusMessage(
        getText(
          'If the clock app did not open, please open it manually and set an alarm 5 minutes before.',
          '時計アプリが開かなかった場合は手動で開き、タップした時刻の5分前にアラームをセットしてください。'
        )
      );
    }, 1500);
  };

  return (
    <div>
      <div className="grid grid-cols-4 gap-2 text-center">
        {timetable.map((time: string) => (
          <button
            key={time}
            type="button"
            onClick={() => handleTimeClick(time)}
            className={`cursor-pointer transition-all duration-200 ease-in-out transform active:scale-95 border rounded-xl py-2 font-mono text-sm font-bold shadow-2xs ${
              selectedTime === time
                ? 'bg-blue-500 border-blue-600 text-white'
                : 'bg-gray-50 border-gray-200/60 text-gray-700 hover:bg-blue-50 hover:border-blue-300'
            }`}
            aria-pressed={selectedTime === time}
          >
            {time}
          </button>
        ))}
      </div>

      {statusMessage && (
        <div className="mt-2 text-[12px] text-gray-700 text-center">{statusMessage}</div>
      )}

      {isOpening && (
        <div className="mt-1 text-[11px] text-blue-600 text-center">{getText('Attempting to open clock app…', '時計アプリを開こうとしています…')}</div>
      )}

      <div className="mt-3 text-[10px] text-gray-600 text-center">
        {getText(
          'Please set an alarm five minutes before the tapped time in your clock app.',
          'タップした時刻の5分前にアラームをセットしてください。'
        )}
      </div>
    </div>
  );
}
