import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AIChatbot from './components/AIChatbot';
import SOSModule from './components/SOSModule';
import MapModule from './components/MapModule';
import LandingPage from './pages/LandingPage';
import AuthForm from './pages/AuthForm';
import DashboardOverview from './pages/DashboardOverview';
import ComplaintsModule from './pages/ComplaintsModule';
import { apiRequest } from './api';

const DEPT_LABELS = {
  garbage: 'Sanitation & Waste',
  road: 'Roads & Highways',
  traffic: 'Traffic & Parking',
  water: 'Water Leakage / Sewage',
  light: 'Street Lighting',
};

function normalizeComplaint(c) {
  return {
    ...c,
    citizenName: c.citizenId?.name || c.citizenName || 'Citizen',
    citizenPhone: c.citizenId?.phone || c.citizenPhone || '',
    officerName: c.officerId?.name || c.officerName || '',
    departmentName: c.departmentId?.name || c.departmentName || c.category,
  };
}

const normalizePath = (p) => (p || '').trim().replace(/\/+$/, '').toLowerCase();
const ADMIN_PATH = normalizePath(
  import.meta.env.VITE_ADMIN_PATH || (import.meta.env.DEV ? '/admin' : '')
);
const OFFICER_PATH = normalizePath(
  import.meta.env.VITE_OFFICER_PATH || (import.meta.env.DEV ? '/officer' : '')
);

function getPortalRole(pathname) {
  const normalized = normalizePath(pathname);
  if (ADMIN_PATH && normalized === ADMIN_PATH) return 'admin';
  if (OFFICER_PATH && normalized === OFFICER_PATH) return 'officer';
  return 'citizen';
}

const SESSION_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes

