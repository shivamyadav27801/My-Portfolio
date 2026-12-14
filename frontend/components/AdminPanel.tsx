import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  FolderKanban,
  GitBranch,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { DEFAULT_PORTFOLIO_DATA } from '../data/defaultPortfolio';
import {
  deleteMessageOnBackend,
  fetchAdminMessages,
  getAuthStatus,
  loginAdminAccount,
  logoutAdminAccount,
  resetPortfolioOnBackend,
  savePortfolioToBackend,
  setupFirstAdminAccount,
  updateAdminCredentialsOnBackend,
  updateMessageReadOnBackend,
  type AuthStatusResponse,
} from '../services/api';
import type { ContactMessage, MaskBehavior, MaskStyle, PortfolioData, ProjectItem } from '../types/portfolio';

async function optimizeImageFile(file: File): Promise<string> {
  const readAsDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Failed to read image file.'));
      };
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(blob);
    });

  // Preserve small images (including transparent PNG cutouts) at original fidelity
  if (file.size <= 1.8 * 1024 * 1024) {
    return readAsDataUrl(file);
  }

  // Auto-resize large mobile/desktop photos so they fit cleanly under backend payload limits
  const rawUrl = await readAsDataUrl(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Unable to optimize image.'));
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const isPng = file.type === 'image/png';
      const output = isPng
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', 0.88);
      if (output.length > 3_400_000) {
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      } else {
        resolve(output);
      }
    };
    img.onerror = () => reject(new Error('Unsupported image format.'));
    img.src = rawUrl;
  });
}

