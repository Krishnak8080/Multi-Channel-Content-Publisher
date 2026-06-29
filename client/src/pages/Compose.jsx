import React, { useState } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  Send, 
  Calendar, 
  Image as ImageIcon, 
  FileText, 
  Check, 
  HelpCircle, 
  Loader2, 
  AlertCircle,
  Sparkles
} from 'lucide-react';

const Compose = () => {
  const { user } = useAuth();
  
  // Form States
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [selectedChannels, setSelectedChannels] = useState(['web']); // Default web
  const [isScheduleMode, setIsScheduleMode] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  
  // Upload and UI States
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text: string, details?: object }

  const channelsList = [
    { id: 'web', name: 'Web Feed', color: '#6366f1', description: 'Publish to public website feed' },
    { id: 'telegram', name: 'Telegram Channel', color: '#229ED9', description: 'Broadcast message to channel' },
    { id: 'whatsapp', name: 'WhatsApp Business', color: '#25D366', description: 'Send templates or messages' }
  ];

  const handleChannelToggle = (id) => {
    setSelectedChannels((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  // Mock Supabase storage file upload
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(10);
    
    // Simulate upload progress interval
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 20;
      });
    }, 150);

    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);
      setIsUploading(false);
      
      // Inject dummy placeholder based on file type
      const isVideo = file.type.startsWith('video');
      const placeholder = isVideo
        ? 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4'
        : `https://picsum.photos/800/450?random=${Math.floor(Math.random() * 100)}`;
        
      setMediaUrl(placeholder);
    }, 1200);
  };

  const handlePublish = async (e, forceDraft = false) => {
    e?.preventDefault();
    
    if (!content || content.trim() === '<p><br></p>') {
      setMessage({ type: 'error', text: 'Post content cannot be empty.' });
      return;
    }
    
    if (selectedChannels.length === 0) {
      setMessage({ type: 'error', text: 'Please select at least one publishing channel.' });
      return;
    }

    if (isScheduleMode && !scheduledAt && !forceDraft) {
      setMessage({ type: 'error', text: 'Please specify a scheduling date and time.' });
      return;
    }

    setMessage(null);
    setSubmitting(true);

    try {
      // 1. Create Post Draft first
      const postData = {
        title,
        content,
        media_url: mediaUrl || null,
        channels: selectedChannels
      };

      const createRes = await api.post('/posts', postData);
      const post = createRes.data;

      // 2. Determine Action Flow: Draft, Schedule, or Publish Now
      if (forceDraft) {
        setMessage({
          type: 'success',
          text: `Draft post "${title || 'Untitled'}" saved successfully!`
        });
        resetForm();
      } else if (isScheduleMode) {
        // Schedule post
        await api.patch(`/posts/${post.id}/schedule`, { scheduled_at: scheduledAt });
        setMessage({
          type: 'success',
          text: `Post successfully scheduled for ${new Date(scheduledAt).toLocaleString()}`
        });
        resetForm();
      } else {
        // Publish Now immediately
        const publishRes = await api.post(`/posts/publish/${post.id}`);
        setMessage({
          type: 'success',
          text: 'Immediate publication completed! Details below:',
          details: publishRes.data.results
        });
        resetForm();
      }
    } catch (err) {
      console.error(err);
      setMessage({
        type: 'error',
        text: err.response?.data?.error || 'An error occurred while processing the post.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setMediaUrl('');
    setSelectedChannels(['web']);
    setIsScheduleMode(false);
    setScheduledAt('');
  };

  const getChannelColorClass = (channelId) => {
    switch(channelId) {
      case 'telegram': return 'text-[#229ED9] border-[#229ED9] bg-[#229ED9]/5';
      case 'whatsapp': return 'text-[#25D366] border-[#25D366] bg-[#25D366]/5';
      case 'web':
      default:
        return 'text-[#6366f1] border-[#6366f1] bg-[#6366f1]/5';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-1">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-indigo-600 animate-pulse" /> Compose New Post
        </h1>
        <p className="text-sm text-slate-500">Draft once and distribute across web, Telegram and WhatsApp business feeds.</p>
      </div>

      {/* Messages */}
      {message && (
        <div className={`rounded-xl border p-4 shadow-sm ${
          message.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-start space-x-3">
            {message.type === 'success' ? (
              <Check className="h-5 w-5 mt-0.5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-red-600" />
            )}
            <div className="flex-1">
              <p className="font-semibold text-sm">{message.text}</p>
              
              {/* Detailed publishing result table */}
              {message.details && (
                <div className="mt-3 border border-slate-200 rounded-lg overflow-hidden bg-white text-slate-700 max-w-lg">
                  <table className="min-w-full divide-y divide-slate-100 text-xs">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Channel</th>
                        <th className="px-3 py-2 text-left font-semibold">Status</th>
                        <th className="px-3 py-2 text-left font-semibold">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {Object.entries(message.details).map(([channel, res]) => (
                        <tr key={channel}>
                          <td className="px-3 py-2 font-medium capitalize">{channel}</td>
                          <td className="px-3 py-2">
                            <span className={`inline-flex px-1.5 py-0.5 rounded font-bold text-[9px] uppercase ${
                              res.success ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {res.success ? 'Success' : 'Failed'}
                            </span>
                          </td>
                          <td className="px-3 py-2 truncate max-w-[200px]">
                            {res.success ? (res.simulated ? 'Simulated Send' : `ID: ${res.messageId}`) : res.error}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Editor & Settings Split Panel */}
      <form onSubmit={(e) => handlePublish(e, false)} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2/3 Content Editor */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
            {/* Title field */}
            <div>
              <label htmlFor="post-title" className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Post Title
              </label>
              <input
                id="post-title"
                type="text"
                placeholder="Enter a descriptive title for your records..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Rich text editor field */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Body Content
              </label>
              <div className="quill-wrapper">
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  modules={{
                    toolbar: [
                      [{ 'header': [1, 2, false] }],
                      ['bold', 'italic', 'underline', 'strike'],
                      [{'list': 'ordered'}, {'list': 'bullet'}],
                      ['clean']
                    ],
                  }}
                  placeholder="Write your content here..."
                />
              </div>
            </div>
          </div>

          {/* Media uploader panel */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
              Attachments (Image / Video)
            </label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Drag/Drop area */}
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 flex flex-col items-center justify-center hover:border-indigo-400 transition-colors bg-slate-50 relative cursor-pointer group">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={isUploading}
                />
                
                {isUploading ? (
                  <div className="flex flex-col items-center space-y-2">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                    <span className="text-xs font-semibold text-slate-600">Uploading to Supabase: {uploadProgress}%</span>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <ImageIcon className="h-8 w-8 mx-auto text-slate-400 group-hover:text-indigo-500 transition-colors" />
                    <p className="text-xs font-medium text-slate-600">Click to upload file</p>
                    <p className="text-[10px] text-slate-400">Supports PNG, JPG, MP4</p>
                  </div>
                )}
              </div>

              {/* URL paste input */}
              <div className="flex flex-col justify-center space-y-2">
                <span className="text-xs font-medium text-slate-500 text-center">or paste a media link directly</span>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
                {mediaUrl && (
                  <div className="relative mt-2 border border-slate-100 rounded-lg overflow-hidden bg-slate-50 p-1 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 truncate max-w-[200px]">{mediaUrl}</span>
                    <button
                      type="button"
                      onClick={() => setMediaUrl('')}
                      className="text-[10px] font-bold text-red-500 hover:text-red-700 px-1.5 py-0.5 rounded hover:bg-red-50"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            </div>
            
            {mediaUrl && (
              <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 max-h-48 flex justify-center items-center">
                {mediaUrl.match(/\.(mp4|mov|avi|wmv)$/i) || mediaUrl.includes('video') ? (
                  <video src={mediaUrl} controls className="max-h-44 object-contain w-full" />
                ) : (
                  <img src={mediaUrl} alt="Preview" className="max-h-44 object-contain w-full" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right 1/3 Options Panel */}
        <div className="space-y-6">
          {/* Channel Selector */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Publishing Channels
            </h3>
            <div className="space-y-3">
              {channelsList.map((ch) => {
                const isSelected = selectedChannels.includes(ch.id);
                return (
                  <div
                    key={ch.id}
                    onClick={() => handleChannelToggle(ch.id)}
                    className={`flex items-start space-x-3 rounded-lg border p-4 cursor-pointer select-none transition-all duration-150 ${
                      isSelected 
                        ? getChannelColorClass(ch.id) + ' shadow-sm'
                        : 'border-slate-100 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="mt-1">
                      <div className={`flex h-4 w-4 items-center justify-center rounded border ${
                        isSelected 
                          ? 'bg-current border-transparent text-white' 
                          : 'border-slate-300 bg-white'
                      }`}>
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" style={{ color: ch.color }} />}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-semibold block" style={{ color: isSelected ? ch.color : '#1e293b' }}>
                        {ch.name}
                      </span>
                      <span className="text-xs text-slate-400 block mt-0.5">{ch.description}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Schedule Engine */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Publishing Timeline
            </h3>
            
            <div className="flex items-center justify-between pb-2">
              <span className="text-sm font-medium text-slate-700">Schedule this post</span>
              <button
                type="button"
                onClick={() => setIsScheduleMode(!isScheduleMode)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isScheduleMode ? 'bg-indigo-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isScheduleMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {isScheduleMode && (
              <div className="space-y-2 pt-2 border-t border-slate-100 animate-fadeIn">
                <label htmlFor="scheduled-time" className="block text-xs font-semibold text-slate-500">
                  Select Date & Time (Local)
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  <input
                    id="scheduled-time"
                    type="datetime-local"
                    min={new Date().toISOString().slice(0, 16)}
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Publishing actions */}
          <div className="space-y-3">
            {/* Main Action Button */}
            <button
              type="submit"
              disabled={submitting || (isScheduleMode && !scheduledAt)}
              className="w-full flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors shadow-md shadow-indigo-600/10 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : isScheduleMode ? (
                <>
                  <Calendar className="h-4 w-4" />
                  <span>Schedule Post</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span>Publish Now</span>
                </>
              )}
            </button>

            {/* Save as Draft action */}
            <button
              type="button"
              disabled={submitting}
              onClick={(e) => handlePublish(e, true)}
              className="w-full flex items-center justify-center space-x-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              <span>Save as Draft</span>
            </button>

            {/* RBAC Helper Information */}
            {!isScheduleMode && user?.role !== 'super_admin' && (
              <div className="flex items-center space-x-2 rounded-lg bg-amber-50 border border-amber-100 p-3 text-xs text-amber-800">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  <strong>Notice:</strong> Your account role is <strong>{user?.role}</strong>. Only <strong>Super Admins</strong> can publish immediately. You can only save drafts or schedule posts.
                </span>
              </div>
            )}
          </div>

        </div>

      </form>
    </div>
  );
};

export default Compose;
