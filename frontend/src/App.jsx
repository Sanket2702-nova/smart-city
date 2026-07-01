import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AIChatbot from './components/AIChatbot';
import SOSModule from './components/SOSModule';
import MapModule from './components/MapModule';
import LandingPage from './pages/LandingPage';
import AuthForm from './pages/AuthForm';
import DashboardOverview from './pages/DashboardOverview';
import ComplaintsModule from './pages/ComplaintsModule';

const INITIAL_COMPLAINTS = [
  {
    id: 'c1',
    title: 'Overflowing dustbin in market area',
    description: 'The garbage bin near Santacruz market is overflowing and spreading bad odor.',
    category: 'garbage',
    priority: 'medium',
    status: 'pending',
    location: { address: 'Santacruz Market, Mumbai', latitude: 19.0815, longitude: 72.8402 },
    citizenName: 'Rahul Patel',
    citizenPhone: '+919800000003',
    imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=500',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'c2',
    title: 'Deep pothole causing accidents',
    description: 'Large potholes on Link Road highway are dangerous for bikers.',
    category: 'road',
    priority: 'high',
    status: 'assigned',
    location: { address: 'Link Road, Andheri West, Mumbai', latitude: 19.1197, longitude: 72.8277 },
    citizenName: 'Rahul Patel',
    citizenPhone: '+919800000003',
    officerName: 'Ramesh Kumar',
    departmentName: 'road',
    imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: 'c3',
    title: 'Broken street light at junction',
    description: 'Streetlight is completely broken for 3 days, causing dark spot risks.',
    category: 'light',
    priority: 'medium',
    status: 'resolved',
    location: { address: 'Juhu Tara Road, Juhu, Mumbai', latitude: 19.0988, longitude: 72.8264 },
    citizenName: 'Rahul Patel',
    citizenPhone: '+919800000003',
    resolutionDetails: {
      completionNotes: 'Replaced bulb and rewired power conduit.',
      completionImageUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=500',
      resolvedAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sc_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('sc_token') || '');
  const [complaints, setComplaints] = useState(() => {
    const saved = localStorage.getItem('sc_complaints');
    return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
  });
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authMode, setAuthMode] = useState('landing');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    if (user) {
      localStorage.setItem('sc_user', JSON.stringify(user));
      localStorage.setItem('sc_token', token);
    } else {
      localStorage.removeItem('sc_user');
      localStorage.removeItem('sc_token');
    }
  }, [user, token]);

  useEffect(() => {
    localStorage.setItem('sc_complaints', JSON.stringify(complaints));
  }, [complaints]);

  const handleLogin = (email, password, role) => {
    let name = 'User';
    let userPhone = '+919800000000';
    if (email === 'admin@smartcity.gov') {
      role = 'admin';
      name = 'Anita Sharma';
      userPhone = '+919800000001';
    } else if (email === 'officer@smartcity.gov') {
      role = 'officer';
      name = 'Ramesh Kumar';
      userPhone = '+919800000002';
    } else if (email === 'citizen@gmail.com') {
      role = 'citizen';
      name = 'Rahul Patel';
      userPhone = '+919800000003';
    }

    const mockUser = { id: 'u_' + Date.now(), name, email, role, phone: userPhone };
    setUser(mockUser);
    setToken('mock_jwt_token_' + Date.now());
    setActiveTab('dashboard');
  };

  const handleRegister = (name, email, password, role, phone) => {
    const newUser = { id: 'u_' + Date.now(), name, email, role: role || 'citizen', phone: phone || '' };
    setUser(newUser);
    setToken('mock_jwt_token_' + Date.now());
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setToken('');
    setAuthMode('landing');
  };

  const addComplaint = (newComplaint) => {
    const complaint = {
      id: 'c_' + Date.now(),
      citizenName: user.name,
      citizenPhone: user.phone || '+919800000003',
      createdAt: new Date().toISOString(),
      status: 'pending',
      ...newComplaint
    };
    setComplaints([complaint, ...complaints]);
  };

  const assignComplaint = (id, deptName, officerName, priority) => {
    setComplaints(complaints.map(c => {
      if (c.id === id) {
        return {
          ...c,
          status: 'assigned',
          departmentName: deptName,
          officerName: officerName || 'Ramesh Kumar',
          priority: priority || c.priority
        };
      }
      return c;
    }));
  };

  const resolveComplaint = (id, notes, image) => {
    setComplaints(complaints.map(c => {
      if (c.id === id) {
        return {
          ...c,
          status: 'resolved',
          resolutionDetails: {
            completionNotes: notes,
            completionImageUrl: image || 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=500',
            resolvedAt: new Date().toISOString()
          }
        };
      }
      return c;
    }));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#141C19] bg-grid text-slate-100 flex flex-col justify-between relative overflow-hidden z-0">
        {/* Ambient background glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-gradient-to-br from-orange-500/45 to-transparent blur-[70px] pointer-events-none z-0 animate-liquid" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-gradient-to-tr from-emerald-600/35 to-transparent blur-[70px] pointer-events-none z-0 animate-liquid-slow" />
        <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-amber-400/30 blur-[60px] pointer-events-none z-0 animate-liquid-fast" />

        <div className="relative z-10 flex-1 flex flex-col justify-center items-center">
          {authMode === 'landing' ? (
            <LandingPage onEnter={(mode) => setAuthMode(mode)} />
          ) : (
            <AuthForm 
              mode={authMode} 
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
      {/* Ambient background glows for Dashboard */}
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

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'dashboard' && (
            <DashboardOverview 
              user={user} 
              complaints={complaints} 
            />
          )}
          {activeTab === 'complaints' && (
            <ComplaintsModule 
              user={user} 
              complaints={complaints} 
              departments={DEFAULT_DEPARTMENTS}
              addComplaint={addComplaint} 
              assignComplaint={assignComplaint} 
              resolveComplaint={resolveComplaint} 
            />
          )}
          {activeTab === 'ai-chatbot' && <AIChatbot />}
          {activeTab === 'sos' && <SOSModule user={user} />}
          {activeTab === 'map' && <MapModule complaints={complaints} />}
        </div>
      </main>
    </div>
  );
}

const DEFAULT_DEPARTMENTS = [
  { id: 'd1', name: 'garbage', label: 'Sanitation & Waste', headEmail: 'sanitation.head@smartcity.gov', phone: '+919999988881' },
  { id: 'd2', name: 'road', label: 'Roads & Highways', headEmail: 'roads.head@smartcity.gov', phone: '+919999988882' },
  { id: 'd3', name: 'traffic', label: 'Traffic & Parking', headEmail: 'traffic.head@smartcity.gov', phone: '+919999988883' },
  { id: 'd4', name: 'water', label: 'Water Leakage / Sewage', headEmail: 'water.head@smartcity.gov', phone: '+919999988884' },
  { id: 'd5', name: 'light', label: 'Street Lighting', headEmail: 'lights.head@smartcity.gov', phone: '+919999988885' }
];
