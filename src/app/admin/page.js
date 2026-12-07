'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  isSupabaseConfigured,
  getPortfolioData,
  savePersonInfo,
  saveProject,
  deleteProject,
  saveExperience,
  deleteExperience,
  saveActivity,
  deleteActivity,
  saveTechSkill,
  deleteTechSkill,
  saveStat,
  deleteStat,
  saveResearch,
  deleteResearch,
  saveEducation,
  deleteEducation,
  getContactMessages,
  deleteContactMessage,
  uploadImageToSupabase,
  signInAdmin,
  signOutAdmin,
  getAdminSession,
  onAdminAuthStateChange
} from '@/lib/supabase';
import { sanitizeEmail, sanitizeHref } from '@/lib/sanitize';
import {
  Lock,
  ShieldCheck,
  Plus,
  Trash2,
  Edit3,
  Check,
  RefreshCw,
  ArrowLeft,
  Database,
  Search,
  Eye,
  LogOut,
  X,
  Upload,
  Images,
  AlertCircle
} from 'lucide-react';

const ALLOWED_ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || '').trim().toLowerCase();

const isAuthorizedAdminUser = (user) => {
  if (!user) return false;
  if (!ALLOWED_ADMIN_EMAIL) return true;
  return String(user.email || '').toLowerCase() === ALLOWED_ADMIN_EMAIL;
};

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLocalPreviewAuth, setIsLocalPreviewAuth] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('projects');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusToast, setStatusToast] = useState({ message: '', isError: false });
  const statusTimerRef = useRef(null);

  // Portfolio Data State
  const [personInfo, setPersonInfo] = useState({});
  const [projects, setProjects] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [researchPapers, setResearchPapers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [techSkills, setTechSkills] = useState([]);
  const [stats, setStats] = useState([]);
  const [education, setEducation] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isLiveSupabase, setIsLiveSupabase] = useState(false);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');

  // Modals / Form States
  const [editingProject, setEditingProject] = useState(null);
  const [editingExperience, setEditingExperience] = useState(null);
  const [editingActivity, setEditingActivity] = useState(null);
  const [editingSkill, setEditingSkill] = useState(null);
  const [editingStat, setEditingStat] = useState(null);
  const [editingResearch, setEditingResearch] = useState(null);
  const [editingEducation, setEditingEducation] = useState(null);

  const PROJECT_CATEGORIES = [
    'Full-Stack Web App',
    'AI & Embedded IoT',
    'Interactive Canvas & Game',
    'Backend Microservice',
    'Mobile Application',
    'Cloud & Infrastructure'
  ];

  const PROJECT_STATUSES = [
    'LIVE DEMO',
    'ONGOING BUILD',
    'COMPLETED',
    'RESEARCH PROTOTYPE',
    'MAINTENANCE'
  ];

  const EXPERIENCE_CATEGORIES = [
    'Internship',
    'Full-Time',
    'Part-Time',
    'Research',
    'Volunteering'
  ];

  const CAMPUS_CATEGORIES = [
    'University Events',
    'National Events',
    'International Events',
    'Volunteering & Community',
    'Workshops & Mentorship',
    'Clubs & Organizations'
  ];

  const SKILL_CATEGORIES = ['frontend', 'backend', 'ai', 'tools'];
  const SKILL_LEVELS = ['Advanced', 'Intermediate', 'Expert'];

  const inputStyle = {
    background: 'var(--color-surface-2)',
    border: '1px solid var(--color-border)',
    color: 'var(--color-text)',
  };

  useEffect(() => {
    let mounted = true;

    getAdminSession()
      .then(({ session, user }) => {
        if (!mounted) return;
        if (session && user && isAuthorizedAdminUser(user)) {
          setCurrentUser(user);
          setIsAuthenticated(true);
        } else if (session && user) {
          signOutAdmin();
          setAuthError('This account is not authorized for admin access.');
        }
      })
      .catch(() => {});

    const unsubscribePromise = onAdminAuthStateChange((event, session) => {
      if (!mounted) return;
      if (session?.user && isAuthorizedAdminUser(session.user)) {
        setCurrentUser(session.user);
        setIsAuthenticated(true);
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setIsAuthenticated(false);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(statusTimerRef.current);
      if (unsubscribePromise?.then) {
        unsubscribePromise.then((sub) => sub?.unsubscribe?.()).catch(() => {});
      }
    };
  }, []);

  const showStatus = useCallback((message, isError = false) => {
    clearTimeout(statusTimerRef.current);
    setStatusToast({ message, isError });
    statusTimerRef.current = setTimeout(() => {
      setStatusToast({ message: '', isError: false });
    }, 4500);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getPortfolioData();
      setPersonInfo(data.personInfo || {});
      setProjects(data.projects || []);
      setExperiences(data.experiences || []);
      setResearchPapers(data.researchPapers || []);
      setActivities(data.activities || []);
      setTechSkills(data.techSkills || []);
      setStats(data.stats || []);
      setEducation(data.education || []);
      setIsLiveSupabase(data.isLiveSupabase);

      const msgs = await getContactMessages();
      setMessages(msgs.data || []);
    } catch (err) {
      showStatus(err?.message || 'Failed to load portfolio data.', true);
    } finally {
      setLoading(false);
    }
  }, [showStatus]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, loadData]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    try {
      const { data, error } = await signInAdmin(email.trim(), password);
      if (error) {
        setAuthError(error.message || 'Invalid admin credentials.');
      } else if (data?.user) {
        if (!isAuthorizedAdminUser(data.user)) {
          await signOutAdmin();
          setAuthError('This account is not authorized for admin access.');
        } else {
          setCurrentUser(data.user);
          setIsAuthenticated(true);
        }
      }
    } catch (err) {
      setAuthError(err.message || 'Authentication error occurred.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEnterLocalPreview = () => {
    if (isSupabaseConfigured) return;
    setIsLocalPreviewAuth(true);
    setIsAuthenticated(true);
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setCurrentUser(null);
    setIsLocalPreviewAuth(false);
    setIsAuthenticated(false);
  };

  const handleSingleFileUpload = async (e, onUrlUploaded) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    showStatus('Uploading file...');

    const res = await uploadImageToSupabase(file);
    setUploading(false);

    if (res.url) {
      onUrlUploaded(res.url);
      showStatus(res.isLocal ? 'File loaded locally (browser storage).' : 'File uploaded to Supabase!');
    } else {
      showStatus(res.error || 'File upload failed.', true);
    }
  };

  const handleMultipleFilesUpload = async (e, onUrlsUploaded) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    showStatus(`Uploading ${files.length} image files...`);

    const uploadedUrls = [];
    const errors = [];
    for (const file of files) {
      const res = await uploadImageToSupabase(file);
      if (res.url) uploadedUrls.push(res.url);
      else if (res.error) errors.push(res.error);
    }

    setUploading(false);
    if (uploadedUrls.length > 0) {
      onUrlsUploaded(uploadedUrls);
      showStatus(`Uploaded ${uploadedUrls.length} image(s)${errors.length ? ` (${errors.length} failed)` : ''}.`, errors.length > 0);
    } else {
      showStatus(errors[0] || 'Failed to upload images.', true);
    }
  };

  const handleSavePersonInfo = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await savePersonInfo(personInfo);
    setSaving(false);
    if (res.error || !res.success) showStatus(`Error: ${res.error || 'Save failed'}`, true);
    else { showStatus('Profile & Social Links updated!'); loadData(); }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!editingProject) return;
    setSaving(true);
    const formatted = {
      ...editingProject,
      tech: typeof editingProject.tech === 'string' ? editingProject.tech.split(',').map((s) => s.trim()).filter(Boolean) : editingProject.tech,
      gallery: typeof editingProject.gallery === 'string' ? editingProject.gallery.split('\n').map((s) => s.trim()).filter(Boolean) : editingProject.gallery,
      githubUrl: editingProject.githubUrl || editingProject.github_url || '',
      liveUrl: editingProject.liveUrl || editingProject.live_url || ''
    };
    const res = await saveProject(formatted);
    setSaving(false);
    if (res.error || !res.success) showStatus(`Error: ${res.error || 'Save failed'}`, true);
    else { showStatus('Project saved!'); setEditingProject(null); loadData(); }
  };

  const handleDeleteProject = async (id) => {
    if (!confirm('Delete this project?')) return;
    setSaving(true);
    const res = await deleteProject(id);
    setSaving(false);
    if (res?.error) showStatus(`Error: ${res.error}`, true);
    else { showStatus('Project deleted.'); loadData(); }
  };

  const handleSaveExperience = async (e) => {
    e.preventDefault();
    if (!editingExperience) return;
    setSaving(true);
    const formatted = {
      ...editingExperience,
      bullets: typeof editingExperience.bullets === 'string'
        ? editingExperience.bullets.split('\n').filter((b) => b.trim() !== '')
        : editingExperience.bullets
    };
    const res = await saveExperience(formatted);
    setSaving(false);
    if (res.error || !res.success) showStatus(`Error: ${res.error || 'Save failed'}`, true);
    else { showStatus('Experience saved!'); setEditingExperience(null); loadData(); }
  };

  const handleDeleteExperience = async (id) => {
    if (!confirm('Delete this role?')) return;
    setSaving(true);
    const res = await deleteExperience(id);
    setSaving(false);
    if (res?.error) showStatus(`Error: ${res.error}`, true);
    else { showStatus('Experience deleted.'); loadData(); }
  };

  const handleSaveActivity = async (e) => {
    e.preventDefault();
    if (!editingActivity) return;
    setSaving(true);
    const galleryArr = typeof editingActivity.gallery === 'string'
      ? editingActivity.gallery.split('\n').map((s) => s.trim()).filter(Boolean)
      : (editingActivity.gallery || []);

    const formatted = {
      ...editingActivity,
      gallery: galleryArr,
      images: galleryArr.length > 0 ? galleryArr : (editingActivity.images || []),
      img: editingActivity.img || (galleryArr.length > 0 ? galleryArr[0] : '/cpc1.jpg')
    };
    const res = await saveActivity(formatted);
    setSaving(false);
    if (res.error || !res.success) showStatus(`Error: ${res.error || 'Save failed'}`, true);
    else { showStatus('Campus & Leadership activity saved!'); setEditingActivity(null); loadData(); }
  };

  const handleDeleteActivity = async (id) => {
    if (!confirm('Delete this activity?')) return;
    setSaving(true);
    const res = await deleteActivity(id);
    setSaving(false);
    if (res?.error) showStatus(`Error: ${res.error}`, true);
    else { showStatus('Activity deleted.'); loadData(); }
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    if (!editingSkill) return;
    setSaving(true);
    const res = await saveTechSkill(editingSkill);
    setSaving(false);
    if (res.error || !res.success) showStatus(`Error: ${res.error || 'Save failed'}`, true);
    else { showStatus('Skill saved!'); setEditingSkill(null); loadData(); }
  };

  const handleDeleteSkill = async (id) => {
    if (!confirm('Delete this skill?')) return;
    setSaving(true);
    const res = await deleteTechSkill(id);
    setSaving(false);
    if (res?.error) showStatus(`Error: ${res.error}`, true);
    else { showStatus('Skill deleted.'); loadData(); }
  };

  const handleSaveStat = async (e) => {
    e.preventDefault();
    if (!editingStat) return;
    setSaving(true);
    const res = await saveStat(editingStat);
    setSaving(false);
    if (res.error || !res.success) showStatus(`Error: ${res.error || 'Save failed'}`, true);
    else { showStatus('Stat saved!'); setEditingStat(null); loadData(); }
  };

  const handleDeleteStat = async (id) => {
    if (!confirm('Delete this stat?')) return;
    setSaving(true);
    const res = await deleteStat(id);
    setSaving(false);
    if (res?.error) showStatus(`Error: ${res.error}`, true);
    else { showStatus('Stat deleted.'); loadData(); }
  };

  const handleSaveResearch = async (e) => {
    e.preventDefault();
    if (!editingResearch) return;
    setSaving(true);
    const res = await saveResearch(editingResearch);
    setSaving(false);
    if (res.error || !res.success) showStatus(`Error: ${res.error || 'Save failed'}`, true);
    else { showStatus('Paper saved!'); setEditingResearch(null); loadData(); }
  };

  const handleDeleteResearch = async (id) => {
    if (!confirm('Delete this paper?')) return;
    setSaving(true);
    const res = await deleteResearch(id);
    setSaving(false);
    if (res?.error) showStatus(`Error: ${res.error}`, true);
    else { showStatus('Paper deleted.'); loadData(); }
  };

  const handleSaveEducation = async (e) => {
    e.preventDefault();
    if (!editingEducation) return;
    setSaving(true);
    const res = await saveEducation(editingEducation);
    setSaving(false);
    if (res.error || !res.success) showStatus(`Error: ${res.error || 'Save failed'}`, true);
    else { showStatus('Education saved!'); setEditingEducation(null); loadData(); }
  };

  const handleDeleteEducation = async (id) => {
    if (!confirm('Delete education item?')) return;
    setSaving(true);
    const res = await deleteEducation(id);
    setSaving(false);
    if (res?.error) showStatus(`Error: ${res.error}`, true);
    else { showStatus('Education deleted.'); loadData(); }
  };

  const handleDeleteMessage = async (id) => {
    const res = await deleteContactMessage(id);
    if (res?.error) showStatus(`Error: ${res.error}`, true);
    else { showStatus('Message removed.'); loadData(); }
  };

  const filteredProjects = projects.filter((p) =>
    p.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getGalleryArray = (galleryVal) => {
    if (!galleryVal) return [];
    if (Array.isArray(galleryVal)) return galleryVal;
    return galleryVal.split('\n').map((s) => s.trim()).filter(Boolean);
  };

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <main className="min-h-screen w-full flex items-center justify-center p-4 font-sans" style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}>
        <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>

          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center shadow-md" style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <Lock className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
            </div>
            <h1 className="text-xl font-bold font-sans" style={{ color: 'var(--color-text)' }}>Admin Control Center</h1>
            <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
              {isSupabaseConfigured ? 'Authenticate with your Supabase admin account' : 'Local Preview Mode (Supabase env not configured)'}
            </p>
          </div>

          {authError && (
            <div className="p-3.5 rounded-xl text-xs font-mono flex items-center gap-2 text-red-500 bg-red-500/10 border border-red-500/30">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {isSupabaseConfigured ? (
            <form onSubmit={handleAuthSubmit} className="space-y-4 font-mono">
              <div>
                <label htmlFor="admin-email" className="text-xs block mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Admin Email</label>
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@domain.com"
                  className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-colors focus:border-accent"
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="text-xs block mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Password</label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-colors focus:border-accent"
                  style={inputStyle}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-xl font-bold text-sm cursor-pointer shadow-md font-sans flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
              >
                {authLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <span>Unlock Dashboard &rarr;</span>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-4 font-mono">
              <div className="p-3.5 rounded-xl text-xs border space-y-1" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border-accent)', color: 'var(--color-text-muted)' }}>
                <p className="font-bold" style={{ color: 'var(--color-accent)' }}>Supabase Not Configured</p>
                <p>Copy <code>.env.example</code> to <code>.env.local</code> for live database sync, or preview CMS edits locally in browser storage.</p>
              </div>
              <button
                type="button"
                onClick={handleEnterLocalPreview}
                className="w-full py-2.5 rounded-xl font-bold text-sm cursor-pointer shadow-md font-sans flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
              >
                <span>Open Local Preview CMS &rarr;</span>
              </button>
            </div>
          )}

          <div className="pt-4 text-center border-t" style={{ borderColor: 'var(--color-border)' }}>
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-mono hover:text-accent transition-colors" style={{ color: 'var(--color-text-muted)' }}>
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // MAIN DASHBOARD
  return (
    <main className="min-h-screen w-full font-sans p-4 sm:p-8" style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}>
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Top Header Navbar */}
        <header className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border shadow-sm" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-inner" style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <ShieldCheck className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold font-sans" style={{ color: 'var(--color-text)' }}>Portfolio Admin Dashboard</h1>
              <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                {isLocalPreviewAuth
                  ? 'Local Browser Preview Mode'
                  : (currentUser?.email ? `Logged in as ${currentUser.email}` : 'Authenticated via Supabase Auth')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="text-xs px-3 py-1 rounded-full font-mono font-bold flex items-center gap-1.5 border"
              style={isLiveSupabase
                ? { background: 'rgba(34, 197, 94, 0.12)', color: '#22c55e', borderColor: 'rgba(34, 197, 94, 0.3)' }
                : { background: 'var(--color-surface-2)', color: 'var(--color-accent)', borderColor: 'var(--color-border)' }}
            >
              <Database className="w-3.5 h-3.5" />
              {isLiveSupabase ? 'SUPABASE CONNECTED' : 'LOCAL MODE'}
            </span>

            <button type="button" onClick={loadData} className="p-2 rounded-xl border cursor-pointer hover:border-accent" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }} title="Refresh Data" aria-label="Refresh Data">
              <RefreshCw className={`w-4 h-4 ${loading || uploading ? 'animate-spin' : ''}`} />
            </button>

            <Link href="/" className="px-3.5 py-1.5 rounded-xl border text-xs font-bold font-mono flex items-center gap-1.5" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)', borderColor: 'var(--color-accent)' }}>
              <Eye className="w-3.5 h-3.5" /> View Live Site
            </Link>

            <button type="button" onClick={handleLogout} className="p-2 rounded-xl border hover:text-red-500 cursor-pointer flex items-center gap-1.5 text-xs font-mono" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }} title="Logout">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Status Toast */}
        {statusToast.message && (
          <div
            role="status"
            className="p-3.5 rounded-xl text-xs font-mono flex items-center gap-2 shadow-sm border animate-fade-in"
            style={statusToast.isError
              ? { background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#ef4444' }
              : { background: 'var(--color-surface)', borderColor: 'var(--color-border-accent)', color: 'var(--color-accent)' }}
          >
            {statusToast.isError ? <AlertCircle className="w-4 h-4 flex-shrink-0" /> : <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{statusToast.message}</span>
          </div>
        )}

        {/* Sidebar + Main Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-3 space-y-2">
            <div className="p-3 rounded-2xl border space-y-1 shadow-sm" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              {[
                { id: 'projects', label: 'Projects', count: projects.length },
                { id: 'experience', label: 'Work Experience', count: experiences.length },
                { id: 'campus', label: 'Campus & Leadership', count: activities.length },
                { id: 'skills', label: 'Tech Arsenal', count: techSkills.length },
                { id: 'stats', label: 'Hero Stats', count: stats.length },
                { id: 'education', label: 'Education', count: education.length },
                { id: 'research', label: 'Research Papers', count: researchPapers.length },
                { id: 'profile', label: 'Profile & Links' },
                { id: 'messages', label: 'Messages Inbox', count: messages.length },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs font-sans font-semibold transition-all flex items-center justify-between cursor-pointer border"
                    style={isActive
                      ? { background: 'var(--color-accent)', color: 'var(--color-accent-contrast)', borderColor: 'var(--color-accent)' }
                      : { background: 'transparent', color: 'var(--color-text-muted)', borderColor: 'transparent' }}
                  >
                    <span>{tab.label}</span>
                    {tab.count !== undefined && (
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold"
                        style={isActive
                          ? { background: 'rgba(0,0,0,0.2)', color: 'var(--color-accent-contrast)' }
                          : { background: 'var(--color-surface-2)', color: 'var(--color-text)' }}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-9 space-y-4">
            <div className="p-5 sm:p-6 rounded-2xl border shadow-sm space-y-5" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>

              {/* PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h2 className="text-base font-bold font-sans" style={{ color: 'var(--color-text)' }}>Projects Showcase ({projects.length})</h2>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Multi-photo gallery, live links, status, &amp; tech stack</p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-text-muted)' }} />
                        <input
                          type="text"
                          aria-label="Filter projects"
                          placeholder="Filter projects..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-8 pr-3 py-2 rounded-xl text-xs font-mono outline-none w-44 focus:border-accent"
                          style={inputStyle}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => setEditingProject({
                          title: '',
                          category: PROJECT_CATEGORIES[0],
                          status: PROJECT_STATUSES[0],
                          description: '',
                          longDesc: '',
                          tech: 'Next.js 14, React, Node.js, PostgreSQL',
                          githubUrl: 'https://github.com/Ratul-NotFound',
                          liveUrl: '',
                          image: '/tech1.jpg',
                          gallery: '/tech1.jpg\n/tech2.JPG',
                          metrics: '95+ Lighthouse Score | 120ms Latency',
                          time: '2024',
                          featured: true
                        })}
                        className="px-4 py-2 rounded-xl font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md hover:opacity-90"
                        style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create Project</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {filteredProjects.map((project, idx) => (
                      <div key={project.id || idx} className="p-4 rounded-xl border space-y-3" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold border uppercase" style={{ background: 'var(--color-surface)', color: 'var(--color-accent)', borderColor: 'var(--color-border)' }}>
                            {project.category}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingProject({
                                ...project,
                                gallery: Array.isArray(project.gallery) ? project.gallery.join('\n') : (project.gallery || '')
                              })}
                              className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 border cursor-pointer"
                              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-accent)' }}
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button type="button" onClick={() => handleDeleteProject(project.id)} aria-label="Delete project" className="p-1 rounded-lg border hover:text-red-500 cursor-pointer touch-target-exempt" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <h3 className="text-sm font-bold font-sans" style={{ color: 'var(--color-text)' }}>{project.title}</h3>
                        <p className="text-xs font-sans line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>{project.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* WORK EXPERIENCE */}
              {activeTab === 'experience' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h2 className="text-base font-bold font-sans" style={{ color: 'var(--color-text)' }}>Work Experience ({experiences.length})</h2>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Manage software roles, internships, dates, &amp; achievements</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingExperience({ role: '', organization: '', period: '2023 - Present', startYear: '2023', endYear: 'Present', category: EXPERIENCE_CATEGORIES[0], logo: '/tech1.jpg', description: '', bullets: 'Delivered 15+ production apps.' })}
                      className="px-4 py-2 rounded-xl font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md hover:opacity-90"
                      style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Role</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {experiences.map((exp, idx) => (
                      <div key={exp.id || idx} className="p-4 rounded-xl border flex items-center justify-between gap-2" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                        <div className="min-w-0">
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold" style={{ color: 'var(--color-accent)' }}>{exp.category} &bull; {exp.period}</span>
                          <h3 className="text-sm font-bold font-sans pt-1" style={{ color: 'var(--color-text)' }}>{exp.role}</h3>
                          <p className="text-xs font-sans" style={{ color: 'var(--color-text-muted)' }}>{exp.organization}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button type="button" onClick={() => setEditingExperience(exp)} className="px-2.5 py-1 rounded text-xs font-mono font-bold border cursor-pointer" style={{ color: 'var(--color-accent)', borderColor: 'var(--color-border)' }}><Edit3 className="w-3.5 h-3.5 inline mr-1" />Edit</button>
                          <button type="button" onClick={() => handleDeleteExperience(exp.id)} aria-label="Delete experience" className="p-1 rounded hover:text-red-500 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CAMPUS & LEADERSHIP */}
              {activeTab === 'campus' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h2 className="text-base font-bold font-sans" style={{ color: 'var(--color-text)' }}>Extracurricular &amp; Leadership ({activities.length})</h2>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Photo albums, categories, roles, impact &amp; stats</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingActivity({
                        title: '',
                        category: CAMPUS_CATEGORIES[0],
                        role: 'Executive Member & Lead Organizer',
                        year: '2023 - Present',
                        impact: '500+ Participants',
                        stat: '500+ Impact',
                        tag: 'Campus Leadership',
                        img: '/cpc1.jpg',
                        gallery: '/cpc1.jpg\n/tech2.JPG',
                        desc: ''
                      })}
                      className="px-4 py-2 rounded-xl font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md hover:opacity-90"
                      style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Activity</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activities.map((act, idx) => {
                      const photoCount = getGalleryArray(act.gallery || act.images).length || (act.img ? 1 : 0);

                      return (
                        <div key={act.id || idx} className="p-4 rounded-xl border space-y-3 flex flex-col justify-between" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                          <div className="space-y-2">
                            <div className="relative w-full h-32 rounded-lg overflow-hidden bg-black/40 border shadow-inner" style={{ borderColor: 'var(--color-border)' }}>
                              <img src={sanitizeHref(act.img, '/cpc1.jpg')} alt={act.title} onError={(e) => { e.currentTarget.src = '/cpc1.jpg'; }} className="w-full h-full object-cover" />
                              <div className="absolute top-2 left-2">
                                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold uppercase shadow backdrop-blur-md" style={{ background: 'rgba(0,0,0,0.7)', color: '#38bdf8', border: '1px solid rgba(255,255,255,0.1)' }}>
                                  {act.category}
                                </span>
                              </div>
                              <div className="absolute bottom-2 right-2">
                                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-black/80 text-white border border-white/10 shadow flex items-center gap-1">
                                  <Images className="w-3 h-3 text-sky-400" />
                                  <span>{photoCount} {photoCount === 1 ? 'Photo' : 'Photos'}</span>
                                </span>
                              </div>
                            </div>

                            <h3 className="text-sm font-bold font-sans line-clamp-1" style={{ color: 'var(--color-text)' }}>{act.title}</h3>
                            <p className="text-xs font-semibold font-sans" style={{ color: 'var(--color-accent)' }}>{act.role}</p>
                            <p className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>{act.year || '2023 - Present'}</p>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                            <span className="text-[10px] font-mono truncate max-w-[140px]" style={{ color: 'var(--color-text-muted)' }}>{act.tag || act.stat || ''}</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingActivity({
                                  ...act,
                                  gallery: Array.isArray(act.gallery || act.images)
                                    ? (act.gallery || act.images).join('\n')
                                    : (act.gallery || act.images || act.img || '')
                                })}
                                className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 border cursor-pointer"
                                style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-accent)' }}
                              >
                                <Edit3 className="w-3.5 h-3.5" /> Edit
                              </button>
                              <button type="button" onClick={() => handleDeleteActivity(act.id)} aria-label="Delete activity" className="p-1 rounded-lg border hover:text-red-500 cursor-pointer touch-target-exempt" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TECH SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h2 className="text-base font-bold font-sans" style={{ color: 'var(--color-text)' }}>Tech Arsenal ({techSkills.length})</h2>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Manage languages, frameworks, AI models, &amp; DevOps tools</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingSkill({ name: '', category: SKILL_CATEGORIES[0], level: SKILL_LEVELS[0], proficiency: 90 })}
                      className="px-4 py-2 rounded-xl font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md hover:opacity-90"
                      style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Skill</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {techSkills.map((skill, idx) => (
                      <div key={skill.id || idx} className="p-3 rounded-xl border flex items-center justify-between" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                        <div>
                          <h4 className="text-xs font-bold font-sans" style={{ color: 'var(--color-text)' }}>{skill.name}</h4>
                          <span className="text-[10px] font-mono uppercase" style={{ color: 'var(--color-accent)' }}>{skill.category} &bull; {skill.level}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => setEditingSkill(skill)} aria-label="Edit skill" className="p-1 rounded hover:text-accent cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><Edit3 className="w-3.5 h-3.5" /></button>
                          <button type="button" onClick={() => handleDeleteSkill(skill.id)} aria-label="Delete skill" className="p-1 rounded hover:text-red-500 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* HERO STATS */}
              {activeTab === 'stats' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h2 className="text-base font-bold font-sans" style={{ color: 'var(--color-text)' }}>Telemetry Stats ({stats.length})</h2>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Production Apps (15+), Commits (1,400+), Papers (04)</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingStat({ label: 'Production Apps', value: '15+', description: '' })}
                      className="px-4 py-2 rounded-xl font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md hover:opacity-90"
                      style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Stat</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {stats.map((stat, idx) => (
                      <div key={stat.id || idx} className="p-4 rounded-xl border flex items-center justify-between" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                        <div>
                          <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</span>
                          <h3 className="text-xl font-bold font-sans" style={{ color: 'var(--color-text)' }}>{stat.value}</h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => setEditingStat(stat)} aria-label="Edit stat" className="p-1.5 rounded hover:text-accent cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><Edit3 className="w-4 h-4" /></button>
                          <button type="button" onClick={() => handleDeleteStat(stat.id)} aria-label="Delete stat" className="p-1.5 rounded hover:text-red-500 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EDUCATION */}
              {activeTab === 'education' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h2 className="text-base font-bold font-sans" style={{ color: 'var(--color-text)' }}>Education History ({education.length})</h2>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Academic degrees, university, CGPA, &amp; specializations</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingEducation({ degree: 'B.Sc. in Computer Science & Engineering', institution: 'Daffodil International University (DIU)', period: '2021 - Present', cgpa: '3.85 / 4.00', details: 'Specializing in Intelligent Systems.' })}
                      className="px-4 py-2 rounded-xl font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md hover:opacity-90"
                      style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Education</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {education.map((edu, idx) => (
                      <div key={edu.id || idx} className="p-4 rounded-xl border flex items-center justify-between gap-2" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                        <div className="space-y-1">
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold" style={{ color: 'var(--color-accent)' }}>{edu.period} &bull; CGPA: {edu.cgpa}</span>
                          <h3 className="text-sm font-bold font-sans" style={{ color: 'var(--color-text)' }}>{edu.degree}</h3>
                          <p className="text-xs font-sans" style={{ color: 'var(--color-text-muted)' }}>{edu.institution}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button type="button" onClick={() => setEditingEducation(edu)} className="px-3 py-1 rounded text-xs font-mono font-bold border cursor-pointer" style={{ color: 'var(--color-accent)', borderColor: 'var(--color-border)' }}><Edit3 className="w-3.5 h-3.5 inline mr-1" />Edit</button>
                          <button type="button" onClick={() => handleDeleteEducation(edu.id)} aria-label="Delete education" className="p-1 rounded hover:text-red-500 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* RESEARCH PAPERS */}
              {activeTab === 'research' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h2 className="text-base font-bold font-sans" style={{ color: 'var(--color-text)' }}>Research Papers ({researchPapers.length})</h2>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>IEEE/Springer papers, DOI, abstracts, &amp; benchmarks</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setEditingResearch({ title: '', domain: 'AgriTech & Environment', mlTech: 'TinyML / Signal Processing', venue: 'IEEE Edge AI (2024)', year: '2024', hardware: 'ESP32-S3', metrics: '94.2% Accuracy', abstract: '', doi: '', pdfUrl: '', citation: '' })}
                      className="px-4 py-2 rounded-xl font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md hover:opacity-90"
                      style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Paper</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {researchPapers.map((paper, idx) => (
                      <div key={paper.id || idx} className="p-4 rounded-xl border flex items-center justify-between gap-2" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                        <div className="min-w-0">
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold" style={{ color: 'var(--color-accent)' }}>{paper.venue || 'IEEE'} {paper.year}</span>
                          <h3 className="text-sm font-bold font-sans pt-1" style={{ color: 'var(--color-text)' }}>{paper.title}</h3>
                          <p className="text-xs font-sans line-clamp-1" style={{ color: 'var(--color-text-muted)' }}>{paper.abstract}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button type="button" onClick={() => setEditingResearch(paper)} className="px-2.5 py-1 rounded text-xs font-mono font-bold border cursor-pointer" style={{ color: 'var(--color-accent)', borderColor: 'var(--color-border)' }}><Edit3 className="w-3.5 h-3.5 inline mr-1" />Edit</button>
                          <button type="button" onClick={() => handleDeleteResearch(paper.id)} aria-label="Delete paper" className="p-1 rounded hover:text-red-500 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PROFILE & ABOUT */}
              {activeTab === 'profile' && (
                <form onSubmit={handleSavePersonInfo} className="space-y-5 font-sans">
                  <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <div>
                      <h2 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>Edit Profile, About Content &amp; Social Links</h2>
                      <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Synchronized with Hero, About, Navbar, and Footer</p>
                    </div>
                    <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-md font-mono hover:opacity-90" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}>
                      <Check className="w-4 h-4" />
                      <span>{saving ? 'Saving...' : 'Save Profile'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                    <div>
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Full Name</label>
                      <input type="text" value={personInfo.name || ''} onChange={(e) => setPersonInfo({ ...personInfo, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div>
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Headline Title / Role</label>
                      <input type="text" value={personInfo.title || personInfo.role || ''} onChange={(e) => setPersonInfo({ ...personInfo, title: e.target.value, role: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div>
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Availability Status</label>
                      <input type="text" value={personInfo.status || personInfo.availability || ''} onChange={(e) => setPersonInfo({ ...personInfo, status: e.target.value, availability: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div>
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Location</label>
                      <input type="text" value={personInfo.location || ''} onChange={(e) => setPersonInfo({ ...personInfo, location: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Hero Tagline</label>
                      <input type="text" value={personInfo.tagline || ''} onChange={(e) => setPersonInfo({ ...personInfo, tagline: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>About Headline</label>
                      <input type="text" value={personInfo.aboutHeadline || ''} onChange={(e) => setPersonInfo({ ...personInfo, aboutHeadline: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>About Bio</label>
                      <textarea rows={3} value={personInfo.about || personInfo.bio || ''} onChange={(e) => setPersonInfo({ ...personInfo, about: e.target.value, bio: e.target.value })} className="w-full px-3.5 py-2 rounded-xl text-xs outline-none font-sans leading-relaxed" style={inputStyle} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Core Capability Pills (Comma Separated)</label>
                      <input
                        type="text"
                        value={Array.isArray(personInfo.skills) ? personInfo.skills.join(', ') : (personInfo.skills || '')}
                        onChange={(e) => setPersonInfo({ ...personInfo, skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                        className="w-full px-3.5 py-2 rounded-xl outline-none font-sans text-xs"
                        style={inputStyle}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Profile Avatar URL or Upload</label>
                      <div className="flex items-center gap-2">
                        <input type="text" value={personInfo.avatar || ''} onChange={(e) => setPersonInfo({ ...personInfo, avatar: e.target.value })} className="flex-1 px-3.5 py-2 rounded-xl text-xs outline-none font-mono" style={inputStyle} />
                        <label className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer border" style={{ ...inputStyle, color: 'var(--color-accent)' }}>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload</span>
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSingleFileUpload(e, (url) => setPersonInfo({ ...personInfo, avatar: url }))} />
                        </label>
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Resume PDF URL or Upload</label>
                      <div className="flex items-center gap-2">
                        <input type="text" value={personInfo.resumeUrl || ''} onChange={(e) => setPersonInfo({ ...personInfo, resumeUrl: e.target.value })} className="flex-1 px-3.5 py-2 rounded-xl text-xs outline-none font-mono" style={inputStyle} />
                        <label className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer border" style={{ ...inputStyle, color: 'var(--color-accent)' }}>
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload PDF</span>
                          <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleSingleFileUpload(e, (url) => setPersonInfo({ ...personInfo, resumeUrl: url }))} />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Email Address</label>
                      <input type="email" value={personInfo.email || ''} onChange={(e) => setPersonInfo({ ...personInfo, email: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div>
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>GitHub Profile URL</label>
                      <input type="text" value={personInfo.github || ''} onChange={(e) => setPersonInfo({ ...personInfo, github: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div>
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>LinkedIn Profile URL</label>
                      <input type="text" value={personInfo.linkedin || ''} onChange={(e) => setPersonInfo({ ...personInfo, linkedin: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                    <div>
                      <label className="text-xs block mb-1 font-sans" style={{ color: 'var(--color-text-muted)' }}>Twitter / X URL</label>
                      <input type="text" value={personInfo.twitter || ''} onChange={(e) => setPersonInfo({ ...personInfo, twitter: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-sans" style={inputStyle} />
                    </div>
                  </div>
                </form>
              )}

              {/* MESSAGES INBOX */}
              {activeTab === 'messages' && (
                <div className="space-y-4 font-sans">
                  <div className="pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                    <h2 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>Visitor Contact Submissions ({messages.length})</h2>
                  </div>

                  {messages.length === 0 ? (
                    <div className="p-6 text-center text-xs font-mono rounded-xl border" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                      No messages in inbox.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((msg, idx) => {
                        const safeEmail = sanitizeEmail(msg.email, '');
                        return (
                          <div key={msg.id || idx} className="p-4 rounded-xl border space-y-2" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                            <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--color-border)' }}>
                              <div>
                                <span className="text-sm font-bold font-sans" style={{ color: 'var(--color-text)' }}>{msg.name}</span>
                                {safeEmail ? (
                                  <a href={`mailto:${safeEmail}`} className="text-xs font-mono ml-2 underline" style={{ color: 'var(--color-accent)' }}>({safeEmail})</a>
                                ) : (
                                  <span className="text-xs font-mono ml-2" style={{ color: 'var(--color-text-muted)' }}>({msg.email})</span>
                                )}
                              </div>
                              <button type="button" onClick={() => handleDeleteMessage(msg.id)} aria-label="Delete message" className="p-1 rounded-lg border hover:text-red-500 cursor-pointer touch-target-exempt" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {msg.subject && <p className="text-xs font-mono font-bold" style={{ color: 'var(--color-accent)' }}>{msg.subject}</p>}
                            <p className="text-xs font-sans leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{msg.message}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* MODAL 1: PROJECT */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in font-sans">
          <div className="w-full max-w-2xl rounded-2xl p-6 space-y-4 shadow-2xl relative border max-h-[90vh] overflow-y-auto custom-scrollbar" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>{editingProject.id ? 'Edit Project' : 'Create New Project'}</h3>
              <button type="button" onClick={() => setEditingProject(null)} aria-label="Close modal" className="p-1 hover:opacity-75 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Project Title</label>
                  <input type="text" value={editingProject.title || ''} onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Category</label>
                  <div className="flex items-center gap-2">
                    <input type="text" list="project-categories-list" value={editingProject.category || ''} onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })} className="flex-1 px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
                    <select value={PROJECT_CATEGORIES.includes(editingProject.category) ? editingProject.category : ''} onChange={(e) => { if (e.target.value) setEditingProject({ ...editingProject, category: e.target.value }); }} className="w-28 px-2 py-2 rounded-xl outline-none cursor-pointer" style={inputStyle}>
                      <option value="">Presets</option>
                      {PROJECT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <datalist id="project-categories-list">{PROJECT_CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Status</label>
                  <select value={editingProject.status || PROJECT_STATUSES[0]} onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none cursor-pointer" style={inputStyle}>
                    {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Timeline</label>
                  <input type="text" value={editingProject.time || ''} onChange={(e) => setEditingProject({ ...editingProject, time: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Tech Stack (Comma separated)</label>
                  <input type="text" value={Array.isArray(editingProject.tech) ? editingProject.tech.join(', ') : (editingProject.tech || '')} onChange={(e) => setEditingProject({ ...editingProject, tech: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Metrics</label>
                  <input type="text" value={editingProject.metrics || ''} onChange={(e) => setEditingProject({ ...editingProject, metrics: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>GitHub Repo URL</label>
                  <input type="text" value={editingProject.githubUrl || ''} onChange={(e) => setEditingProject({ ...editingProject, githubUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-mono text-[11px]" style={inputStyle} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Live Demo URL</label>
                  <input type="text" value={editingProject.liveUrl || ''} onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-mono text-[11px]" style={inputStyle} />
                </div>
              </div>

              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Cover Image</label>
                <div className="flex items-center gap-2">
                  <input type="text" value={editingProject.image || ''} onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })} className="flex-1 px-3.5 py-2 rounded-xl outline-none font-mono text-[11px]" style={inputStyle} />
                  <label className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer border" style={{ ...inputStyle, color: 'var(--color-accent)' }}>
                    <Upload className="w-3.5 h-3.5" /><span>Upload</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSingleFileUpload(e, (url) => setEditingProject({ ...editingProject, image: url }))} />
                  </label>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border space-y-2" style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs" style={{ color: 'var(--color-text)' }}>Gallery ({getGalleryArray(editingProject.gallery).length})</span>
                  <label className="px-3 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}>
                    <Upload className="w-3.5 h-3.5" /><span>+ Upload</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleMultipleFilesUpload(e, (urls) => {
                      const current = getGalleryArray(editingProject.gallery);
                      setEditingProject({ ...editingProject, gallery: [...current, ...urls].join('\n') });
                    })} />
                  </label>
                </div>
                <textarea rows={2} value={typeof editingProject.gallery === 'string' ? editingProject.gallery : getGalleryArray(editingProject.gallery).join('\n')} onChange={(e) => setEditingProject({ ...editingProject, gallery: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none font-mono text-[11px]" style={inputStyle} />
              </div>

              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Short Summary</label>
                <textarea rows={2} value={editingProject.description || ''} onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>

              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Detailed Architecture</label>
                <textarea rows={3} value={editingProject.longDesc || ''} onChange={(e) => setEditingProject({ ...editingProject, longDesc: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
              </div>

              <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--color-text)' }}>
                  <input type="checkbox" checked={Boolean(editingProject.featured)} onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })} className="rounded" />
                  <span>Featured Flagship Work</span>
                </label>

                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setEditingProject(null)} className="px-4 py-2 rounded-xl font-bold cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-md font-mono" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}><Check className="w-4 h-4" /><span>Save Project</span></button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EXPERIENCE */}
      {editingExperience && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in font-sans">
          <div className="w-full max-w-xl rounded-2xl p-6 space-y-4 shadow-2xl relative border max-h-[90vh] overflow-y-auto custom-scrollbar" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>{editingExperience.id ? 'Edit Experience Role' : 'Add Experience Role'}</h3>
              <button type="button" onClick={() => setEditingExperience(null)} aria-label="Close modal" className="p-1 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveExperience} className="space-y-3 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Role Title</label>
                  <input type="text" value={editingExperience.role || ''} onChange={(e) => setEditingExperience({ ...editingExperience, role: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Organization</label>
                  <input type="text" value={editingExperience.organization || ''} onChange={(e) => setEditingExperience({ ...editingExperience, organization: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Category</label>
                  <select value={editingExperience.category || EXPERIENCE_CATEGORIES[0]} onChange={(e) => setEditingExperience({ ...editingExperience, category: e.target.value, type: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none cursor-pointer" style={inputStyle}>
                    {EXPERIENCE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Period</label>
                  <input type="text" value={editingExperience.period || ''} onChange={(e) => setEditingExperience({ ...editingExperience, period: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Role Overview Description</label>
                <textarea rows={2} value={editingExperience.description || ''} onChange={(e) => setEditingExperience({ ...editingExperience, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Logo URL</label>
                <div className="flex items-center gap-2">
                  <input type="text" value={editingExperience.logo || ''} onChange={(e) => setEditingExperience({ ...editingExperience, logo: e.target.value })} className="flex-1 px-3.5 py-2 rounded-xl outline-none font-mono text-[11px]" style={inputStyle} />
                  <label className="px-3 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer border" style={{ ...inputStyle, color: 'var(--color-accent)' }}>
                    <Upload className="w-3.5 h-3.5" /><span>Upload</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleSingleFileUpload(e, (url) => setEditingExperience({ ...editingExperience, logo: url }))} />
                  </label>
                </div>
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Key Achievements (One per line)</label>
                <textarea rows={4} value={Array.isArray(editingExperience.bullets) ? editingExperience.bullets.join('\n') : (editingExperience.bullets || '')} onChange={(e) => setEditingExperience({ ...editingExperience, bullets: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <button type="button" onClick={() => setEditingExperience(null)} className="px-4 py-2 rounded-xl font-bold cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-md font-mono" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}><Check className="w-4 h-4" /><span>Save Role</span></button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ACTIVITY */}
      {editingActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in font-sans">
          <div className="w-full max-w-2xl rounded-2xl p-6 space-y-4 shadow-2xl relative border max-h-[90vh] overflow-y-auto custom-scrollbar" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>{editingActivity.id ? 'Edit Activity' : 'Add Activity'}</h3>
              <button type="button" onClick={() => setEditingActivity(null)} aria-label="Close modal" className="p-1 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveActivity} className="space-y-3 text-xs font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Title</label>
                  <input type="text" value={editingActivity.title || ''} onChange={(e) => setEditingActivity({ ...editingActivity, title: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Category</label>
                  <select value={editingActivity.category || CAMPUS_CATEGORIES[0]} onChange={(e) => setEditingActivity({ ...editingActivity, category: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none cursor-pointer" style={inputStyle}>
                    {CAMPUS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Role</label>
                  <input type="text" value={editingActivity.role || ''} onChange={(e) => setEditingActivity({ ...editingActivity, role: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Year</label>
                  <input type="text" value={editingActivity.year || ''} onChange={(e) => setEditingActivity({ ...editingActivity, year: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Impact</label>
                  <input type="text" value={editingActivity.impact || ''} onChange={(e) => setEditingActivity({ ...editingActivity, impact: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Stat</label>
                    <input type="text" value={editingActivity.stat || ''} onChange={(e) => setEditingActivity({ ...editingActivity, stat: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} />
                  </div>
                  <div>
                    <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Tag</label>
                    <input type="text" value={editingActivity.tag || ''} onChange={(e) => setEditingActivity({ ...editingActivity, tag: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} />
                  </div>
                </div>
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Cover Image URL</label>
                <input type="text" value={editingActivity.img || ''} onChange={(e) => setEditingActivity({ ...editingActivity, img: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-mono text-[11px]" style={inputStyle} />
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Gallery URLs (One per line)</label>
                <textarea rows={2} value={typeof editingActivity.gallery === 'string' ? editingActivity.gallery : getGalleryArray(editingActivity.gallery || editingActivity.images).join('\n')} onChange={(e) => setEditingActivity({ ...editingActivity, gallery: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none font-mono text-[11px]" style={inputStyle} />
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Description</label>
                <textarea rows={3} value={editingActivity.desc || editingActivity.description || ''} onChange={(e) => setEditingActivity({ ...editingActivity, desc: e.target.value, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <button type="button" onClick={() => setEditingActivity(null)} className="px-4 py-2 rounded-xl font-bold cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-md font-mono" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}><Check className="w-4 h-4" /><span>Save Activity</span></button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: RESEARCH */}
      {editingResearch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in font-sans">
          <div className="w-full max-w-xl rounded-2xl p-6 space-y-4 shadow-2xl relative border max-h-[90vh] overflow-y-auto custom-scrollbar" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <h3 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>{editingResearch.id ? 'Edit Paper' : 'Add Research Paper'}</h3>
              <button type="button" onClick={() => setEditingResearch(null)} aria-label="Close modal" className="p-1 cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveResearch} className="space-y-3 text-xs font-sans">
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Paper Title</label>
                <input type="text" value={editingResearch.title || ''} onChange={(e) => setEditingResearch({ ...editingResearch, title: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Domain</label>
                  <input type="text" value={editingResearch.domain || ''} onChange={(e) => setEditingResearch({ ...editingResearch, domain: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>ML Tech</label>
                  <input type="text" value={editingResearch.mlTech || ''} onChange={(e) => setEditingResearch({ ...editingResearch, mlTech: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Venue / Journal</label>
                  <input type="text" value={editingResearch.venue || ''} onChange={(e) => setEditingResearch({ ...editingResearch, venue: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Year</label>
                  <input type="text" value={editingResearch.year || ''} onChange={(e) => setEditingResearch({ ...editingResearch, year: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Hardware Target</label>
                  <input type="text" value={editingResearch.hardware || ''} onChange={(e) => setEditingResearch({ ...editingResearch, hardware: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Metrics</label>
                  <input type="text" value={editingResearch.metrics || ''} onChange={(e) => setEditingResearch({ ...editingResearch, metrics: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>DOI</label>
                  <input type="text" value={editingResearch.doi || ''} onChange={(e) => setEditingResearch({ ...editingResearch, doi: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-mono" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>PDF URL</label>
                  <input type="text" value={editingResearch.pdfUrl || ''} onChange={(e) => setEditingResearch({ ...editingResearch, pdfUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none font-mono" style={inputStyle} />
                </div>
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Abstract</label>
                <textarea rows={3} value={editingResearch.abstract || ''} onChange={(e) => setEditingResearch({ ...editingResearch, abstract: e.target.value })} className="w-full px-3.5 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <button type="button" onClick={() => setEditingResearch(null)} className="px-4 py-2 rounded-xl font-bold cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer shadow-md font-mono" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}><Check className="w-4 h-4" /><span>Save Paper</span></button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: TECH SKILL */}
      {editingSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in font-sans">
          <div className="w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl relative border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <h3 className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>{editingSkill.id ? 'Edit Skill' : 'Add Tech Skill'}</h3>
              <button type="button" onClick={() => setEditingSkill(null)} aria-label="Close modal" className="cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveSkill} className="space-y-3 text-xs font-sans">
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Skill Name</label>
                <input type="text" value={editingSkill.name || ''} onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Category</label>
                <select value={editingSkill.category || SKILL_CATEGORIES[0]} onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none uppercase cursor-pointer" style={inputStyle}>
                  {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Proficiency Level</label>
                <select value={editingSkill.level || SKILL_LEVELS[0]} onChange={(e) => setEditingSkill({ ...editingSkill, level: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none cursor-pointer" style={inputStyle}>
                  {SKILL_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <button type="button" onClick={() => setEditingSkill(null)} className="px-3 py-1.5 rounded-lg cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-lg font-bold cursor-pointer font-mono" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}>Save Skill</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: HERO STAT */}
      {editingStat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in font-sans">
          <div className="w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl relative border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <h3 className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>{editingStat.id ? 'Edit Stat' : 'Add Hero Stat'}</h3>
              <button type="button" onClick={() => setEditingStat(null)} aria-label="Close modal" className="cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveStat} className="space-y-3 text-xs font-sans">
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Stat Label</label>
                <input type="text" value={editingStat.label || ''} onChange={(e) => setEditingStat({ ...editingStat, label: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Value</label>
                <input type="text" value={editingStat.value || ''} onChange={(e) => setEditingStat({ ...editingStat, value: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Subtitle Description</label>
                <input type="text" value={editingStat.description || ''} onChange={(e) => setEditingStat({ ...editingStat, description: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <button type="button" onClick={() => setEditingStat(null)} className="px-3 py-1.5 rounded-lg cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-lg font-bold cursor-pointer font-mono" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}>Save Stat</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 7: EDUCATION */}
      {editingEducation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in font-sans">
          <div className="w-full max-w-lg rounded-2xl p-6 space-y-4 shadow-2xl relative border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
              <h3 className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>{editingEducation.id ? 'Edit Education' : 'Add Education'}</h3>
              <button type="button" onClick={() => setEditingEducation(null)} aria-label="Close modal" className="cursor-pointer touch-target-exempt" style={{ color: 'var(--color-text-muted)' }}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveEducation} className="space-y-3 text-xs font-sans">
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Degree Title</label>
                <input type="text" value={editingEducation.degree || ''} onChange={(e) => setEditingEducation({ ...editingEducation, degree: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Institution</label>
                <input type="text" value={editingEducation.institution || ''} onChange={(e) => setEditingEducation({ ...editingEducation, institution: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} required />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Period</label>
                  <input type="text" value={editingEducation.period || ''} onChange={(e) => setEditingEducation({ ...editingEducation, period: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
                <div>
                  <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>CGPA</label>
                  <input type="text" value={editingEducation.cgpa || ''} onChange={(e) => setEditingEducation({ ...editingEducation, cgpa: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} />
                </div>
              </div>
              <div>
                <label className="block mb-1" style={{ color: 'var(--color-text-muted)' }}>Details &amp; Specialization</label>
                <textarea rows={2} value={editingEducation.details || ''} onChange={(e) => setEditingEducation({ ...editingEducation, details: e.target.value })} className="w-full px-3 py-2 rounded-xl outline-none" style={inputStyle} />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <button type="button" onClick={() => setEditingEducation(null)} className="px-3 py-1.5 rounded-lg cursor-pointer" style={{ color: 'var(--color-text-muted)' }}>Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-lg font-bold cursor-pointer font-mono" style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}>Save Education</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}
