import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  Send, 
  Calendar, 
  CheckCircle, 
  XCircle, 
  PenSquare, 
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    scheduled: 0,
    published: 0,
    failed: 0
  });
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/posts?page=1&limit=5');
        const posts = res.data.posts;
        setRecentPosts(posts);

        // Compute client side stats based on posts for this POC
        // In full prod we would hit a aggregate endpoint
        const totalRes = await api.get('/posts?page=1&limit=100');
        const allPosts = totalRes.data.posts;
        
        const counts = allPosts.reduce((acc, post) => {
          acc[post.status] = (acc[post.status] || 0) + 1;
          return acc;
        }, { draft: 0, scheduled: 0, published: 0, failed: 0 });

        setStats({
          total: allPosts.length,
          scheduled: counts.scheduled || 0,
          published: counts.published || 0,
          failed: counts.failed || 0
        });
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const metricCards = [
    { name: 'Total Posts', value: stats.total, icon: PenSquare, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
    { name: 'Scheduled Queue', value: stats.scheduled, icon: Calendar, color: 'text-amber-600 bg-amber-50 border-amber-100' },
    { name: 'Dispatched (Success)', value: stats.published, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
    { name: 'Publication Failures', value: stats.failed, icon: XCircle, color: 'text-rose-600 bg-rose-50 border-rose-100' }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        {/* Abstract shapes */}
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-indigo-600/10 blur-2xl"></div>
        <div className="absolute bottom-0 left-10 h-32 w-32 rounded-full bg-purple-600/10 blur-2xl"></div>
        
        <div className="relative space-y-4 max-w-2xl">
          <div className="inline-flex items-center space-x-2 rounded-full bg-indigo-500/15 px-3 py-1 text-xs text-indigo-300 border border-indigo-500/20">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Workspace Active</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Hello, {user?.email.split('@')[0]}!
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Welcome to your Multi-Channel Publisher dashboard. Write campaigns once and publish them instantly across your website, Telegram channels, and WhatsApp clients.
          </p>
          
          {(user?.role === 'super_admin' || user?.role === 'editor') && (
            <div className="pt-2">
              <button
                onClick={() => navigate('/compose')}
                className="inline-flex items-center space-x-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-slate-900 hover:bg-slate-50 transition shadow-sm cursor-pointer"
              >
                <span>Write New Campaign</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.name} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">{card.name}</span>
                <span className="text-2xl font-black text-slate-800">{loading ? '...' : card.value}</span>
              </div>
              <div className={`p-3 rounded-lg ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid: Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Tools */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quick Commands</h2>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/compose')}
              className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 hover:bg-slate-100/50 hover:border-slate-200 transition text-left cursor-pointer group"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-indigo-600 text-white">
                  <PenSquare className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Compose New Post</span>
                  <span className="text-[10px] text-slate-400">Rich text and file fanning</span>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => navigate('/scheduled')}
              className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 hover:bg-slate-100/50 hover:border-slate-200 transition text-left cursor-pointer group"
            >
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-lg bg-amber-600 text-white">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Manage Queue</span>
                  <span className="text-[10px] text-slate-400">Scheduled runs and status logs</span>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recent Campaign Activities</h2>
            <button
              onClick={() => navigate('/scheduled')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-500 cursor-pointer flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {loading ? (
            <div className="py-12 flex justify-center items-center">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            </div>
          ) : recentPosts.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No recent publications have been attempted.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentPosts.map((post) => (
                <div key={post.id} className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="space-y-1 pr-4 min-w-0">
                    <span className="text-xs font-bold text-slate-700 block truncate max-w-md">{post.title || 'Untitled'}</span>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>by {post.author_email}</span>
                      <span>•</span>
                      <span className="capitalize">{post.channels.join(', ')}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 shrink-0">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide border ${
                      post.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        : post.status === 'failed'
                        ? 'bg-rose-50 text-rose-700 border-rose-100'
                        : 'bg-amber-50 text-amber-700 border-amber-100'
                    }`}>
                      {post.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