function isSessionExpired() {
  const lastActive = Number(localStorage.getItem('sc_last_active') || 0);
  return !lastActive || Date.now() - lastActive > SESSION_TIMEOUT_MS;
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const portalRole = getPortalRole(pathname);

  const [user, setUser] = useState(() => {
    if (isSessionExpired()) {
      localStorage.removeItem('sc_user');
      localStorage.removeItem('sc_token');
      localStorage.removeItem('sc_last_active');
      return null;
    }
    const saved = localStorage.getItem('sc_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() =>
    isSessionExpired() ? '' : localStorage.getItem('sc_token') || ''
  );
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [authMode, setAuthMode] = useState(() => (portalRole === 'citizen' ? 'landing' : 'login'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    const handlePopState = () => {
      const nextPath = window.location.pathname;
      setPathname(nextPath);
      setAuthMode(getPortalRole(nextPath) === 'citizen' ? 'landing' : 'login');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (user && token) {
      localStorage.setItem('sc_user', JSON.stringify(user));
      localStorage.setItem('sc_token', token);
      if (!localStorage.getItem('sc_last_active')) {
        localStorage.setItem('sc_last_active', String(Date.now()));
      }
    } else {
      localStorage.removeItem('sc_user');
      localStorage.removeItem('sc_token');
      localStorage.removeItem('sc_last_active');
    }
  }, [user, token]);

  useEffect(() => {
    if (!user || !token) return;

    let lastWrite = Date.now();
    const touchActivity = () => {
      const now = Date.now();
      if (now - lastWrite > 10000) {
        lastWrite = now;
        localStorage.setItem('sc_last_active', String(now));
      }
    };

    const events = ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, touchActivity, { passive: true }));

    const timer = setInterval(() => {
      if (isSessionExpired()) {
        setUser(null);
        setToken('');
        setComplaints([]);
        setDepartments([]);
        setApiError('');
        setAuthMode(portalRole === 'citizen' ? 'landing' : 'login');
      }
    }, 30000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, touchActivity));
      clearInterval(timer);
    };
  }, [user, token, portalRole]);

  const loadData = useCallback(async (activeToken) => {
    if (!activeToken) return;
    try {
      const [compRes, deptRes] = await Promise.all([
        apiRequest('/complaints', { token: activeToken }),
        apiRequest('/departments', { token: activeToken }),
      ]);
      setComplaints((compRes.complaints || []).map(normalizeComplaint));
      setDepartments(
        (deptRes.departments || []).map((d) => ({
          ...d,
          label: DEPT_LABELS[d.name] || d.name,
        }))
      );
      setApiError('');
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        setToken('');
        setComplaints([]);
        setDepartments([]);
        setApiError('');
        setAuthMode(portalRole === 'citizen' ? 'landing' : 'login');
        return;
      }
      setApiError(err.message);
    }
  }, [portalRole]);

  useEffect(() => {
    if (token) {
      loadData(token);
    }
  }, [token, loadData]);

  const handleLogin = async (email, password) => {
    setApiError('');
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      const accountRole = data.user?.role;
      if (accountRole !== portalRole) {
        apiRequest('/auth/logout', { method: 'POST', token: data.token }).catch(() => {});
        const portalLabel =
          portalRole === 'admin'
            ? 'administrator'
            : portalRole === 'officer'
            ? 'officer'
            : 'citizen';
        const msg = `This portal is restricted to ${portalLabel} accounts.`;
        setApiError(msg);
        alert(msg);
        return;
      }
      localStorage.setItem('sc_last_active', String(Date.now()));
      setUser(data.user);
      setToken(data.token);
      setActiveTab('dashboard');
    } catch (err) {
      setApiError(err.message);
      alert(err.message);
    }
  };

  const handleRegister = async (name, email, password, role, phone) => {
    setApiError('');
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: { name, email, password, role: role || 'citizen', phone: phone || '' },
      });
      localStorage.setItem('sc_last_active', String(Date.now()));
      setUser(data.user);
      setToken(data.token);
      setActiveTab('dashboard');
    } catch (err) {
      setApiError(err.message);
      alert(err.message);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) {
        await apiRequest('/auth/logout', { method: 'POST', token });
      }
    } catch {
      // Ignore logout error and clear local state anyway
    }
    setUser(null);
    setToken('');
    setComplaints([]);
    setDepartments([]);
    setAuthMode(portalRole === 'citizen' ? 'landing' : 'login');
  };

  const addComplaint = async (newComplaint) => {
    try {
      const data = await apiRequest('/complaints', {
        method: 'POST',
        token,
        body: newComplaint,
      });
      setComplaints((prev) => [normalizeComplaint(data.complaint), ...prev]);
    } catch (err) {
      alert(err.message);
    }
  };

  const assignComplaint = async (id, deptName, _officerName, priority) => {
    try {
      const dept = departments.find((d) => d.name === deptName);
      const data = await apiRequest(`/complaints/${id}/assign`, {
        method: 'PATCH',
        token,
        body: {
          departmentId: dept ? dept.id : null,
          priority: priority || undefined,
        },
      });
      const updated = normalizeComplaint(data.complaint);
      setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err) {
      alert(err.message);
    }
  };

  const resolveComplaint = async (id, notes, image) => {
    try {
      const data = await apiRequest(`/complaints/${id}/status`, {
        method: 'PATCH',
        token,
        body: {
          status: 'resolved',
          completionNotes: notes,
          completionImageUrl: image || '',
        },
      });
      const updated = normalizeComplaint(data.complaint);
      setComplaints((prev) => prev.map((c) => (c.id === id ? updated : c)));
    } catch (err) {
      alert(err.message);
    }
  };

  const canAccessCurrentPortal = Boolean(user) && user.role === portalRole;

  if (!canAccessCurrentPortal) {
    return (
      <div className="min-h-screen bg-[#141C19] bg-grid text-slate-100 flex flex-col justify-between relative overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-gradient-to-br from-orange-500/45 to-transparent blur-[70px] pointer-events-none z-0 animate-liquid" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-gradient-to-tr from-emerald-600/35 to-transparent blur-[70px] pointer-events-none z-0 animate-liquid-slow" />
        <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-amber-400/30 blur-[60px] pointer-events-none z-0 animate-liquid-fast" />

        <div className="relative z-10 flex-1 flex flex-col justify-center items-center">
          {portalRole === 'citizen' && authMode === 'landing' ? (
            <LandingPage onEnter={(mode) => setAuthMode(mode)} />
          ) : (
            <AuthForm
              mode={portalRole === 'citizen' ? authMode : 'login'}
              portalRole={portalRole}
              onSwitch={(mode) => setAuthMode(mode)}
              onLogin={handleLogin}
              onRegister={handleRegister}
            />
          )}
        </div>
        <footer className="relative z-10 py-6 border-t border-slate-800/10 text-center text-sm text-slate-500 bg-white/20 backdrop-blur-md">
          <p>© 2026 Smart City Governance. Designed as M.Sc. IT Capstone Project by Sanket Gala.</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen bg-[#141C19] bg-grid text-slate-100 overflow-hidden font-sans z-0">
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-gradient-to-br from-orange-500/45 to-transparent blur-[80px] pointer-events-none z-0 animate-liquid" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-gradient-to-tr from-emerald-600/35 to-transparent blur-[80px] pointer-events-none z-0 animate-liquid-slow" />
      <div className="absolute top-[25%] right-[15%] w-[35%] h-[35%] bg-amber-400/30 blur-[70px] pointer-events-none z-0 animate-liquid-fast" />

      <Sidebar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSidebarOpen={isSidebarOpen}
        handleLogout={handleLogout}
      />

      <main className="flex-1 flex flex-col overflow-hidden bg-transparent relative z-10">
        <Header
          activeTab={activeTab}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        <div className={`flex-1 p-6 ${activeTab === 'ai-chatbot' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto space-y-6'}`}>
          {apiError && (
            <div className="p-3 rounded-xl bg-red-500/20 border border-red-400/30 text-red-200 text-sm">
              API error: {apiError}
            </div>
          )}
          {activeTab === 'dashboard' && (
            <DashboardOverview user={user} complaints={complaints} />
          )}
          {activeTab === 'complaints' && (
            <ComplaintsModule
              user={user}
              complaints={complaints}
              departments={departments}
              addComplaint={addComplaint}
              assignComplaint={assignComplaint}
              resolveComplaint={resolveComplaint}
            />
          )}
          {activeTab === 'ai-chatbot' && (
            <AIChatbot
              token={token}
              onCreateComplaint={addComplaint}
              onUnauthorized={() => {
                setUser(null);
                setToken('');
                setComplaints([]);
                setDepartments([]);
                setApiError('');
                setAuthMode(portalRole === 'citizen' ? 'landing' : 'login');
              }}
            />
          )}
          {activeTab === 'sos' && <SOSModule user={user} />}
          {activeTab === 'map' && <MapModule complaints={complaints} />}
        </div>
      </main>
    </div>
  );
}
