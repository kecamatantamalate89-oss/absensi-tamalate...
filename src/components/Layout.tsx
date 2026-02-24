import React, { useState, useEffect } from 'react';

export const Header: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timeString = currentTime.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Makassar'
  });

  const dateString = currentTime.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Makassar'
  });

  return (
    <header className="bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500 text-white p-6 shadow-lg rounded-b-3xl mb-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 text-right opacity-20 pointer-events-none">
        <div className="text-4xl font-black">{timeString.split(':')[0]}</div>
        <div className="text-4xl font-black">{timeString.split(':')[1]}</div>
      </div>
      
      <div className="max-w-4xl mx-auto text-center space-y-2 relative z-10">
        <h1 className="text-3xl md:text-4xl font-black tracking-tighter uppercase drop-shadow-md">
          SIAGA ABSEN TAMALATE
        </h1>
        <div className="h-1 w-24 bg-white mx-auto rounded-full opacity-50" />
        <p className="text-lg font-bold uppercase tracking-wide">
          PEMERINTAH KOTA MAKASSAR KECAMATAN TAMALATE
        </p>
        <p className="text-sm opacity-90 italic mb-4">
          Jl. Danau Tanjung Bunga Utara No.181 Makassar
        </p>

        <div className="inline-flex flex-col items-center px-6 py-2 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 shadow-inner">
          <span className="text-xs font-black uppercase tracking-widest opacity-80">Waktu Terkini Makassar</span>
          <span className="text-2xl font-black tracking-widest">{timeString} WITA</span>
          <span className="text-[10px] font-bold uppercase opacity-70">{dateString}</span>
        </div>
      </div>
    </header>
  );
};

export const Footer: React.FC = () => {
  return (
    <footer className="mt-12 py-6 border-t border-gray-200 text-center">
      <p className="text-gray-500 text-sm font-medium">
        Hak Cipta Latsar CPNS 2026 Nurmalita Tentisari
      </p>
    </footer>
  );
};
