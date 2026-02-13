
import React, { useState, useEffect } from 'react';
import { Participant, AppView } from './types';
import { initialParticipants } from './services/mockData';
import Login from './components/Login';
import Profile from './components/Profile';
import Admin from './components/Admin';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.Login);
  const [participants, setParticipants] = useState<Participant[]>(() => {
    const saved = localStorage.getItem('participant_hub_v4');
    return saved ? JSON.parse(saved) : initialParticipants;
  });
  const [currentUser, setCurrentUser] = useState<Participant | null>(null);
  
  const [showAdminAuth, setShowAdminAuth] = useState(false);
  const [adminPassAttempt, setAdminPassAttempt] = useState('');
  const [adminAuthError, setAdminAuthError] = useState(false);

  // SENHA MESTRE RESETADA PARA '1' CONFORME SOLICITADO
  const MASTER_ADMIN_PASSWORD = '1';
  const APP_VERSION = 'V4';

  useEffect(() => {
    localStorage.setItem('participant_hub_v4', JSON.stringify(participants));
  }, [participants]);

  const updateParticipant = (updatedUser: Participant) => {
    setParticipants(prev => prev.map(p => p.id === updatedUser.id ? updatedUser : p));
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };

  const handleLoginSuccess = (user: Participant) => {
    const updatedUser = { 
      ...user, 
      lastAccess: new Date().toISOString() 
    };
    updateParticipant(updatedUser);
    setCurrentUser(updatedUser);
    setView(AppView.Profile);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView(AppView.Login);
  };

  const handleAdminAccess = () => {
    if (adminPassAttempt === MASTER_ADMIN_PASSWORD) {
      setView(AppView.Admin);
      setShowAdminAuth(false);
      setAdminPassAttempt('');
      setAdminAuthError(false);
    } else {
      setAdminAuthError(true);
      setTimeout(() => setAdminAuthError(false), 2000);
    }
  };

  const goHome = () => {
    if (!currentUser) {
      setView(AppView.Login);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-blue-500/30 font-sans flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1500px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={goHome}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold italic shadow-lg shadow-blue-500/20 text-white group-active:scale-90 transition-transform">C</div>
            <div className="flex flex-col -space-y-1">
              <span className="font-bold text-sm tracking-tight">Controle<span className="text-blue-500">Individual</span></span>
              <span className="text-[9px] text-slate-500 font-mono tracking-widest">{APP_VERSION}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {currentUser && (
              <button 
                onClick={handleLogout}
                className="text-xs font-bold text-slate-400 hover:text-white transition-colors bg-slate-800/50 hover:bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 active:scale-95"
              >
                Sair
              </button>
            )}
            
            {!currentUser && view === AppView.Admin && (
              <button 
                onClick={() => setView(AppView.Login)}
                className="text-[10px] font-black text-slate-100 bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 px-4 py-2 rounded-full uppercase tracking-tighter active:scale-95"
              >
                ⬅️ Sair da Gestão
              </button>
            )}

            {!currentUser && view !== AppView.Admin && (
              <button 
                onClick={() => setShowAdminAuth(true)}
                className="text-[10px] font-black text-slate-400 hover:text-slate-200 transition-colors border border-slate-800 px-4 py-2 rounded-full bg-slate-900 uppercase tracking-tighter active:scale-95"
              >
                🔒 Gestão
              </button>
            )}
          </div>
        </div>
      </header>

      {showAdminAuth && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-[32px] p-8 shadow-2xl">
            <h3 className="text-xl font-black text-white mb-2 text-center">Área Restrita</h3>
            <p className="text-slate-500 text-center text-xs mb-8 uppercase tracking-widest">Identifique-se como Gestor</p>
            
            <div className="space-y-4">
              <input 
                type="password"
                placeholder="Insira o Código"
                autoFocus
                className={`w-full bg-slate-950 border ${adminAuthError ? 'border-rose-500 animate-shake' : 'border-slate-800'} rounded-2xl px-5 py-4 text-white text-center text-2xl tracking-[0.5em] outline-none focus:ring-2 focus:ring-blue-600 transition-all`}
                value={adminPassAttempt}
                onChange={e => setAdminPassAttempt(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdminAccess()}
              />
              
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => { setShowAdminAuth(false); setAdminPassAttempt(''); }}
                  className="flex-1 py-4 bg-slate-800 text-slate-400 font-bold rounded-2xl uppercase text-[10px] active:scale-95 transition-all"
                >
                  Voltar
                </button>
                <button 
                  onClick={handleAdminAccess}
                  className="flex-1 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl shadow-blue-900/40 uppercase text-[10px] active:scale-95 transition-all"
                >
                  Acessar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-grow max-w-[1500px] w-full mx-auto px-4 py-8 pb-20">
        {view === AppView.Login && (
          <Login 
            participants={participants} 
            onLoginSuccess={handleLoginSuccess} 
          />
        )}

        {view === AppView.Profile && currentUser && (
          <Profile 
            user={currentUser} 
            onUpdate={updateParticipant} 
          />
        )}

        {view === AppView.Admin && (
          <Admin 
            participants={participants} 
            onAddParticipant={(p) => setParticipants(prev => [...prev, p])}
            onUpdateParticipant={updateParticipant}
            onImportParticipants={(newList) => setParticipants(newList)}
            onDeleteParticipant={(id) => setParticipants(prev => prev.filter(p => p.id !== id))}
            onExit={() => setView(AppView.Login)}
          />
        )}
      </main>

      <footer className="py-12 border-t border-slate-900 mt-auto bg-slate-950">
        <div className="text-center space-y-3">
          <p className="text-slate-600 text-[10px] uppercase tracking-[0.2em] font-medium">
            &copy; {new Date().getFullYear()} Controle Individual de Sócios
          </p>
          <div className="flex flex-col items-center">
            <p className="text-blue-500/80 text-[12px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-4">
              <span className="w-10 h-[1px] bg-slate-800"></span>
              By Campos
              <span className="w-10 h-[1px] bg-slate-800"></span>
            </p>
            <span className="text-[9px] text-slate-700 font-mono mt-1">Version {APP_VERSION}</span>
          </div>
        </div>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
      `}} />
    </div>
  );
};

export default App;
