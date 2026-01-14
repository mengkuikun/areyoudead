
import React, { useState, useEffect } from 'react';
import { CheckinRecord, UserSettings } from '../types';
import { getHealthQuote } from '../services/geminiService';

interface DashboardProps {
  settings: UserSettings;
  onCheckin: () => void;
  lastCheckin?: CheckinRecord;
}

export const Dashboard: React.FC<DashboardProps> = ({ settings, onCheckin, lastCheckin }) => {
  const [quote, setQuote] = useState("正在为您准备今日问候...");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isSuccessAnimating, setIsSuccessAnimating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    getHealthQuote().then(q => setQuote(q.trim()));
    return () => clearInterval(timer);
  }, []);

  const isWithinWindow = () => {
    const nowStr = currentTime.getHours().toString().padStart(2, '0') + ":" + 
                   currentTime.getMinutes().toString().padStart(2, '0');
    return nowStr >= settings.checkinWindowStart && nowStr <= settings.checkinWindowEnd;
  };

  const hasCheckedInToday = () => {
    if (!lastCheckin) return false;
    const today = new Date().toLocaleDateString();
    return new Date(lastCheckin.timestamp).toLocaleDateString() === today;
  };

  const canCheckIn = isWithinWindow() && !hasCheckedInToday();

  const handleButtonClick = () => {
    if (canCheckIn) {
      setIsSuccessAnimating(true);
      onCheckin();
      setTimeout(() => setIsSuccessAnimating(false), 2000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-8 p-6 animate-in fade-in zoom-in-95 duration-700">
      <div className="text-center space-y-3 transition-all duration-500">
        <h2 className="text-6xl font-black text-slate-800 tracking-tight transition-all duration-300">
          {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </h2>
        <div className="max-w-xs mx-auto overflow-hidden">
          <p className="text-slate-500 font-medium italic leading-relaxed text-lg animate-in slide-in-from-top-2 duration-1000">
            “{quote}”
          </p>
        </div>
      </div>

      <div className="relative group">
        {/* Success Glow Animation */}
        <div className={`absolute -inset-12 rounded-full blur-3xl transition-all duration-1000 ${
          isSuccessAnimating ? 'bg-emerald-400 opacity-60 scale-125' : 
          canCheckIn ? 'bg-emerald-400/30 opacity-40 animate-pulse' : 'bg-slate-200/20 opacity-0'
        }`}></div>
        
        {/* Floating Particles Simulation */}
        {isSuccessAnimating && (
          <div className="absolute inset-0 pointer-events-none">
             {[...Array(8)].map((_, i) => (
               <div key={i} 
                className="absolute w-2 h-2 bg-emerald-400 rounded-full animate-ping"
                style={{
                  top: `${Math.random() * 100}%`,
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: '1s'
                }}
               />
             ))}
          </div>
        )}

        <button
          onClick={handleButtonClick}
          disabled={!canCheckIn}
          className={`relative w-72 h-72 rounded-full flex flex-col items-center justify-center transition-all duration-700 shadow-2xl transform ${
            isSuccessAnimating ? 'scale-110 rotate-3 shadow-emerald-400/50' : 
            canCheckIn 
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer hover:shadow-emerald-200 hover:-translate-y-1' 
              : 'bg-slate-100 text-slate-300 cursor-not-allowed border-8 border-white scale-100'
          }`}
        >
          <div className={`transition-transform duration-500 ${isSuccessAnimating ? 'scale-125' : 'group-hover:scale-110'}`}>
            <i className={`fas ${hasCheckedInToday() || isSuccessAnimating ? 'fa-heart animate-bounce' : 'fa-fingerprint'} text-7xl mb-4`}></i>
          </div>
          <span className="text-2xl font-black tracking-tight">
            {isSuccessAnimating ? '平安送达' : hasCheckedInToday() ? '今日已确认' : '报个平安'}
          </span>
          {!hasCheckedInToday() && !isSuccessAnimating && (
            <span className="text-sm mt-2 opacity-75 font-medium animate-pulse">
              {isWithinWindow() ? '点击完成签到' : `请在 ${settings.checkinWindowStart} 后尝试`}
            </span>
          )}
        </button>
      </div>

      <div className={`w-full max-w-sm bg-white rounded-3xl p-6 shadow-sm border border-slate-100 backdrop-blur-sm bg-white/50 transition-all duration-500 ${isSuccessAnimating ? 'ring-4 ring-emerald-100 translate-y-[-4px]' : ''}`}>
        <div className="flex justify-between items-center mb-4">
          <span className="text-slate-400 font-bold text-xs uppercase tracking-wider">最后签到时间</span>
          <span className={`text-slate-700 font-mono text-sm font-bold transition-colors duration-500 ${isSuccessAnimating ? 'text-emerald-600' : ''}`}>
            {lastCheckin ? new Date(lastCheckin.timestamp).toLocaleString([], { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '等待首次确认'}
          </span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-1000 ease-in-out ${hasCheckedInToday() || isSuccessAnimating ? 'bg-emerald-500 w-full' : 'bg-slate-300 w-0'}`}
          ></div>
        </div>
        {!isWithinWindow() && !hasCheckedInToday() && (
          <p className="text-[10px] text-rose-400 mt-3 font-bold text-center animate-bounce">
            <i className="fas fa-clock mr-1"></i> 当前不在签到窗口时间内
          </p>
        )}
      </div>
    </div>
  );
};
