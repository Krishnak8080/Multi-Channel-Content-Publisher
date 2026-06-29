import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, 
  Send, 
  RefreshCw, 
  AlertOctagon, 
  FileText, 
  Eye, 
  Info,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X
} from 'lucide-react';

const ScheduledPosts = () => {
  const { user } = useAuth();
  
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null); // stores postId currently executing
  
  // Log Viewer modal state
  const [selectedPost, setSelectedPost] = useState(null);
  const [publishLogs, setPublishLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const fetchPosts = async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get(`/posts?page=${page}&limit=10`);
      setPosts(res.data.posts);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handlePublishNow = async (postId) => {
    if (!window.confirm('Are you sure you want to publish this post immediately?')) return;
    setActionLoading(postId);
    try {
      const res = await api.post(`/posts/publish/${postId}`);
      alert(res.data.message || 'Post published successfully!');
      fetchPosts(pagination.page);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Failed to publish post.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewLogs = async (post) => {
    setSelectedPost(post);
    setLogsLoading(true);
    setPublishLogs([]);
    try {
      const res = await api.get(`/logs/${post.id}`);
      setPublishLogs(res.data);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    } finally {
      setLogsLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'published':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case 'failed':
        return 'bg-rose-100 text-rose-800 border border-rose-200';
      case 'scheduled':
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'draft':
      default:
        return 'bg-slate-100 text-slate-800 border border-slate-200';
    }
  };

  const getChannelBadgeStyle = (channel) => {
    switch (channel) {
      case 'telegram':
        return 'bg-[#229ED9]/10 text-[#229ED9] border border-[#229ED9]/20';
      case 'whatsapp':
        return 'bg-[#25D366]/10 text-[#25D366] border border-[#25D366]/20';
      case 'web':
      default:
        return 'bg-[#6366f1]/10 text-[#6366f1] border border-[#6366f1]/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Scheduled & Published Posts</h1>
          <p className="text-sm text-slate-500">Track and manage queue pipelines and direct channel status logs.</p>
        </div>
        <button
          onClick={() => fetchPosts(pagination.page)}
          className="inline-flex items-center space-x-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-sm"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
            <span className="text-sm font-semibold text-slate-500">Fetching records...</span>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 space-y-3">
            <FileText className="h-12 w-12 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No posts found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">Create and schedule a new publication to see logs in this directory.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Title & Details</th>
                  <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Target Channels</th>
                  <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Status</th>
                  <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Timeline</th>
                  <th className="px-6 py-4 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Title */}
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800 truncate max-w-xs">{post.title || 'Untitled Post'}</div>
                      <div className="text-xs text-slate-400 mt-1 flex items-center space-x-1">
                        <span>by {post.author_email || 'System'}</span>
                        {post.media_url && (
                          <>
                            <span>•</span>
                            <span className="text-indigo-500">Has Media</span>
                          </>
                        )}
                      </div>
                    </td>

                    {/* Channels */}
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {post.channels.map((ch) => (
                          <span
                            key={ch}
                            className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${getChannelBadgeStyle(ch)}`}
                          >
                            {ch}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getStatusBadge(post.status)}`}>
                        {post.status}
                      </span>
                    </td>

                    {/* Date/Time */}
                    <td className="px-6 py-4 text-xs text-slate-600">
                      {post.status === 'published' ? (
                        <div>
                          <span className="font-semibold text-slate-500">Published:</span>
                          <p className="mt-0.5">{new Date(post.published_at).toLocaleString()}</p>
                        </div>
                      ) : post.status === 'scheduled' ? (
                        <div>
                          <span className="font-semibold text-amber-600 flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> Scheduled:
                          </span>
                          <p className="mt-0.5">{new Date(post.scheduled_at).toLocaleString()}</p>
                        </div>
                      ) : (
                        <div>
                          <span className="font-semibold text-slate-400">Created:</span>
                          <p className="mt-0.5">{new Date(post.created_at).toLocaleString()}</p>
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleViewLogs(post)}
                        className="inline-flex items-center space-x-1 text-xs font-semibold text-slate-600 hover:text-indigo-600 border border-slate-200 hover:border-indigo-100 bg-white hover:bg-indigo-50/20 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <Info className="h-3.5 w-3.5" />
                        <span>Logs</span>
                      </button>

                      {user?.role === 'super_admin' && (post.status === 'draft' || post.status === 'scheduled' || post.status === 'failed') && (
                        <button
                          onClick={() => handlePublishNow(post.id)}
                          disabled={actionLoading === post.id}
                          className="inline-flex items-center space-x-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer shadow-sm"
                        >
                          {actionLoading === post.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Send className="h-3.5 w-3.5" />
                          )}
                          <span>Publish</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination bar */}
        {!loading && posts.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
            <span className="text-xs text-slate-500">
              Showing page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong> ({pagination.total} total posts)
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => fetchPosts(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => fetchPosts(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Logs Drawer Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/40 backdrop-blur-sm">
          <div className="h-full w-full max-w-lg bg-white p-6 shadow-2xl overflow-y-auto animate-slideLeft border-l border-slate-100 flex flex-col justify-between">
            <div>
              {/* Drawer Title Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-md font-bold text-slate-900 truncate max-w-xs">{selectedPost.title || 'Untitled Post'}</h3>
                  <p className="text-xs text-slate-400 mt-1">Fanned distribution logs</p>
                </div>
                <button
                  onClick={() => setSelectedPost(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Logs Content */}
              <div className="py-6 space-y-6">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Raw Body</span>
                  <div 
                    className="text-xs text-slate-600 bg-slate-50 rounded-lg p-4 border border-slate-100 max-h-48 overflow-y-auto"
                    dangerouslySetInnerHTML={{ __html: selectedPost.content }}
                  />
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Fanning Log Details</span>
                  
                  {logsLoading ? (
                    <div className="flex justify-center items-center py-6">
                      <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                    </div>
                  ) : publishLogs.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-slate-100 rounded-lg text-slate-400 text-xs">
                      No publication runs have been attempted yet for this post.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {publishLogs.map((log) => (
                        <div
                          key={log.id}
                          className={`rounded-lg border p-4 flex items-start space-x-3 text-xs ${
                            log.status === 'success' ? 'bg-emerald-50/50 border-emerald-100' : 'bg-rose-50/50 border-rose-100'
                          }`}
                        >
                          <div className="mt-0.5">
                            <span className={`inline-flex px-1.5 py-0.5 rounded font-bold text-[9px] uppercase ${
                              log.status === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {log.status}
                            </span>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-slate-800 capitalize">{log.channel} Channel</div>
                            {log.status === 'success' ? (
                              <p className="text-[10px] text-emerald-600 mt-1">Successfully dispatched and recorded.</p>
                            ) : (
                              <div className="mt-1 font-mono text-[10px] text-red-600 bg-white p-2 rounded border border-red-100 break-words whitespace-pre-wrap">
                                {log.error_message}
                              </div>
                            )}
                            <p className="text-[9px] text-slate-400 mt-2">Attempted: {new Date(log.attempted_at).toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="border-t border-slate-100 pt-4 flex space-x-2">
              <button
                onClick={() => setSelectedPost(null)}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition duration-150 cursor-pointer text-center"
              >
                Close Panel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduledPosts;