export function AdminPanel({
  isOpen,
  onClose,
  data,
  onChangeData,
}: {
  isOpen: boolean;
  onClose: () => void;
  data: PortfolioData;
  onChangeData: (next: PortfolioData) => void;
}) {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [adminEmail, setAdminEmail] = useState('shivamyadav27801@gmail.com');
  const [emailInput, setEmailInput] = useState('shivamyadav27801@gmail.com');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Account & Security credential update state
  const [credNewEmail, setCredNewEmail] = useState('shivamyadav27801@gmail.com');
  const [credCurrentPassword, setCredCurrentPassword] = useState('');
  const [credNewPassword, setCredNewPassword] = useState('');
  const [credConfirmPassword, setCredConfirmPassword] = useState('');
  const [credBusy, setCredBusy] = useState(false);
  const [credError, setCredError] = useState('');
  const [credSuccess, setCredSuccess] = useState('');

  const [activeTab, setActiveTab] = useState<
    'overview' | 'profile' | 'projects' | 'skills' | 'process' | 'messages' | 'security'
  >('overview');
  const [savedNotice, setSavedNotice] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [newSkillInputs, setNewSkillInputs] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<ContactMessage[]>(data.messages);
  const saveTimerRef = useRef<number | null>(null);

  const authenticated = Boolean(authToken);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setStatusLoading(true);
    getAuthStatus()
      .then((status) => {
        if (!active) return;
        setAuthStatus(status);
        if (status.adminEmail) {
          setAdminEmail(status.adminEmail);
          setEmailInput(status.adminEmail);
          setCredNewEmail(status.adminEmail);
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Unable to reach backend API. Verify the backend server is running.');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !authToken) return;
    let active = true;
    fetchAdminMessages(authToken)
      .then((res) => {
        if (!active) return;
        setMessages(res.messages);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isOpen, authToken]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const notifySaved = (msg = 'Saved to backend') => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(''), 2800);
  };

  const persistToServer = (next: PortfolioData, message?: string) => {
    if (!authToken) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await savePortfolioToBackend(authToken, next);
        notifySaved(message || 'Saved to backend');
      } catch (err) {
        notifySaved(err instanceof Error ? err.message : 'Backend sync failed');
      }
    }, 240);
  };

  const commit = (next: PortfolioData, message?: string) => {
    onChangeData(next);
    persistToServer(next, message);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    setAuthError('');

    const isFirstRunSetup = authStatus && !authStatus.initialized;
    if (!emailInput.trim()) {
      setAuthError('Please enter your admin email.');
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (isFirstRunSetup && passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthBusy(true);
    try {
      const response = isFirstRunSetup
        ? await setupFirstAdminAccount({
            email: emailInput.trim(),
            passcode: passwordInput,
          })
        : await loginAdminAccount({
            email: emailInput.trim(),
            passcode: passwordInput,
          });
      setAuthToken(response.token);
      setAdminEmail(response.session.email);
      setCredNewEmail(response.session.email);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthStatus({
        initialized: true,
        configuredViaEnv: Boolean(authStatus?.configuredViaEnv),
        adminEmail: response.session.email,
      });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || credBusy) return;
    setCredError('');
    setCredSuccess('');

    if (!credCurrentPassword) {
      setCredError('Please enter your current password.');
      return;
    }
    if (!credNewEmail.trim()) {
      setCredError('Please enter a valid admin email.');
      return;
    }
    if (credNewPassword.length > 0 && credNewPassword.length < 6) {
      setCredError('New password must be at least 6 characters.');
      return;
    }
    if (credNewPassword.length > 0 && credNewPassword !== credConfirmPassword) {
      setCredError('New password and confirmation do not match.');
      return;
    }

    setCredBusy(true);
    try {
      const response = await updateAdminCredentialsOnBackend(authToken, {
        currentPassword: credCurrentPassword,
        newEmail: credNewEmail.trim(),
        newPassword: credNewPassword || undefined,
      });
      setAuthToken(response.token);
      setAdminEmail(response.session.email);
      setEmailInput(response.session.email);
      setCredNewEmail(response.session.email);
      setCredCurrentPassword('');
      setCredNewPassword('');
      setCredConfirmPassword('');
      setAuthStatus((prev) =>
        prev ? { ...prev, adminEmail: response.session.email } : prev
      );
      setCredSuccess(response.message || 'Admin login details updated.');
      notifySaved('Login credentials updated');
    } catch (err) {
      setCredError(err instanceof Error ? err.message : 'Unable to update credentials.');
    } finally {
      setCredBusy(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      await logoutAdminAccount(authToken);
    }
    setAuthToken(null);
    setPasswordInput('');
    setConfirmPasswordInput('');
    setCredCurrentPassword('');
    setCredNewPassword('');
    setCredConfirmPassword('');
    setCredError('');
    setCredSuccess('');
  };

  const handleResetDefaults = async () => {
    if (!authToken) return;
    try {
      const res = await resetPortfolioOnBackend(authToken);
      onChangeData({ ...res.portfolio, messages: res.messages });
      setMessages(res.messages);
      notifySaved('Restored defaults on server');
    } catch (err) {
      notifySaved(err instanceof Error ? err.message : 'Reset failed');
    }
  };

  const handleToggleMessageRead = async (msg: ContactMessage) => {
    if (!authToken) return;
    try {
      const res = await updateMessageReadOnBackend(authToken, msg.id, !msg.read);
      setMessages(res.messages);
      onChangeData({ ...data, messages: res.messages });
      notifySaved(msg.read ? 'Marked unread' : 'Marked read');
    } catch (err) {
      notifySaved(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!authToken) return;
    try {
      const res = await deleteMessageOnBackend(authToken, id);
      setMessages(res.messages);
      onChangeData({ ...data, messages: res.messages });
      notifySaved('Message deleted');
    } catch (err) {
      notifySaved(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleImageFileUpload = async (
    file: File | undefined,
    onLoadDataUrl: (dataUrl: string) => void
  ) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notifySaved('Please select an image file (PNG, JPG, WebP)');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      notifySaved('Image too large (max 15 MB)');
      return;
    }
    setUploadingImage(true);
    try {
      const optimizedDataUrl = await optimizeImageFile(file);
      onLoadDataUrl(optimizedDataUrl);
    } catch (err) {
      notifySaved(err instanceof Error ? err.message : 'Failed to process image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddProject = () => {
    const nextIdx = String(data.projects.length + 1).padStart(2, '0');
    const newProj: ProjectItem = {
      id: `proj-${Date.now()}`,
      indexLabel: nextIdx,
      title: 'NEW FULL-STACK APP',
      subtitle: 'React.js · Node.js · PostgreSQL',
      category: 'Full Stack',
      year: '2026',
      imageUrl: DEFAULT_PORTFOLIO_DATA.projects[0].imageUrl,
      description: 'Describe the architecture, REST APIs, database design, and impact of this build.',
      highlights: ['Responsive frontend with Tailwind CSS', 'RESTful Express.js backend with validation'],
      techStack: ['React.js', 'Node.js', 'Express.js', 'PostgreSQL'],
      liveUrl: 'https://demo.shivamyadav.dev',
      githubUrl: 'https://github.com/shivamyadav-dev',
      metrics: [
        { label: 'Latency', value: '22 ms' },
        { label: 'Coverage', value: '94%' },
        { label: 'Role Tiers', value: '3' },
      ],
      endpoints: [
        { method: 'GET', path: '/api/v1/health', description: 'Service status check', status: 200, latencyMs: 12 },
      ],
      previewType: 'rbac',
    };
    commit({ ...data, projects: [...data.projects, newProj] }, 'Project added');
    setEditingProjectId(newProj.id);
  };

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    commit({ ...data, projects: data.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  };

  const deleteProject = (id: string) => {
    const filtered = data.projects
      .filter((p) => p.id !== id)
      .map((p, i) => ({ ...p, indexLabel: String(i + 1).padStart(2, '0') }));
    commit({ ...data, projects: filtered }, 'Project deleted');
    if (editingProjectId === id) setEditingProjectId(null);
  };

  const unreadCount = messages.filter((m) => !m.read).length;
  const totalSkills = data.skillGroups.reduce((acc, g) => acc + g.items.length, 0);
  const isFirstRunSetup = Boolean(authStatus && !authStatus.initialized);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Admin Panel"
    >
      <div className="w-full max-w-6xl h-[92vh] bg-[#0b0b0e] border border-[#27272f] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3.5 border-b border-[#222229] bg-[#101014]">
          <div className="flex items-center gap-3 min-w-0">
            <Shield className="w-5 h-5 text-[#C81D25] shrink-0" />
            <div className="min-w-0">
              <div className="font-display text-lg tracking-wide text-white truncate">PORTFOLIO ADMIN PANEL</div>
              <div className="text-xs text-zinc-400 truncate">
                {authenticated ? `Signed in as ${adminEmail}` : 'Private Admin Login'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            {uploadingImage && (
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-300 font-mono-code">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C81D25]" />
                Processing photo...
              </span>
            )}
            {savedNotice && !uploadingImage && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-zinc-200 font-mono-code">
                <Check className="w-3.5 h-3.5 text-[#C81D25]" />
                {savedNotice}
              </span>
            )}
            {authenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-[#1a1a21] hover:bg-[#24242d] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Panel"
              className="p-2 text-zinc-400 hover:text-white bg-[#1a1a21] hover:bg-[#C81D25] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!authenticated ? (
          <div className="flex-1 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            {statusLoading ? (
              <div className="flex items-center gap-2.5 text-xs font-mono-code text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin text-[#C81D25]" />
                Connecting to Backend...
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="w-full max-w-md bg-[#111115] border border-[#24242c] p-6 sm:p-8 space-y-5">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs text-[#C81D25] font-medium">
                    <Lock className="w-3.5 h-3.5" />
                    {isFirstRunSetup ? 'First-Time Admin Setup' : 'Admin Authentication'}
                  </div>
                  <h2 className="font-display text-2xl text-white tracking-tight">
                    {isFirstRunSetup ? 'SET ADMIN LOGIN' : 'ADMIN LOGIN'}
                  </h2>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {isFirstRunSetup
                      ? 'Create your admin email and password once to manage your portfolio, photos, projects, and inbox.'
                      : 'Sign in with your admin email and password to manage photos, profile details, projects, skills, and account settings.'}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label htmlFor="admin-email" className="block text-xs text-zinc-400 mb-1">Admin Email</label>
                    <input
                      id="admin-email"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#09090c] border border-[#26262f] text-white focus:outline-none focus:border-[#C81D25]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-password" className="block text-xs text-zinc-400 mb-1">
                      {isFirstRunSetup ? 'Create Password (min 6 chars)' : 'Password'}
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      required
                      minLength={6}
                      placeholder={isFirstRunSetup ? 'Choose a strong password...' : 'Enter your password...'}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#09090c] border border-[#26262f] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#C81D25]"
                    />
                  </div>
                  {isFirstRunSetup && (
                    <div>
                      <label htmlFor="admin-password-confirm" className="block text-xs text-zinc-400 mb-1">
                        Confirm Password
                      </label>
                      <input
                        id="admin-password-confirm"
                        type="password"
                        required
                        minLength={6}
                        placeholder="Re-enter your password..."
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm bg-[#09090c] border border-[#26262f] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#C81D25]"
                      />
                    </div>
                  )}
                </div>

                {authError && <p className="text-xs text-[#E11D48]">{authError}</p>}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 text-sm font-semibold bg-[#C81D25] hover:bg-[#a9161d] disabled:opacity-60 text-white transition-colors cursor-pointer"
                >
                  {authBusy
                    ? 'Verifying...'
                    : isFirstRunSetup
                      ? 'Save Login & Open Admin Panel'
                      : 'Login to Admin Panel'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col md:flex-row min-h-0">
            <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r border-[#222229] bg-[#0e0e12] p-2.5 sm:p-3 flex md:flex-col gap-1 overflow-x-auto shrink-0">
              {(
                [
                  ['overview', 'Overview', LayoutDashboard],
                  ['profile', 'Profile & Photos', User],
                  ['projects', `Projects (${data.projects.length})`, FolderKanban],
                  ['skills', `Skills (${totalSkills})`, Wrench],
                  ['process', 'Process & Links', GitBranch],
                  ['messages', `Inbox (${unreadCount})`, Mail],
                  ['security', 'Email & Password', KeyRound],
                ] as const
              ).map(([tabId, label, Icon]) => (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => setActiveTab(tabId)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tabId ? 'bg-[#C81D25] text-white' : 'text-zinc-400 hover:text-white hover:bg-[#17171d]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </aside>

            <main className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-6">
              {savedNotice && (
                <div className="sm:hidden inline-flex items-center gap-1.5 text-xs text-zinc-200 font-mono-code bg-[#14141a] border border-[#26262f] px-3 py-1.5">
                  <Check className="w-3.5 h-3.5 text-[#C81D25]" />
                  {savedNotice}
                </div>
              )}

              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-2xl text-white">PORTFOLIO OVERVIEW</h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Manage your hero photo, project covers, profile text, skills, contact inbox, and admin login details.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {[
                      { label: 'Featured Projects', value: String(data.projects.length) },
                      { label: 'Listed Skills', value: String(totalSkills) },
                      { label: 'Unread Messages', value: String(unreadCount) },
                      {
                        label: '3D Scan Mode',
                        value:
                          data.maskConfig.behavior === 'spotlight'
                            ? 'Cursor Lens'
                            : data.maskConfig.behavior === 'sweep'
                              ? 'Laser Sweep'
                              : 'Scratch',
                      },
                    ].map((stat) => (
                      <div key={stat.label} className="p-4 bg-[#111116] border border-[#222229]">
                        <div className="text-xs text-zinc-400">{stat.label}</div>
                        <div className="font-mono-code text-xl sm:text-2xl font-semibold text-white mt-1.5">{stat.value}</div>
                      </div>
                    ))}
                  </div>
                  <div className="p-5 bg-[#111116] border border-[#222229] space-y-4">
                    <h4 className="text-sm font-semibold text-white">Quick Actions</h4>
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab('profile')}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#C81D25] hover:bg-[#a9161d] text-white transition-colors cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        Update Photo &amp; Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('projects')}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1b1b22] hover:bg-[#272731] text-white transition-colors cursor-pointer"
                      >
                        <FolderKanban className="w-3.5 h-3.5 text-[#C81D25]" />
                        Edit Projects &amp; Images
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('security')}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1b1b22] hover:bg-[#272731] text-white transition-colors cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-[#C81D25]" />
                        Change Email &amp; Password
                      </button>
                      <button
                        type="button"
                        onClick={handleResetDefaults}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#221113] hover:bg-[#C81D25] text-white transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Defaults
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-2xl text-white">PROFILE &amp; PHOTOS</h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Upload or update your main portrait photo, robot mask overlay, hero text, and scanner settings.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Full Name</label>
                        <input
                          type="text"
                          value={data.profile.name}
                          onChange={(e) => commit({ ...data, profile: { ...data.profile, name: e.target.value } })}
                          className="w-full px-3 py-2 text-sm bg-[#111116] border border-[#26262f] text-white focus:outline-none focus:border-[#C81D25]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Primary Role Title</label>
                          <input
                            type="text"
                            value={data.profile.role}
                            onChange={(e) => commit({ ...data, profile: { ...data.profile, role: e.target.value } })}
                            className="w-full px-3 py-2 text-sm bg-[#111116] border border-[#26262f] text-white focus:outline-none focus:border-[#C81D25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Top Sub-Tagline</label>
                          <input
                            type="text"
                            value={data.profile.topTagline}
                            onChange={(e) => commit({ ...data, profile: { ...data.profile, topTagline: e.target.value } })}
                            className="w-full px-3 py-2 text-sm bg-[#111116] border border-[#26262f] text-white focus:outline-none focus:border-[#C81D25]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-400 mb-1">Hero Bio</label>
                        <textarea
                          rows={3}
                          value={data.profile.bio}
                          onChange={(e) => commit({ ...data, profile: { ...data.profile, bio: e.target.value } })}
                          className="w-full px-3 py-2 text-sm bg-[#111116] border border-[#26262f] text-white focus:outline-none focus:border-[#C81D25]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Location</label>
                          <input
                            type="text"
                            value={data.profile.location}
                            onChange={(e) => commit({ ...data, profile: { ...data.profile, location: e.target.value } })}
                            className="w-full px-3 py-2 text-sm bg-[#111116] border border-[#26262f] text-white focus:outline-none focus:border-[#C81D25]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-400 mb-1">Availability Label</label>
                          <input
                            type="text"
                            value={data.profile.availabilityText}
                            onChange={(e) => commit({ ...data, profile: { ...data.profile, availabilityText: e.target.value } })}
                            className="w-full px-3 py-2 text-sm bg-[#111116] border border-[#26262f] text-white focus:outline-none focus:border-[#C81D25]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-[#111116] border border-[#222229] space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-20 h-24 bg-[#070709] border border-[#2b2b34] shrink-0 overflow-hidden flex items-end justify-center">
                          <img
                            src={data.profile.portraitUrl}
                            alt="Hero portrait preview"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain object-bottom"
                          />
                        </div>
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="text-xs font-semibold text-white">Main Hero Photo</div>
                          <input
                            type="text"
                            value={data.profile.portraitUrl}
                            onChange={(e) => commit({ ...data, profile: { ...data.profile, portraitUrl: e.target.value } })}
                            placeholder="/images/shivam-headshot.png or image URL"
                            className="w-full px-2.5 py-1.5 text-xs bg-[#09090c] border border-[#26262f] text-zinc-200 focus:outline-none focus:border-[#C81D25]"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#C81D25] hover:bg-[#a9161d] text-white cursor-pointer transition-colors">
                              <ImageIcon className="w-3.5 h-3.5" />
                              Upload Photo
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  void handleImageFileUpload(f, (url) =>
                                    commit({ ...data, profile: { ...data.profile, portraitUrl: url } }, 'Hero photo updated')
                                  );
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                commit(
                                  { ...data, profile: { ...data.profile, portraitUrl: DEFAULT_PORTFOLIO_DATA.profile.portraitUrl } },
                                  'Default portrait restored'
                                )
                              }
                              className="px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white bg-[#1a1a22] hover:bg-[#262632] cursor-pointer"
                            >
                              Restore Default
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-4 pt-3.5 border-t border-[#222229]">
                        <div className="w-20 h-20 bg-[#070709] border border-[#C81D25]/60 shrink-0 overflow-hidden">
                          <img
                            src={data.profile.robotMaskUrl}
                            alt="Robot mask overlay preview"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="text-xs font-semibold text-white">Scanner Overlay Image</div>
                          <input
                            type="text"
                            value={data.profile.robotMaskUrl}
                            onChange={(e) => commit({ ...data, profile: { ...data.profile, robotMaskUrl: e.target.value } })}
                            placeholder="/images/shivam-robot-mask.jpg or image URL"
                            className="w-full px-2.5 py-1.5 text-xs bg-[#09090c] border border-[#26262f] text-zinc-200 focus:outline-none focus:border-[#C81D25]"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#1d1d24] hover:bg-[#C81D25] text-white cursor-pointer transition-colors">
                              <ImageIcon className="w-3.5 h-3.5" />
                              Upload Overlay
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = '';
                                  void handleImageFileUpload(f, (url) =>
                                    commit({ ...data, profile: { ...data.profile, robotMaskUrl: url } }, 'Overlay image updated')
                                  );
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                commit(
                                  { ...data, profile: { ...data.profile, robotMaskUrl: DEFAULT_PORTFOLIO_DATA.profile.robotMaskUrl } },
                                  'Default overlay restored'
                                )
                              }
                              className="px-2.5 py-1.5 text-xs text-zinc-300 hover:text-white bg-[#1a1a22] hover:bg-[#262632] cursor-pointer"
                            >
                              Restore Default
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#222229] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-zinc-300">Armor Style</span>
                          <div className="flex items-center gap-1">
                            {(
                              [
                                ['crimson-contour', 'Cyber Red'],
                                ['obsidian-wireframe', 'Titanium'],
                                ['noir-veil', 'Thermal'],
                              ] as [MaskStyle, string][]
                            ).map(([id, label]) => (
                              <button
                                key={id}
                                type="button"
                                onClick={() => commit({ ...data, maskConfig: { ...data.maskConfig, style: id } })}
                                className={`px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                  data.maskConfig.style === id ? 'bg-[#C81D25] text-white' : 'bg-[#1a1a22] text-zinc-400 hover:text-white'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-zinc-300">Scanner Mode</span>
                          <div className="flex items-center gap-1">
                            {(
                              [
                                ['spotlight', 'Cursor Lens'],
                                ['sweep', 'Laser Sweep'],
                                ['scratch', 'Scratch'],
                              ] as [MaskBehavior, string][]
                            ).map(([id, label]) => (
                              <button
                                key={id}
                                type="button"
                                onClick={() => commit({ ...data, maskConfig: { ...data.maskConfig, behavior: id } })}
                                className={`px-2.5 py-1 text-xs font-medium cursor-pointer ${
                                  data.maskConfig.behavior === id ? 'bg-[#C81D25] text-white' : 'bg-[#1a1a22] text-zinc-400 hover:text-white'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label className="text-xs text-zinc-300">Scanner Lens Radius ({data.maskConfig.brushRadius}px)</label>
                          <input
                            type="range"
                            min={52}
                            max={150}
                            value={data.maskConfig.brushRadius}
                            onChange={(e) => commit({ ...data, maskConfig: { ...data.maskConfig, brushRadius: Number(e.target.value) } })}
                            className="w-40 accent-[#C81D25]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl text-white">SELECTED PROJECTS</h3>
                      <p className="text-xs text-zinc-400 mt-0.5">Add, edit, or change cover images for your portfolio projects.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddProject}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#C81D25] hover:bg-[#a9161d] text-white transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Project
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.projects.map((proj) => {
                      const isExpanded = editingProjectId === proj.id;
                      return (
                        <div key={proj.id} className="bg-[#111116] border border-[#222229]">
                          <div className="flex items-center justify-between gap-3 p-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <img src={proj.imageUrl} alt={proj.title} referrerPolicy="no-referrer" className="w-16 h-12 object-cover border border-[#282832] shrink-0" />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-white truncate">
                                  <span className="font-mono-code text-[#C81D25] mr-2">{proj.indexLabel}</span>
                                  {proj.title}
                                </div>
                                <div className="text-xs text-zinc-400 truncate">{proj.subtitle} · {proj.category}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setEditingProjectId(isExpanded ? null : proj.id)}
                                className="px-3 py-1.5 text-xs font-medium bg-[#1a1a22] hover:bg-[#262632] text-zinc-200 cursor-pointer"
                              >
                                {isExpanded ? 'Done' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProject(proj.id)}
                                aria-label={`Delete ${proj.title}`}
                                className="p-1.5 text-zinc-400 hover:text-white hover:bg-[#C81D25] transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="p-4 border-t border-[#1e1e26] grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs text-zinc-400 mb-1">Project Title</label>
                                <input type="text" value={proj.title} onChange={(e) => updateProject(proj.id, { title: e.target.value })} className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                              </div>
                              <div>
                                <label className="block text-xs text-zinc-400 mb-1">Subtitle</label>
                                <input type="text" value={proj.subtitle} onChange={(e) => updateProject(proj.id, { subtitle: e.target.value })} className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                              </div>
                              <div>
                                <label className="block text-xs text-zinc-400 mb-1">Category</label>
                                <select
                                  value={proj.category}
                                  onChange={(e) => updateProject(proj.id, { category: e.target.value as ProjectItem['category'] })}
                                  className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white"
                                >
                                  <option value="Full Stack">Full Stack</option>
                                  <option value="Backend & API">Backend &amp; API</option>
                                  <option value="Security & RBAC">Security &amp; RBAC</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs text-zinc-400 mb-1">Tech Stack (comma separated)</label>
                                <input
                                  type="text"
                                  value={proj.techStack.join(', ')}
                                  onChange={(e) => updateProject(proj.id, { techStack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
                                  className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white"
                                />
                              </div>
                              <div className="md:col-span-2">
                                <label className="block text-xs text-zinc-400 mb-1">Description</label>
                                <textarea rows={2} value={proj.description} onChange={(e) => updateProject(proj.id, { description: e.target.value })} className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                              </div>
                              <div>
                                <label className="block text-xs text-zinc-400 mb-1">Live Demo URL</label>
                                <input type="text" value={proj.liveUrl} onChange={(e) => updateProject(proj.id, { liveUrl: e.target.value })} className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                              </div>
                              <div>
                                <label className="block text-xs text-zinc-400 mb-1">GitHub URL</label>
                                <input type="text" value={proj.githubUrl} onChange={(e) => updateProject(proj.id, { githubUrl: e.target.value })} className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                              </div>
                              <div className="md:col-span-2 space-y-2">
                                <label className="block text-xs text-zinc-400">Project Cover Image</label>
                                <div className="flex flex-wrap items-center gap-3">
                                  <img
                                    src={proj.imageUrl}
                                    alt={`${proj.title} cover preview`}
                                    referrerPolicy="no-referrer"
                                    className="w-24 h-14 object-cover border border-[#282832] bg-[#070709] shrink-0"
                                  />
                                  <input
                                    type="text"
                                    value={proj.imageUrl}
                                    onChange={(e) => updateProject(proj.id, { imageUrl: e.target.value })}
                                    className="flex-1 min-w-[180px] px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white"
                                  />
                                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#C81D25] hover:bg-[#a9161d] text-white cursor-pointer transition-colors">
                                    <ImageIcon className="w-3.5 h-3.5" />
                                    Upload Image
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        e.target.value = '';
                                        void handleImageFileUpload(f, (url) => {
                                          updateProject(proj.id, { imageUrl: url });
                                          notifySaved('Project image updated');
                                        });
                                      }}
                                    />
                                  </label>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-2xl text-white">SKILLS &amp; EDUCATION</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Manage your full-stack skills and education entries.</p>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {data.skillGroups.map((group) => (
                      <div key={group.id} className="p-4 bg-[#111116] border border-[#222229] space-y-3">
                        <div className="text-xs font-semibold text-[#C81D25] tracking-wide">{group.category}</div>
                        <div className="flex flex-wrap gap-2">
                          {group.items.map((skill) => (
                            <span key={skill} className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-[#18181f] border border-[#272731] text-zinc-200">
                              {skill}
                              <button
                                type="button"
                                onClick={() =>
                                  commit(
                                    { ...data, skillGroups: data.skillGroups.map((g) => (g.id === group.id ? { ...g, items: g.items.filter((i) => i !== skill) } : g)) },
                                    'Skill removed'
                                  )
                                }
                                className="text-zinc-500 hover:text-[#C81D25] cursor-pointer"
                                aria-label={`Remove ${skill}`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder={`Add ${group.category} skill...`}
                            value={newSkillInputs[group.id] ?? ''}
                            onChange={(e) => setNewSkillInputs((prev) => ({ ...prev, [group.id]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const val = (newSkillInputs[group.id] ?? '').trim();
                                if (!val) return;
                                commit({ ...data, skillGroups: data.skillGroups.map((g) => (g.id === group.id ? { ...g, items: [...g.items, val] } : g)) }, 'Skill added');
                                setNewSkillInputs((prev) => ({ ...prev, [group.id]: '' }));
                              }
                            }}
                            className="flex-1 px-2.5 py-1.5 text-xs bg-[#09090c] border border-[#26262f] text-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const val = (newSkillInputs[group.id] ?? '').trim();
                              if (!val) return;
                              commit({ ...data, skillGroups: data.skillGroups.map((g) => (g.id === group.id ? { ...g, items: [...g.items, val] } : g)) }, 'Skill added');
                              setNewSkillInputs((prev) => ({ ...prev, [group.id]: '' }));
                            }}
                            className="px-3 py-1.5 text-xs font-medium bg-[#C81D25] text-white cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#222229]">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-white">Education Entries</h4>
                      <button
                        type="button"
                        onClick={() =>
                          commit(
                            { ...data, education: [...data.education, { id: `edu-${Date.now()}`, title: 'New Certification / Degree', period: '2026', details: 'Key coursework and engineering focus' }] },
                            'Education added'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#1a1a22] hover:bg-[#C81D25] text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Entry
                      </button>
                    </div>
                    {data.education.map((edu) => (
                      <div key={edu.id} className="p-4 bg-[#111116] border border-[#222229] grid grid-cols-1 md:grid-cols-12 gap-3">
                        <input type="text" value={edu.title} onChange={(e) => commit({ ...data, education: data.education.map((x) => (x.id === edu.id ? { ...x, title: e.target.value } : x)) })} className="md:col-span-7 px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                        <input type="text" value={edu.period} onChange={(e) => commit({ ...data, education: data.education.map((x) => (x.id === edu.id ? { ...x, period: e.target.value } : x)) })} className="md:col-span-4 px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white font-mono-code" />
                        <button type="button" onClick={() => commit({ ...data, education: data.education.filter((x) => x.id !== edu.id) }, 'Education removed')} className="md:col-span-1 flex items-center justify-center p-2 text-zinc-400 hover:text-white hover:bg-[#C81D25] cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <input type="text" value={edu.details} onChange={(e) => commit({ ...data, education: data.education.map((x) => (x.id === edu.id ? { ...x, details: e.target.value } : x)) })} className="md:col-span-12 px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-zinc-300" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'process' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-2xl text-white">WORK PROCESS, QUOTE &amp; LINKS</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Customize your 6-step engineering workflow, quote panel, and contact links.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {data.workProcess.map((step, i) => (
                      <div key={step.id} className="p-3.5 bg-[#111116] border border-[#222229] space-y-2">
                        <div className="text-xs font-mono-code text-[#C81D25]">Step 0{i + 1}</div>
                        <input type="text" value={step.title} onChange={(e) => commit({ ...data, workProcess: data.workProcess.map((s) => (s.id === step.id ? { ...s, title: e.target.value } : s)) })} className="w-full px-2.5 py-1.5 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                        <input type="text" value={step.subtitle} onChange={(e) => commit({ ...data, workProcess: data.workProcess.map((s) => (s.id === step.id ? { ...s, subtitle: e.target.value } : s)) })} className="w-full px-2.5 py-1.5 text-xs bg-[#09090c] border border-[#26262f] text-zinc-300" />
                      </div>
                    ))}
                  </div>
                  <div className="p-4 bg-[#111116] border border-[#222229] grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-xs text-zinc-400 mb-1">Editorial Quote Copy</label>
                      <input type="text" value={data.profile.quoteText} onChange={(e) => commit({ ...data, profile: { ...data.profile, quoteText: e.target.value } })} className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1">Signature Name</label>
                      <input type="text" value={data.profile.signatureText} onChange={(e) => commit({ ...data, profile: { ...data.profile, signatureText: e.target.value } })} className="w-full px-3 py-2 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-white">Footer Contact Links</h4>
                    {data.contactLinks.map((link) => (
                      <div key={link.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 p-3 bg-[#111116] border border-[#222229]">
                        <input type="text" value={link.label} onChange={(e) => commit({ ...data, contactLinks: data.contactLinks.map((l) => (l.id === link.id ? { ...l, label: e.target.value } : l)) })} className="md:col-span-3 px-2.5 py-1.5 text-xs bg-[#09090c] border border-[#26262f] text-white" />
                        <input type="text" value={link.value} onChange={(e) => commit({ ...data, contactLinks: data.contactLinks.map((l) => (l.id === link.id ? { ...l, value: e.target.value } : l)) })} className="md:col-span-5 px-2.5 py-1.5 text-xs bg-[#09090c] border border-[#26262f] text-zinc-200" />
                        <input type="text" value={link.href} onChange={(e) => commit({ ...data, contactLinks: data.contactLinks.map((l) => (l.id === link.id ? { ...l, href: e.target.value } : l)) })} className="md:col-span-4 px-2.5 py-1.5 text-xs bg-[#09090c] border border-[#26262f] text-zinc-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'messages' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="font-display text-2xl text-white">CONTACT INBOX</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Messages submitted from your portfolio contact form.</p>
                  </div>
                  {messages.length === 0 ? (
                    <div className="p-8 bg-[#111116] border border-[#222229] text-center text-xs text-zinc-400">
                      No messages yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.map((msg) => (
                        <div key={msg.id} className={`p-4 border transition-colors ${msg.read ? 'bg-[#101014] border-[#202028]' : 'bg-[#161012] border-[#6b1b22]'}`}>
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                                <span>{msg.subject}</span>
                                {!msg.read && <span className="text-[11px] font-mono-code text-[#C81D25]">Unread</span>}
                              </div>
                              <div className="text-xs text-zinc-400 mt-0.5">
                                {msg.name} · {msg.email} · <span className="font-mono-code">{new Date(msg.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleMessageRead(msg)}
                                className="px-2.5 py-1 text-xs bg-[#1b1b22] hover:bg-[#272731] text-zinc-200 cursor-pointer"
                              >
                                {msg.read ? 'Mark Unread' : 'Mark Read'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMessage(msg.id)}
                                className="p-1.5 text-zinc-400 hover:text-white hover:bg-[#C81D25] cursor-pointer"
                                aria-label="Delete message"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-zinc-300 leading-relaxed mt-3">{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-6 max-w-xl">
                  <div>
                    <h3 className="font-display text-2xl text-white">CHANGE EMAIL &amp; PASSWORD</h3>
                    <p className="text-xs text-zinc-400 mt-1">
                      Update your admin login email or password. Enter your current password to confirm the change.
                    </p>
                  </div>

                  <form onSubmit={handleUpdateCredentials} className="p-5 sm:p-6 bg-[#111116] border border-[#222229] space-y-4">
                    <div>
                      <label htmlFor="cred-email" className="block text-xs text-zinc-400 mb-1">
                        Admin Email
                      </label>
                      <input
                        id="cred-email"
                        type="email"
                        required
                        value={credNewEmail}
                        onChange={(e) => setCredNewEmail(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#09090c] border border-[#26262f] text-white focus:outline-none focus:border-[#C81D25]"
                      />
                    </div>

                    <div className="pt-2 border-t border-[#1f1f27] space-y-3">
                      <div>
                        <label htmlFor="cred-new-password" className="block text-xs text-zinc-400 mb-1">
                          New Password (optional — leave blank to keep current password)
                        </label>
                        <input
                          id="cred-new-password"
                          type="password"
                          minLength={6}
                          placeholder="Enter new password (min 6 chars)..."
                          value={credNewPassword}
                          onChange={(e) => setCredNewPassword(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#09090c] border border-[#26262f] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#C81D25]"
                        />
                      </div>

                      {credNewPassword.length > 0 && (
                        <div>
                          <label htmlFor="cred-confirm-password" className="block text-xs text-zinc-400 mb-1">
                            Confirm New Password
                          </label>
                          <input
                            id="cred-confirm-password"
                            type="password"
                            required
                            minLength={6}
                            placeholder="Re-enter new password..."
                            value={credConfirmPassword}
                            onChange={(e) => setCredConfirmPassword(e.target.value)}
                            className="w-full px-3 py-2 text-sm bg-[#09090c] border border-[#26262f] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#C81D25]"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#1f1f27]">
                      <label htmlFor="cred-current-password" className="block text-xs text-zinc-300 font-medium mb-1">
                        Current Password (required to save changes)
                      </label>
                      <input
                        id="cred-current-password"
                        type="password"
                        required
                        placeholder="Enter your current password..."
                        value={credCurrentPassword}
                        onChange={(e) => setCredCurrentPassword(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#09090c] border border-[#26262f] text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#C81D25]"
                      />
                    </div>

                    {credError && <p className="text-xs text-[#E11D48]">{credError}</p>}
                    {credSuccess && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-zinc-100">
                        <Check className="w-4 h-4 text-[#C81D25]" />
                        {credSuccess}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={credBusy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#C81D25] hover:bg-[#a9161d] disabled:opacity-60 text-white transition-colors cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      {credBusy ? 'Updating...' : 'Save Email & Password'}
                    </button>
                  </form>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
}
