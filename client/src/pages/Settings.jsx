import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Settings as SettingsIcon, 
  ShieldCheck, 
  Send, 
  MessageSquare, 
  Globe, 
  Database 
} from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();

  const getRolePermissions = (role) => {
    switch (role) {
      case 'super_admin':
        return [
          'Create and save campaign drafts',
          'Modify scheduled campaign execution times',
          'Publish campaigns immediately to fanning pipelines',
          'Read publication history logs and system errors',
          'Modify system integration tokens'
        ];
      case 'editor':
        return [
          'Create and save campaign drafts',
          'Modify scheduled campaign execution times',
          'Read publication history logs'
        ];
      case 'viewer':
      default:
        return [
          'Read publication history logs',
          'View system dashboard overview'
        ];
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Settings</h1>
        <p className="text-sm text-slate-500">Configure channel integration settings, endpoints, and credentials profiles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2/3 Settings list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Telegram Settings */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
              <div className="p-2 rounded-lg bg-[#229ED9]/10 text-[#229ED9]">
                <Send className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">Telegram Bot API Configuration</h3>
                <p className="text-[10px] text-slate-400">Broadcasts campaigns automatically as channel posts</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium py-2">Bot API Token</span>
                <div className="md:col-span-2">
                  <input
                    type="password"
                    disabled
                    value="••••••••••••••••••••••••••••••••••••••••"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500 cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium py-2">Channel Chat ID</span>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    disabled
                    value="@your_telegram_channel_username"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500 cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp Settings */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
              <div className="p-2 rounded-lg bg-[#25D366]/10 text-[#25D366]">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">WhatsApp Meta Business API</h3>
                <p className="text-[10px] text-slate-400">Fans campaigns as recipient messages using Cloud API Node</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium py-2">Phone Number ID</span>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    disabled
                    value="your_whatsapp_phone_number_id_here"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500 cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium py-2">Access Token</span>
                <div className="md:col-span-2">
                  <input
                    type="password"
                    disabled
                    value="••••••••••••••••••••••••••••••••••••••••••••••••••••••••"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500 cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Database Setup */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">Supabase Connection Nodes</h3>
                <p className="text-[10px] text-slate-400">PostgreSQL instance hosting with Row Level Security</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <span className="text-slate-400 font-medium py-2">Host URI</span>
                <div className="md:col-span-2">
                  <input
                    type="text"
                    disabled
                    value="db.your-supabase-project-ref.supabase.co"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-500 cursor-not-allowed focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right 1/3 User permissions profile */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3 border-b border-slate-100 pb-3">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">Permissions Profile</h3>
                <p className="text-[10px] text-slate-400">Your account credentials privileges</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-slate-400 font-bold block">Assigned Role</span>
                <span className="inline-block bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded uppercase text-[10px] mt-1 tracking-wider border border-indigo-100">
                  {user?.role}
                </span>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4">
                <span className="text-slate-400 font-bold block mb-1">Allowed Capabilities</span>
                <ul className="list-disc pl-4 space-y-1.5 text-slate-600">
                  {getRolePermissions(user?.role).map((perm, idx) => (
                    <li key={idx} className="leading-normal">{perm}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
