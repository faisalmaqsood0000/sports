import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  AutoBlogSchedulerState,
  BlogDashboardPayload,
  BlogPost,
  KeywordTopicIdea,
  UploadedKeywordBatch,
} from '../types/blog';

interface AdminViewProps {
  onOpenBlogSlug: (slug: string) => void;
  onGoToPublicBlog: () => void;
}

const SAMPLE_KEYWORDS_CONTENT = `Premier League 4K IPTV UK
Watch Sky Sports UHD Firestick 2026
TNT Sports Champions League live stream UK
Silverstone British Grand Prix 4K streaming
TiviMate buffer free settings UK broadband
Watch Six Nations Rugby 4K Smart TV
England Test Cricket Sky Sports live stream
Wimbledon Centre Court 4K HDR stream
Heavyweight boxing PPV UK streaming guide
Best IPTV player for Samsung and LG Smart TV
Premier League 3pm blackout fixtures UK
FA Cup Wembley Final 4K broadcast guide
`;

function formatDateTime(iso: string | null): string {
  if (!iso) return 'Not scheduled yet';
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatBlogDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '2026';
  }
}

export const AdminView: React.FC<AdminViewProps> = ({
  onOpenBlogSlug,
  onGoToPublicBlog,
}) => {
  // Admin session Bearer token kept strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configured: boolean;
    source: 'env' | 'claimed' | 'unset';
  }>({
    loading: true,
    configured: true,
    source: 'unset',
  });

  // Login / First-time setup form state
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Dashboard state
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [keywordQueue, setKeywordQueue] = useState<KeywordTopicIdea[]>([]);
  const [uploadedBatches, setUploadedBatches] = useState<UploadedKeywordBatch[]>([]);
  const [scheduler, setScheduler] = useState<AutoBlogSchedulerState>({
    enabled: true,
    intervalMinutes: 60,
    lastRunAt: null,
    nextRunAt: null,
    totalAutoPublished: 0,
  });
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false);

  // Auto-Blogging & Keyword Upload state
  const [autoBatchCount, setAutoBatchCount] = useState<number>(1);
  const [preferQueueOnAuto, setPreferQueueOnAuto] = useState<boolean>(true);
  const [isAutoPublishing, setIsAutoPublishing] = useState<boolean>(false);
  const [publishingTopicId, setPublishingTopicId] = useState<string | null>(null);
  const [isAnalyzingKeywords, setIsAnalyzingKeywords] = useState<boolean>(false);
  const [isUpdatingScheduler, setIsUpdatingScheduler] = useState<boolean>(false);

  const [pastedKeywords, setPastedKeywords] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [maxTopicsToExtract, setMaxTopicsToExtract] = useState<number>(6);
  const [autoPublishOnUpload, setAutoPublishOnUpload] = useState<number>(1);
  const [statusNotice, setStatusNotice] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
    publishedSlug?: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const applyDashboardPayload = (data: BlogDashboardPayload) => {
    if (Array.isArray(data.posts)) setPosts(data.posts);
    if (Array.isArray(data.keywordQueue)) setKeywordQueue(data.keywordQueue);
    if (Array.isArray(data.uploadedBatches)) setUploadedBatches(data.uploadedBatches);
    if (data.scheduler) setScheduler(data.scheduler);
  };

  const authHeaders = (tokenOverride?: string | null): Record<string, string> => {
    const activeToken = tokenOverride ?? adminToken;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (activeToken) {
      headers.Authorization = `Bearer ${activeToken}`;
    }
    return headers;
  };

  const checkAdminStatus = async () => {
    setAuthStatus((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch('/api/admin/status');
      const data = await res.json();
      setAuthStatus({
        loading: false,
        configured: Boolean(data.configured),
        source: data.source || 'unset',
      });
    } catch {
      setAuthStatus({ loading: false, configured: true, source: 'unset' });
    }
  };

  useEffect(() => {
    checkAdminStatus();
  }, []);

  const fetchAdminDashboard = async (tokenOverride?: string | null) => {
    const token = tokenOverride ?? adminToken;
    if (!token) return;
    setIsLoadingDashboard(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as BlogDashboardPayload;
        applyDashboardPayload(data);
      }
    } catch {
      setStatusNotice({
        type: 'error',
        text: 'Could not reach the admin dashboard endpoint.',
      });
    } finally {
      setIsLoadingDashboard(false);
    }
  };

  const handleFirstTimeSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passwords do not match.');
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setAuthError(data?.error || 'Could not lock admin panel.');
        return;
      }
      setAdminToken(data.token);
      setAuthStatus({ loading: false, configured: true, source: 'claimed' });
      setPasscode('');
      setConfirmPasscode('');
      if (data.dashboard) {
        applyDashboardPayload(data.dashboard);
      } else {
        await fetchAdminDashboard(data.token);
      }
      setStatusNotice({
        type: 'success',
        text: 'Admin Panel locked with your password. Auto-Blogging Studio is now unlocked for this session.',
      });
    } catch {
      setAuthError('Unable to complete setup. Please try again.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError('Please enter your admin password.');
      return;
    }

    setIsSubmittingAuth(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        setAuthError(data?.error || 'Invalid admin password.');
        return;
      }
      setAdminToken(data.token);
      setPasscode('');
      if (data.dashboard) {
        applyDashboardPayload(data.dashboard);
      } else {
        await fetchAdminDashboard(data.token);
      }
    } catch {
      setAuthError('Sign-in failed. Please try again.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    const token = adminToken;
    setAdminToken(null);
    setStatusNotice(null);
    try {
      if (token) {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch {
      // ignore
    }
  };

  const pendingQueueTopics = useMemo(
    () => keywordQueue.filter((t) => t.status === 'pending'),
    [keywordQueue]
  );

  const handleUnauthorizedResponse = (status: number): boolean => {
    if (status === 401) {
      setAdminToken(null);
      setAuthError('Your admin session expired. Please unlock the Admin Panel again.');
      return true;
    }
    return false;
  };

  const handleKeywordFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setUploadedFileName(file.name);
      setPastedKeywords(text);
      setStatusNotice({
        type: 'info',
        text: `Loaded "${file.name}". Click "Read Keywords & Auto-Publish" to extract topics and publish.`,
      });
    } catch {
      setStatusNotice({
        type: 'error',
        text: 'Could not read the selected file. Please upload a UTF-8 .txt, .csv, or .json file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadSampleKeywords = () => {
    const blob = new Blob([SAMPLE_KEYWORDS_CONTENT], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'british-sports-keywords-sample.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAnalyzeKeywords = async () => {
    const trimmed = pastedKeywords.trim();
    if (!trimmed) {
      setStatusNotice({
        type: 'error',
        text: 'Please upload a keywords file (.txt, .csv, .json) or paste keywords first.',
      });
      return;
    }

    setIsAnalyzingKeywords(true);
    setStatusNotice(null);

    try {
      const res = await fetch('/api/blogs/upload-keywords', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          filename: uploadedFileName || 'pasted-keywords.txt',
          content: trimmed,
          maxTopics: maxTopicsToExtract,
          autoPublishCount: autoPublishOnUpload,
        }),
      });
      if (handleUnauthorizedResponse(res.status)) return;
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to analyze keywords');
      }
      if (data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }

      const publishedFromUpload = (data.autoPublished || []) as BlogPost[];
      setStatusNotice({
        type: 'success',
        text:
          publishedFromUpload.length > 0
            ? `Read ${data.extractedCount} keywords from "${data.batch?.filename || 'keywords'}", picked ${data.topics?.length || 0} best topics, and auto-published ${publishedFromUpload.length} article(s) immediately.`
            : `Read ${data.extractedCount} keywords from "${data.batch?.filename || 'keywords'}" and queued ${data.topics?.length || 0} British Sports blog topics for Auto-Pilot.`,
        publishedSlug: publishedFromUpload[0]?.slug,
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to analyze keywords.',
      });
    } finally {
      setIsAnalyzingKeywords(false);
    }
  };

  const handlePublishQueuedTopic = async (topic: KeywordTopicIdea) => {
    setPublishingTopicId(topic.id);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/blogs/publish-topic', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          topicId: topic.id,
          sourceType: 'keyword-file',
        }),
      });
      if (handleUnauthorizedResponse(res.status)) return;
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to publish topic');
      }
      if (data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }
      setStatusNotice({
        type: 'success',
        text: `Published "${data.post?.title}" with authentic sports photography.`,
        publishedSlug: data.post?.slug,
      });
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not publish this topic.',
      });
    } finally {
      setPublishingTopicId(null);
    }
  };

  const handleAutoPublishBatch = async (overrideCount?: number, overrideQueue?: boolean) => {
    const count = overrideCount ?? autoBatchCount;
    const useQueue = overrideQueue ?? preferQueueOnAuto;
    setIsAutoPublishing(true);
    setStatusNotice(null);
    try {
      const res = await fetch('/api/blogs/auto-publish', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ count, useKeywordQueue: useQueue }),
      });
      if (handleUnauthorizedResponse(res.status)) return;
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Auto-publish failed');
      }
      if (data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }
      const publishedPosts = (data.published || []) as BlogPost[];
      if (publishedPosts.length > 0) {
        setStatusNotice({
          type: 'success',
          text:
            publishedPosts.length === 1
              ? `Auto-published "${publishedPosts[0].title}" with real sports photography.`
              : `Auto-published ${publishedPosts.length} new British Sports articles.`,
          publishedSlug: publishedPosts[0].slug,
        });
      }
    } catch (err) {
      setStatusNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Auto-publish encountered an error.',
      });
    } finally {
      setIsAutoPublishing(false);
    }
  };

  const handleUpdateScheduler = async (enabled: boolean, intervalMinutes: number) => {
    setIsUpdatingScheduler(true);
    try {
      const res = await fetch('/api/blogs/scheduler', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ enabled, intervalMinutes }),
      });
      if (handleUnauthorizedResponse(res.status)) return;
      const data = await res.json();
      if (res.ok && data.dashboard) {
        applyDashboardPayload(data.dashboard);
        setStatusNotice({
          type: 'info',
          text: enabled
            ? `Auto-Pilot enabled: publishes a new article every ${intervalMinutes >= 60 ? `${intervalMinutes / 60} hour(s)` : `${intervalMinutes} minutes`}.`
            : 'Auto-Pilot scheduler paused.',
        });
      }
    } catch {
      setStatusNotice({
        type: 'error',
        text: 'Could not update Auto-Pilot scheduler settings.',
      });
    } finally {
      setIsUpdatingScheduler(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    try {
      const res = await fetch(`/api/blogs/${encodeURIComponent(postId)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (handleUnauthorizedResponse(res.status)) return;
      const data = await res.json();
      if (res.ok && data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteQueuedTopic = async (topicId: string) => {
    try {
      const res = await fetch(`/api/blogs/queue/${encodeURIComponent(topicId)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (handleUnauthorizedResponse(res.status)) return;
      const data = await res.json();
      if (res.ok && data.dashboard) {
        applyDashboardPayload(data.dashboard);
      }
    } catch {
      // ignore
    }
  };

  // =========================================================================
  // LOCKED SCREEN (FIRST-TIME SETUP OR ADMIN SIGN-IN)
  // =========================================================================
  if (!adminToken) {
    return (
      <div className="min-h-[78vh] bg-[#0B1120] py-12 px-4 flex items-center justify-center">
        <div className="w-full max-w-md rounded-2xl bg-slate-900/95 border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-900/40">
              <Lock className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                Protected Admin Access
              </span>
              <h1 className="text-2xl font-extrabold text-white mt-1">
                {authStatus.loading
                  ? 'Checking Admin Lock...'
                  : authStatus.configured
                  ? 'Admin Panel Locked'
                  : 'Set Up Admin Panel Lock'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
                {authStatus.loading
                  ? 'Verifying server authentication configuration...'
                  : authStatus.configured
                  ? 'Enter your admin password to unlock Auto-Blogging, Keyword File Uploads, and Article Management.'
                  : 'Create your private admin password (minimum 8 characters) to lock the Auto-Blogging & Keyword Studio. You can also set ADMIN_PASSCODE in Hostinger Environment Variables.'}
              </p>
            </div>
          </div>

          {authError && (
            <div className="rounded-xl bg-red-950/50 border border-red-500/40 px-4 py-3 text-xs sm:text-sm text-red-200">
              {authError}
            </div>
          )}

          {authStatus.loading ? (
            <div className="py-6 flex justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
            </div>
          ) : authStatus.configured ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Admin Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    required
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none text-sm text-white placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    aria-label={showPasscode ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingAuth}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-900/30"
              >
                {isSubmittingAuth ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Unlock Admin Panel</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleFirstTimeSetup} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Create Admin Password (min. 8 characters)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Choose a strong admin password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none text-sm text-white placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    aria-label={showPasscode ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Confirm Admin Password
                </label>
                <input
                  type={showPasscode ? 'text' : 'password'}
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Re-enter admin password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none text-sm text-white placeholder-slate-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmittingAuth}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-900/30"
              >
                {isSubmittingAuth ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Locking & Unlocking Panel...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Save Password & Lock Admin Panel</span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <button
              onClick={onGoToPublicBlog}
              className="text-blue-400 hover:text-blue-300 font-semibold inline-flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>View Public Blog</span>
            </button>
            <span>Server-Verified Lock</span>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // UNLOCKED ADMIN PANEL — AUTO-BLOGGING & KEYWORDS STUDIO
  // =========================================================================
  return (
    <div className="min-h-screen bg-[#0B1120] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Admin Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-slate-800/90">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Panel Unlocked · Protected Controls</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              British Sports Auto-Blogging & Keywords Admin
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Upload keyword files, auto-publish British Sports articles with authentic internet photography, manage the Auto-Pilot schedule, and curate published posts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={onGoToPublicBlog}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>Public Blog ({posts.length})</span>
            </button>
            <button
              onClick={() => fetchAdminDashboard()}
              disabled={isLoadingDashboard}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDashboard ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600 border border-red-500/40 text-xs font-bold text-red-200 hover:text-white inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock & Sign Out</span>
            </button>
          </div>
        </div>

        {/* Status Notification Banner */}
        {statusNotice && (
          <div
            className={`rounded-xl px-4 py-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm ${
              statusNotice.type === 'success'
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                : statusNotice.type === 'error'
                ? 'bg-red-950/50 border-red-500/40 text-red-200'
                : 'bg-blue-950/50 border-blue-500/40 text-blue-200'
            }`}
          >
            <span>{statusNotice.text}</span>
            <div className="flex items-center gap-2 shrink-0">
              {statusNotice.publishedSlug && (
                <button
                  onClick={() => onOpenBlogSlug(statusNotice.publishedSlug!)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <span>Read Published Post</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => setStatusNotice(null)}
                className="text-xs text-slate-300 hover:text-white underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Row 1: Instant Auto-Publisher + Auto-Pilot Scheduler */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-5">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Instant Auto-Publishing Engine
              </span>
              <h2 className="text-xl font-extrabold text-white">
                Auto-Generate & Publish British Sports Blogs
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Writes SEO-structured UK sports articles and fetches verified real-world sports photography from Wikimedia Commons automatically.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Articles to Publish Now
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((n) => (
                    <button
                      key={n}
                      onClick={() => setAutoBatchCount(n)}
                      className={`py-2.5 rounded-lg text-xs font-bold border transition-colors ${
                        autoBatchCount === n
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {n} {n === 1 ? 'Article' : 'Articles'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Topic Source Priority
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPreferQueueOnAuto(true)}
                    className={`py-2.5 px-2 rounded-lg text-xs font-bold border transition-colors ${
                      preferQueueOnAuto
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    Keyword Queue ({pendingQueueTopics.length})
                  </button>
                  <button
                    onClick={() => setPreferQueueOnAuto(false)}
                    className={`py-2.5 px-2 rounded-lg text-xs font-bold border transition-colors ${
                      !preferQueueOnAuto
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    Fresh UK Sports
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => handleAutoPublishBatch()}
              disabled={isAutoPublishing}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-emerald-900/30 transition-all"
            >
              {isAutoPublishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Writing & Fetching Real Sports Photos...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>
                    Auto-Publish {autoBatchCount}{' '}
                    {autoBatchCount === 1 ? 'Blog Post' : 'Blog Posts'} Now
                  </span>
                </>
              )}
            </button>
          </section>

          {/* Auto-Pilot Scheduler */}
          <section className="lg:col-span-5 rounded-2xl bg-slate-900/90 border border-slate-800 p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                    Hands-Free Schedule
                  </span>
                  <h2 className="text-lg font-extrabold text-white mt-0.5">
                    Auto-Pilot Blogging
                  </h2>
                </div>
                <button
                  disabled={isUpdatingScheduler}
                  onClick={() =>
                    handleUpdateScheduler(!scheduler.enabled, scheduler.intervalMinutes)
                  }
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors border ${
                    scheduler.enabled
                      ? 'bg-emerald-600 border-emerald-500 text-white'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {scheduler.enabled ? 'Auto-Pilot: ON' : 'Auto-Pilot: OFF'}
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Automatically publishes the next pending keyword topic (or a fresh British Sports guide) on your chosen schedule.
              </p>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Publish Frequency
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: '15m', value: 15 },
                    { label: '1h', value: 60 },
                    { label: '6h', value: 360 },
                    { label: 'Daily', value: 1440 },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      disabled={isUpdatingScheduler}
                      onClick={() => handleUpdateScheduler(scheduler.enabled, opt.value)}
                      className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                        scheduler.intervalMinutes === opt.value
                          ? 'bg-blue-600 border-blue-500 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/90 border border-slate-800/90 p-3.5 text-xs space-y-1.5 text-slate-400">
              <div className="flex items-center justify-between">
                <span>Auto-Published Total</span>
                <span className="font-bold text-white">{scheduler.totalAutoPublished}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Last Auto-Run</span>
                <span className="text-slate-300">{formatDateTime(scheduler.lastRunAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Next Scheduled Run</span>
                <span className="text-emerald-400 font-medium">
                  {scheduler.enabled ? formatDateTime(scheduler.nextRunAt) : 'Paused'}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Row 2: Keywords File Upload & AI Topic Planner */}
        <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                Keywords File Upload & Topic Strategist
              </span>
              <h2 className="text-xl font-extrabold text-white">
                Upload Keyword Files (.txt, .csv, .json) & Auto-Publish Best Topics
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Upload your keyword sheet or paste keywords below. The engine extracts the best British Sports topics, publishes top articles immediately, and queues the rest for Auto-Pilot.
              </p>
            </div>

            <button
              onClick={handleDownloadSampleKeywords}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 shrink-0 self-start sm:self-auto"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Sample Keywords (.txt)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.csv,.json,text/plain,text/csv,application/json"
                onChange={handleKeywordFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-40 rounded-xl border-2 border-dashed border-slate-700 hover:border-blue-500 bg-slate-950/70 hover:bg-slate-950 transition-all flex flex-col items-center justify-center gap-2.5 p-5 text-center"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-white">
                    {uploadedFileName
                      ? `Selected: ${uploadedFileName}`
                      : 'Click to Upload Keywords File'}
                  </p>
                  <p className="text-xs text-slate-400">
                    Supports .TXT, .CSV exports, or .JSON keyword lists
                  </p>
                </div>
              </button>

              <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5">
                <span className="text-xs font-semibold text-slate-300">Best Topics to Curate:</span>
                <select
                  value={maxTopicsToExtract}
                  onChange={(e) => setMaxTopicsToExtract(Number(e.target.value))}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                >
                  <option value={4}>Top 4 Topics</option>
                  <option value={6}>Top 6 Topics</option>
                  <option value={8}>Top 8 Topics</option>
                  <option value={10}>Top 10 Topics</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 px-3.5 py-2.5">
                <span className="text-xs font-semibold text-emerald-200">Auto-Publish on Upload:</span>
                <select
                  value={autoPublishOnUpload}
                  onChange={(e) => setAutoPublishOnUpload(Number(e.target.value))}
                  className="bg-slate-900 border border-emerald-500/40 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-emerald-400"
                >
                  <option value={1}>Auto-Publish Top 1 Now</option>
                  <option value={2}>Auto-Publish Top 2 Now</option>
                  <option value={3}>Auto-Publish Top 3 Now</option>
                  <option value={0}>Queue Only (Auto-Pilot)</option>
                </select>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-3">
              <textarea
                value={pastedKeywords}
                onChange={(e) => setPastedKeywords(e.target.value)}
                rows={8}
                placeholder={`Paste keywords (one per line) or upload a .txt / .csv / .json file...\n\nExample:\nPremier League 4K IPTV UK\nWatch Sky Sports UHD Firestick 2026\nSilverstone British GP live stream`}
                className="w-full flex-1 rounded-xl bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none p-3.5 text-xs sm:text-sm text-slate-200 placeholder-slate-500 font-mono leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  {pastedKeywords.trim()
                    ? `${pastedKeywords.trim().split(/\r?\n/).filter(Boolean).length} lines ready`
                    : 'Upload a file or paste keywords to begin'}
                </span>
                <button
                  onClick={handleAnalyzeKeywords}
                  disabled={isAnalyzingKeywords || !pastedKeywords.trim()}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  {isAnalyzingKeywords ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {autoPublishOnUpload > 0
                          ? 'Reading Keywords & Auto-Publishing...'
                          : 'Reading Keywords & Picking Best Topics...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>
                        {autoPublishOnUpload > 0
                          ? `Read Keywords & Auto-Publish (${autoPublishOnUpload})`
                          : 'Read Keywords & Pick Best Topics'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {uploadedBatches.length > 0 && (
            <div className="pt-4 border-t border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Recently Read Keyword Files
              </h3>
              <div className="flex flex-wrap gap-2">
                {uploadedBatches.slice(0, 6).map((batch) => (
                  <div
                    key={batch.id}
                    className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs flex items-center gap-2 text-slate-300"
                  >
                    <FileText className="w-3.5 h-3.5 text-blue-400" />
                    <span className="font-semibold text-white">{batch.filename}</span>
                    <span className="text-slate-500">·</span>
                    <span>{batch.keywordCount} kw</span>
                    <span className="text-slate-500">→</span>
                    <span className="text-emerald-400 font-semibold">
                      {batch.topicsGenerated} topics
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Row 3: Queued Topics From Uploaded Keywords */}
        <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-white">
                Best Topics Queue ({keywordQueue.length})
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Publish any topic manually with one click or let Auto-Pilot publish pending topics on schedule.
              </p>
            </div>

            {pendingQueueTopics.length > 0 && (
              <button
                onClick={() =>
                  handleAutoPublishBatch(Math.min(3, pendingQueueTopics.length), true)
                }
                disabled={isAutoPublishing}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                {isAutoPublishing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Zap className="w-3.5 h-3.5" />
                )}
                <span>Publish Top {Math.min(3, pendingQueueTopics.length)} Pending Topics</span>
              </button>
            )}
          </div>

          {keywordQueue.length === 0 ? (
            <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-8 text-center space-y-1.5">
              <p className="text-sm font-bold text-slate-200">No keyword topics queued yet</p>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Upload a `.txt`, `.csv`, or `.json` keywords file above to generate curated British Sports topics.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {keywordQueue.map((topic) => {
                const isPublishingThis = publishingTopicId === topic.id;
                const isPublished = topic.status === 'published';
                return (
                  <div
                    key={topic.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-4 ${
                      isPublished
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : 'bg-slate-950/90 border-slate-800'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-blue-600/20 text-blue-300 border border-blue-500/30">
                          {topic.category}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 truncate max-w-[140px]">
                            {topic.sourceFile}
                          </span>
                          <button
                            onClick={() => handleDeleteQueuedTopic(topic.id)}
                            title="Remove topic from queue"
                            className="text-slate-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {topic.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{topic.angle}</p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-semibold">
                          Target: {topic.targetKeyword}
                        </span>
                        {topic.secondaryKeywords.slice(0, 3).map((kw, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 text-[11px]"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                      <span className="text-[11px] text-slate-500">{topic.searchIntent}</span>
                      {isPublished && topic.publishedSlug ? (
                        <button
                          onClick={() => onOpenBlogSlug(topic.publishedSlug!)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Published — Read</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handlePublishQueuedTopic(topic)}
                          disabled={isPublishingThis || isAutoPublishing}
                          className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          {isPublishingThis ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Publishing...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Publish Article</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Row 4: Manage Published Blog Articles */}
        <section className="rounded-2xl bg-slate-900/90 border border-slate-800 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-white">
                Published Blog Articles ({posts.length})
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Review live articles on `/blog` or delete auto-generated posts.
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-950/60 overflow-hidden">
            {posts.map((post) => (
              <div
                key={post.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/60 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-600/20 text-blue-300 border border-blue-500/30">
                      {post.category}
                    </span>
                    {post.isAutoGenerated && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {post.sourceType === 'keyword-file' ? 'Keyword Studio' : 'Auto-Published'}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatBlogDate(post.publishedAt)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white truncate">{post.title}</p>
                  <p className="text-xs text-slate-400 truncate">Target: {post.targetKeyword}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onOpenBlogSlug(post.slug)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>View</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                  {post.isAutoGenerated && (
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-600/15 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
