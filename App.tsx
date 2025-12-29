
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  HeartPulse, 
  Files, 
  Calendar as CalendarIcon, 
  Download, 
  Upload,
  BarChart3,
  Settings,
  X,
  LogOut,
  Database,
  CalendarDays,
  Fingerprint,
  User,
  Key,
  Save,
  Menu
} from 'lucide-react';
import { AppData, Patient, HealthInsurance, Document, Appointment, AppSettings, AuthCredentials } from './types';
import { getInitialData, saveData, exportData, importData } from './store';

// Helper components for views
import Dashboard from './components/Dashboard';
import Patients from './components/Patients';
import Insurances from './components/Insurances';
import Calendar from './components/Calendar';
import Documents from './components/Documents';
import FinancialSituation from './components/FinancialSituation';
import Login from './components/Login';

const App: React.FC = () => {
  const [data, setData] = useState<AppData>(getInitialData());
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'patients' | 'insurances' | 'documents' | 'calendar' | 'finance'>('dashboard');
  const [showSettings, setShowSettings] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // States for profile editing
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');

  useEffect(() => {
    saveData(data);
    if (data.auth) {
      setEditUsername(data.auth.username);
    }
  }, [data]);

  const handleAuthenticate = (auth: AuthCredentials) => {
    setData(prev => ({ ...prev, auth: { ...auth, biometricEnabled: auth.biometricEnabled ?? true } }));
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setActiveTab('dashboard');
  };

  const handleExport = () => {
    const backupDate = exportData(data);
    setData(prev => ({ ...prev, lastBackupDate: backupDate }));
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const imported = await importData(e.target.files[0]);
      if (imported) {
        setData(imported);
        alert("Datos importados con éxito");
      }
    }
  };

  const handleUpdateProfile = () => {
    if (!editUsername) {
      alert("El nombre de usuario no puede estar vacío");
      return;
    }
    
    setData(prev => ({
      ...prev,
      auth: prev.auth ? {
        ...prev.auth,
        username: editUsername,
        passwordHash: editPassword ? btoa(editPassword) : prev.auth.passwordHash
      } : undefined
    }));
    
    setEditPassword('');
    alert("Perfil actualizado correctamente");
  };

  const updatePatients = (patients: Patient[]) => setData(prev => ({ ...prev, patients }));
  const updateInsurances = (insurances: HealthInsurance[]) => setData(prev => ({ ...prev, insurances }));
  const updateDocuments = (documents: Document[]) => setData(prev => ({ ...prev, documents }));
  const updateAppointments = (appointments: Appointment[]) => setData(prev => ({ ...prev, appointments }));
  const updateSettings = (settings: AppSettings) => setData(prev => ({ ...prev, settings }));
  const updateValorSur = (val: number) => setData(prev => ({ ...prev, valorSurVigente: val }));

  const getDaysSinceBackup = () => {
    if (!data.lastBackupDate) return 'Sin backup';
    const last = new Date(data.lastBackupDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - last.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} día(s)`;
  };

  const getDatabaseSize = () => {
    const stringified = JSON.stringify(data);
    const sizeInBytes = new Blob([stringified]).size;
    const sizeInKb = (sizeInBytes / 1024).toFixed(2);
    return `${sizeInKb} KB`;
  };

  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard, color: 'text-[#007AFF]', lightBg: 'bg-blue-50' },
    { id: 'calendar', label: 'Agenda', icon: CalendarIcon, color: 'text-[#FF2D55]', lightBg: 'bg-rose-50' },
    { id: 'patients', label: 'Pacientes', icon: 'patients', lightBg: 'bg-indigo-50' },
    { id: 'insurances', label: 'Obras Sociales', icon: HeartPulse, color: 'text-[#34C759]', lightBg: 'bg-emerald-50' },
    { id: 'documents', label: 'Documentos', icon: Files, color: 'text-[#FF9500]', lightBg: 'bg-orange-50' },
    { id: 'finance', label: 'Facturación', icon: BarChart3, color: 'text-[#30B0C7]', lightBg: 'bg-cyan-50' },
  ];

  if (!isAuthenticated) {
    return <Login storedAuth={data.auth} onAuthenticate={handleAuthenticate} />;
  }

  return (
    <div className="flex min-h-screen relative flex-col md:flex-row bg-transparent">
      {/* Mobile Top Header - Enhanced for Safe Areas */}
      <header className="md:hidden glass border-b border-gray-200 px-6 pb-4 pt-[max(1rem,env(safe-area-inset-top))] flex justify-between items-center sticky top-0 z-40">
        <h1 className="text-gray-900 font-black text-lg tracking-tighter">TeaManager</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-600 p-2">
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </header>

      {/* Sidebar - Enhanced for Safe Areas */}
      <aside className={`
        fixed md:sticky top-0 left-0 w-64 glass flex flex-col h-screen border-r border-slate-100 z-50 transition-transform duration-300 
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-8 pt-[max(2rem,env(safe-area-inset-top))]">
          <div className="mb-10 mt-2">
             <h2 className="text-slate-900 font-black text-xl leading-none tracking-tighter">TeaManager</h2>
             <p className="text-slate-400 text-[10px] mt-2 font-bold uppercase tracking-widest opacity-80">Software de Gestión</p>
          </div>
          
          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id as any); setIsMobileMenuOpen(false); }}
                className={`w-full flex items-center space-x-3 px-5 py-3.5 rounded-2xl transition-all ${
                  activeTab === item.id 
                    ? `${item.lightBg} ${item.color || 'text-indigo-600'} shadow-sm` 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                {item.icon === 'patients' ? (
                  <Users size={20} className={activeTab === 'patients' ? 'text-[#5856D6]' : 'text-slate-400'} strokeWidth={activeTab === 'patients' ? 2.5 : 2} />
                ) : (
                  <item.icon size={20} strokeWidth={activeTab === item.id ? 2.5 : 2} />
                )}
                <span className={`font-bold text-sm ${activeTab === item.id ? 'opacity-100' : 'opacity-80'}`}>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-2 border-t border-slate-50 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`w-full flex items-center space-x-3 px-5 py-3.5 rounded-2xl transition-all ${showSettings ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Settings size={20} />
            <span className="font-bold text-sm">Ajustes</span>
          </button>
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 text-rose-500 hover:bg-rose-50 px-5 py-3.5 rounded-2xl transition-all"
          >
            <LogOut size={20} />
            <span className="font-bold text-sm">Salir</span>
          </button>
        </div>
      </aside>

      {/* Main Content - Adjusted for Mobile */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto relative pb-[max(2rem,env(safe-area-inset-bottom))]">
        {activeTab === 'dashboard' && <Dashboard data={data} setActiveTab={setActiveTab} />}
        {activeTab === 'patients' && <Patients data={data} updatePatients={updatePatients} />}
        {activeTab === 'insurances' && <Insurances data={data} updateInsurances={updateInsurances} />}
        {activeTab === 'documents' && <Documents data={data} updateDocuments={updateDocuments} />}
        {activeTab === 'calendar' && <Calendar data={data} updateAppointments={updateAppointments} />}
        {activeTab === 'finance' && <FinancialSituation data={data} updateDocuments={updateDocuments} updateValorSur={updateValorSur} />}

        {/* Settings Overlay - Centered and Safe */}
        {showSettings && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[3rem] shadow-2xl border border-white flex flex-col p-8 md:p-14 space-y-10 custom-scrollbar">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">Ajustes</h3>
                  <p className="text-slate-400 font-medium">Configuración del sistema</p>
                </div>
                <button onClick={() => setShowSettings(false)} className="text-slate-300 hover:text-slate-900 p-2 bg-slate-50 rounded-full transition-colors"><X size={24} /></button>
              </div>
              
              <div className="space-y-10">
                {/* Perfil de Usuario */}
                <section className="space-y-6">
                  <div className="flex items-center space-x-3 text-slate-400">
                    <User size={18} strokeWidth={2.5} />
                    <h4 className="text-[11px] font-black uppercase tracking-widest">Perfil</h4>
                  </div>
                  <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Usuario</label>
                        <input 
                          type="text" 
                          className="w-full px-5 py-3.5 rounded-xl bg-white border border-slate-200 outline-none font-bold"
                          value={editUsername}
                          onChange={(e) => setEditUsername(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Clave</label>
                        <input 
                          type="password" 
                          className="w-full px-5 py-3.5 rounded-xl bg-white border border-slate-200 outline-none font-bold"
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          placeholder="Nueva clave..."
                        />
                      </div>
                    </div>
                    <button onClick={handleUpdateProfile} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-black transition-colors">Guardar Perfil</button>
                  </div>
                </section>

                {/* Backup Section */}
                <section className="space-y-6">
                  <div className="flex items-center space-x-3 text-slate-400">
                    <Database size={18} strokeWidth={2.5} />
                    <h4 className="text-[11px] font-black uppercase tracking-widest">Respaldo</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button onClick={handleExport} className="flex items-center justify-center space-x-3 p-5 rounded-2xl bg-indigo-50 text-indigo-600 font-bold border border-indigo-100"><Download size={20} /><span>Exportar</span></button>
                    <label className="flex items-center justify-center space-x-3 p-5 rounded-2xl bg-emerald-50 text-emerald-600 font-bold border border-emerald-100 cursor-pointer"><Upload size={20} /><span>Importar</span><input type="file" className="hidden" accept=".json" onChange={handleImport} /></label>
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/10 backdrop-blur-md z-[45] md:hidden animate-in fade-in duration-300"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
