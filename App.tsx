
import React, { useState, useEffect } from 'react';
import { UserSettings, EmergencyContact, CheckinRecord, AlertLog } from './types';
import { Dashboard } from './components/Dashboard';
import { Settings } from './components/Settings';
import { generateEmergencyAlert } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'settings'>('home');
  const [settings, setSettings] = useState<UserSettings>({
    nickname: '独行者',
    checkinWindowStart: '08:00',
    checkinWindowEnd: '22:00',
    gracePeriodDays: 1,
    customMessage: '这是我的预设平安信息。如果多日未签到，请联系我或查看我的状态。'
  });
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [checkins, setCheckins] = useState<CheckinRecord[]>([]);
  const [alerts, setAlerts] = useState<AlertLog[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const savedSettings = localStorage.getItem('ac_settings');
    const savedContacts = localStorage.getItem('ac_contacts');
    const savedCheckins = localStorage.getItem('ac_checkins');
    const savedAlerts = localStorage.getItem('ac_alerts');
    if (savedSettings) setSettings(JSON.parse(savedSettings));
    if (savedContacts) setContacts(JSON.parse(savedContacts));
    if (savedCheckins) setCheckins(JSON.parse(savedCheckins));
    if (savedAlerts) setAlerts(JSON.parse(savedAlerts));
  }, []);

  const handleCheckin = () => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const newRecord: CheckinRecord = { timestamp: now.getTime(), dateStr };
    
    const updated = [newRecord, ...checkins].filter((item, index, self) => 
      index === self.findIndex((t) => t.dateStr === item.dateStr)
    ).slice(0, 30);

    setCheckins(updated);
    localStorage.setItem('ac_checkins', JSON.stringify(updated));
    
    if ('vibrate' in navigator) navigator.vibrate(50);
  };

  const initiateAlert = async () => {
    if (contacts.length === 0) {
      alert("请先在设置中添加至少一位紧急联系人。");
      setActiveTab('settings');
      return;
    }

    setIsProcessing(true);
    const lastCheckinTime = checkins[0] 
      ? new Date(checkins[0].timestamp).toLocaleString() 
      : '从未签到';
    
    try {
      const alertMsg = await generateEmergencyAlert(settings.nickname, lastCheckinTime, settings.customMessage);
      
      const emailList = contacts.map(c => c.email).filter(e => e.includes('@')).join(',');
      const subject = `紧急通知：您的联系人 ${settings.nickname} 安全状态更新`;
      
      const newAlert: AlertLog = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        contacts: contacts.map(c => c.name),
        status: 'sent'
      };
      
      const updatedAlerts = [newAlert, ...alerts].slice(0, 20);
      setAlerts(updatedAlerts);
      localStorage.setItem('ac_alerts', JSON.stringify(updatedAlerts));

      // Automatic Redirect Logic:
      // We prioritize Gmail for @gmail.com users, otherwise use standard mailto which handles QQ Mail/System Mail.
      const hasGmail = contacts.some(c => c.email.toLowerCase().endsWith('@gmail.com'));

      if (hasGmail) {
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${emailList}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(alertMsg)}`;
        window.open(gmailUrl, '_blank');
      } else {
        const mailtoUrl = `mailto:${emailList}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(alertMsg)}`;
        window.location.href = mailtoUrl;
      }
    } catch (e) {
      console.error(e);
      alert("发送失败，请重试。");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans max-w-md mx-auto overflow-hidden shadow-2xl relative border-x border-slate-200">
      <header className="px-6 py-5 flex justify-between items-center bg-white/90 backdrop-blur-lg sticky top-0 z-30 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center shadow-indigo-200 shadow-lg">
            <i className="fas fa-shield-heart text-white text-xs"></i>
          </div>
          <h1 className="text-xl font-black text-slate-900 tracking-tighter">
            ALIVE<span className="text-indigo-600">CHECK</span>
          </h1>
        </div>
        <button 
          onClick={initiateAlert} 
          disabled={isProcessing}
          className={`group relative px-4 py-2 text-[10px] font-black rounded-full transition-all duration-300 border shadow-sm ${
            isProcessing 
            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-wait' 
            : 'bg-rose-50 text-rose-600 border-rose-100 hover:bg-rose-600 hover:text-white'
          }`}
        >
          <span className="relative z-10">{isProcessing ? '正在生成...' : '立即发送警报'}</span>
          {!isProcessing && <div className="absolute inset-0 bg-rose-600 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300"></div>}
        </button>
      </header>

      <main className="flex-1 overflow-hidden relative">
        {activeTab === 'home' && (
          <Dashboard settings={settings} onCheckin={handleCheckin} lastCheckin={checkins[0]} />
        )}

        {activeTab === 'history' && (
          <div className="p-6 space-y-6 overflow-y-auto h-full pb-32 animate-in slide-in-from-bottom-4 duration-500">
            <div>
              <h3 className="text-xl font-black text-slate-800">活动记录</h3>
              <p className="text-slate-400 text-xs">查看您的安全轨迹与通知记录</p>
            </div>
            
            <div className="space-y-4">
              {alerts.length === 0 && checkins.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                  <i className="fas fa-folder-open text-5xl mb-4 opacity-20"></i>
                  <p className="font-medium">尚无任何活动数据</p>
                </div>
              )}
              
              {alerts.map(a => (
                <div key={a.id} className="bg-white border-l-4 border-rose-500 p-4 rounded-r-2xl shadow-sm flex items-start space-x-4">
                  <div className="bg-rose-50 text-rose-500 p-3 rounded-2xl text-sm"><i className="fas fa-exclamation-triangle"></i></div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-black text-slate-800">警报已直发</p>
                      <span className="text-[9px] font-bold text-slate-400 uppercase">{new Date(a.timestamp).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 font-medium">接收人: {a.contacts.join('、')}</p>
                    <p className="text-[10px] text-slate-400 mt-2 flex items-center">
                      <i className="far fa-clock mr-1"></i> {new Date(a.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}

              {checkins.map(c => (
                <div key={c.timestamp} className="bg-white p-4 rounded-2xl flex items-center justify-between border border-slate-100 shadow-sm transition-hover hover:border-emerald-200">
                  <div className="flex items-center space-x-4">
                    <div className="bg-emerald-50 text-emerald-500 p-3 rounded-2xl text-sm"><i className="fas fa-check-double"></i></div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">完成平安签到</p>
                      <p className="text-[10px] text-slate-400 font-medium">{new Date(c.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-800 bg-slate-50 px-2 py-1 rounded-lg">
                      {new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <Settings 
            settings={settings} 
            contacts={contacts} 
            onSaveSettings={(s) => {
              setSettings(s);
              localStorage.setItem('ac_settings', JSON.stringify(s));
            }}
            onUpdateContacts={(c) => {
              setContacts(c);
              localStorage.setItem('ac_contacts', JSON.stringify(c));
            }}
          />
        )}
      </main>

      <nav className="absolute bottom-8 left-8 right-8 bg-slate-900 shadow-2xl shadow-slate-400 rounded-3xl p-2 flex justify-between items-center z-40 border border-white/10">
        {[
          { id: 'home', icon: 'fa-home-lg-alt' },
          { id: 'history', icon: 'fa-layer-group' },
          { id: 'settings', icon: 'fa-sliders-h' }
        ].map((tab) => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-4 rounded-2xl transition-all duration-300 flex items-center justify-center ${
              activeTab === tab.id 
                ? 'bg-white text-slate-900 shadow-sm scale-105' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <i className={`fas ${tab.icon} text-lg`}></i>
          </button>
        ))}
      </nav>

      {/* Processing Overlay */}
      {isProcessing && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-md z-[60] flex flex-col items-center justify-center animate-in fade-in duration-300">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-900 font-black text-lg">正在智能生成警报...</p>
          <p className="text-slate-500 text-sm mt-2">准备完成后将立即跳转至邮箱</p>
        </div>
      )}
    </div>
  );
};

export default App;
