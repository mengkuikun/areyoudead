
import React, { useState } from 'react';
import { UserSettings, EmergencyContact } from '../types';

interface SettingsProps {
  settings: UserSettings;
  contacts: EmergencyContact[];
  onSaveSettings: (s: UserSettings) => void;
  onUpdateContacts: (c: EmergencyContact[]) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, contacts, onSaveSettings, onUpdateContacts }) => {
  const [localSettings, setLocalSettings] = useState(settings);
  const [localContacts, setLocalContacts] = useState(contacts);

  const addContact = () => {
    if (localContacts.length >= 3) return;
    setLocalContacts([...localContacts, { id: Date.now().toString(), name: '', email: '', phone: '' }]);
  };

  const updateContact = (id: string, field: keyof EmergencyContact, value: string) => {
    setLocalContacts(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  const removeContact = (id: string) => {
    setLocalContacts(prev => prev.filter(c => c.id !== id));
  };

  const handleSave = () => {
    onSaveSettings(localSettings);
    onUpdateContacts(localContacts);
    alert("设置已保存");
  };

  return (
    <div className="p-6 pb-32 space-y-8 overflow-y-auto h-full">
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center">
          <i className="fas fa-user-cog mr-2 text-indigo-500"></i> 基本设置
        </h3>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">我的昵称</label>
            <input 
              className="w-full bg-slate-50 border-none rounded-lg p-3 text-slate-700 focus:ring-2 ring-indigo-500"
              value={localSettings.nickname}
              onChange={e => setLocalSettings({...localSettings, nickname: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">开始时间</label>
              <input type="time" className="w-full bg-slate-50 border-none rounded-lg p-3" value={localSettings.checkinWindowStart} onChange={e => setLocalSettings({...localSettings, checkinWindowStart: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">结束时间</label>
              <input type="time" className="w-full bg-slate-50 border-none rounded-lg p-3" value={localSettings.checkinWindowEnd} onChange={e => setLocalSettings({...localSettings, checkinWindowEnd: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">宽限天数 (N={localSettings.gracePeriodDays})</label>
            <input type="range" min="1" max="7" className="w-full" value={localSettings.gracePeriodDays} onChange={e => setLocalSettings({...localSettings, gracePeriodDays: parseInt(e.target.value)})} />
            <p className="text-[10px] text-slate-400 mt-1">连续未签到达此天数将触发警报</p>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">自定义警报备注</label>
            <textarea 
              className="w-full bg-slate-50 border-none rounded-lg p-3 text-slate-700 focus:ring-2 ring-indigo-500 h-24 resize-none text-sm"
              placeholder="例如：我身体不太好，如果收到这条信息请务必来看看我。"
              value={localSettings.customMessage}
              onChange={e => setLocalSettings({...localSettings, customMessage: e.target.value})}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800 flex items-center">
            <i className="fas fa-users-medical mr-2 text-rose-500"></i> 紧急联系人
          </h3>
          <button onClick={addContact} className="text-indigo-600 text-sm font-bold">+ 添加</button>
        </div>
        <div className="space-y-3">
          {localContacts.map((contact, idx) => (
            <div key={contact.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 relative group">
              <button onClick={() => removeContact(contact.id)} className="absolute top-2 right-2 text-slate-300 hover:text-rose-500 transition-colors">
                <i className="fas fa-times-circle"></i>
              </button>
              <div className="grid grid-cols-1 gap-2">
                <input placeholder="姓名" className="bg-transparent font-bold border-b border-transparent focus:border-indigo-100 outline-none" value={contact.name} onChange={e => updateContact(contact.id, 'name', e.target.value)} />
                <input placeholder="邮箱或手机号" className="bg-transparent text-sm text-slate-500 outline-none" value={contact.email} onChange={e => updateContact(contact.id, 'email', e.target.value)} />
              </div>
            </div>
          ))}
          {localContacts.length === 0 && <p className="text-center text-slate-400 py-4 italic">请至少添加一个联系人</p>}
        </div>
      </section>

      <button 
        onClick={handleSave}
        className="w-full bg-indigo-600 text-white font-bold py-4 rounded-2xl shadow-lg hover:bg-indigo-700 transition-colors"
      >
        保存所有设置
      </button>
    </div>
  );
};
