'use client';

import React, { useState } from 'react';

interface TimetableWithAlarmProps {
  timetable: string[];
  lang: string;
}

export default function TimetableWithAlarm({ timetable, lang }: TimetableWithAlarmProps) {
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const getText = (en: string, ja: string) => (lang === 'en' ? en : ja);

  const handleTimeClick = (time: string) => {
    setSelectedTime(time);
    setStatusMessage(null);

    // Open clock/alarm app based on device
    const ua = navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(ua);
    const isAndroid = /android/.test(ua);

    if (isAndroid) {
      // Android: Direct intent to Clock/Alarms
      try {
        window.location.href = 'intent://alarm#Intent;action=android.intent.action.SET_ALARM;S.android.intent.extra.alarm.HOUR=1;S.android.intent.extra.alarm.MINUTES=1;end';
      } catch (e) {
        // Fallback: use com.android.alarmclock
        try {
          window.location.href = 'intent://#Intent;package=com.android.alarmclock;action=android.intent.action.SHOW_ALARMS;end';
        } catch (e2) {
          setStatusMessage(getText(`Time: ${time}. Please open Clock app manually.`, `時刻: ${time}。時計アプリを手動で開いてください。`));
        }
      }
    } else if (isIOS) {
      // iOS: Open Clock app via URL scheme
      try {
        window.location.href = 'clock://';
      } catch (e) {
        setStatusMessage(getText(`Time: ${time}. Please open Clock app manually.`, `時刻: ${time}。時計アプリを手動で開いてください。`));
      }
    } else {
      // Desktop: Show instruction
      setStatusMessage(getText(`Time: ${time}. Use your phone to access this feature.`, `時刻: ${time}。スマートフォンからアクセスしてください。`));
    }

    // Copy time to clipboard as backup
    try {
      navigator.clipboard.writeText(time);
    } catch (e) {
      // ignore
    }

    setTimeout(() => {
      if (!statusMessage) {
        setStatusMessage(
          getText(
            `✓ Opening clock app. Set alarm 5 minutes before ${time}.`,
            `✓ 時計アプリを開いています。${time} の5分前にアラームをセットしてください。`
          )
        );
      }
    }, 500);

    setTimeout(() => {
      setSelectedTime(null);
      setStatusMessage(null);
    }, 3000);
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
        <div className="mt-2 text-[12px] text-blue-700 text-center bg-blue-50 p-2 rounded-lg border border-blue-200">
          {statusMessage}
        </div>
      )}

      <div className="mt-3 text-[10px] text-gray-600 text-center">
        {getText(
          'Tap a time to open Clock app and set an alarm 5 minutes before.',
          '時刻をタップして時計アプリを開き、その5分前にアラームをセットしてください。'
        )}
      </div>
    </div>
  );
}
