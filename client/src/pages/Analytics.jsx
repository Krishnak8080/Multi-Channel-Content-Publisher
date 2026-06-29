import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Send, 
  CheckCircle2, 
  AlertTriangle,
  Smartphone,
  Globe,
  MessageSquare
} from 'lucide-react';

const Analytics = () => {
  // Mock data for analytics dashboard representation
  const performanceMetrics = [
    { name: 'Total Dispatched', value: '142', change: '+12% from last week', trend: 'up' },
    { name: 'Average Delivery Rate', value: '98.4%', change: '+0.5% optimization', trend: 'up' },
    { name: 'Total Web Views', value: '3.4k', change: '+24% subscriber gain', trend: 'up' },
    { name: 'Fanning Error Rate', value: '1.6%', change: '-0.8% error decrease', trend: 'down' }
  ];

  const channelStats = [
    { name: 'Web Feed', icon: Globe, color: '#6366f1', volume: '142 posts', success: '100%', activeRatio: 78 },
    { name: 'Telegram Bot', icon: Send, color: '#229ED9', volume: '112 posts', success: '96.2%', activeRatio: 64 },
    { name: 'WhatsApp Meta', icon: MessageSquare, color: '#25D366', volume: '88 posts', success: '97.5%', activeRatio: 52 }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Channel Analytics</h1>
        <p className="text-sm text-slate-500">Track delivery rates, channel metrics, and dispatch logs across fanned pipelines.</p>
      </div>

      {/* KPI Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {performanceMetrics.map((kpi) => (
          <div key={kpi.name} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{kpi.name}</span>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-black text-slate-800">{kpi.value}</span>
            </div>
            <p className={`text-[10px] font-bold ${
              kpi.trend === 'up' ? 'text-emerald-600' : 'text-slate-500'
            }`}>
              {kpi.change}
            </p>
          </div>
        ))}
      </div>

      {/* Columns: Channel Performance & Fanning Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Channel breakdown */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Integration Health & Volumes</h2>
          <div className="space-y-4 pt-2">
            {channelStats.map((ch) => {
              const Icon = ch.icon;
              return (
                <div key={ch.name} className="flex flex-col space-y-2 border border-slate-100 rounded-xl p-4 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg text-white" style={{ backgroundColor: ch.color }}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">{ch.name}</span>
                        <span className="text-[10px] text-slate-400">{ch.volume} fanned</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-slate-800 block">{ch.success}</span>
                      <span className="text-[9px] text-emerald-600 font-bold block uppercase tracking-wider">Success Rate</span>
                    </div>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-1 overflow-hidden">
                    <div 
                      className="h-1.5 rounded-full transition-all duration-300"
                      style={{ backgroundColor: ch.color, width: `${ch.activeRatio}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mock Queue health status */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fanning Queue Health</h2>
          
          <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
            <div className="relative flex items-center justify-center">
              {/* Outer spin circle */}
              <div className="h-24 w-24 rounded-full border-4 border-slate-100 border-t-indigo-600 animate-spin"></div>
              {/* Inner score */}
              <div className="absolute font-black text-xl text-slate-800">98%</div>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-800 block">Queue Status: Optimal</span>
              <span className="text-[10px] text-slate-400">0 pending jobs, 0 active lock issues</span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Total Cron Runs</span>
              <span className="font-semibold text-slate-700">8,421 times</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Average Polling Latency</span>
              <span className="font-semibold text-slate-700">32ms</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">WhatsApp Meta Node</span>
              <span className="font-semibold text-emerald-600">Online</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Telegram Bot Node</span>
              <span className="font-semibold text-emerald-600">Online</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;
