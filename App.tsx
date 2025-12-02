import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import { User, UserRole, PunchRecord, PunchType } from './types';
import { Shield } from 'lucide-react';

// Mock Initial User
const MOCK_USER: User = {
  id: 'u123',
  name: 'Carlos Oliveira',
  role: UserRole.EMPLOYEE,
  avatarUrl: 'https://picsum.photos/200',
  position: 'Analista de Logística'
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [punches, setPunches] = useState<PunchRecord[]>([]);

  // Simulate persistent login and data
  useEffect(() => {
    // Check localStorage in real app
    const savedPunches = localStorage.getItem('cavoli_punches');
    if (savedPunches) {
      setPunches(JSON.parse(savedPunches));
    }
  }, []);

  const handleLogin = () => {
    setUser(MOCK_USER);
  };

  const handlePunch = (record: PunchRecord) => {
    const updatedPunches = [...punches, record];
    setPunches(updatedPunches);
    localStorage.setItem('cavoli_punches', JSON.stringify(updatedPunches));
  };

  if (!user) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-brand-900 p-6">
        <div className="w-full max-w-sm bg-white rounded-2xl p-8 shadow-2xl text-center">
          <div className="w-20 h-20 bg-brand-100 rounded-full flex items-center justify-center mx-auto mb-6">
             <Shield className="w-10 h-10 text-brand-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">CAVOLI POINT</h1>
          <p className="text-slate-500 mb-8 text-sm">Controle de Jornada Inteligente</p>
          
          <div className="space-y-4">
             <input 
               type="text" 
               placeholder="CPF (apenas números)" 
               className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all"
             />
             <input 
               type="password" 
               placeholder="Senha" 
               className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all"
             />
             <button 
               onClick={handleLogin}
               className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 rounded-lg transition-colors shadow-lg shadow-brand-500/30"
             >
               Acessar Sistema
             </button>
          </div>
          
          <p className="mt-6 text-xs text-slate-400">
            Protegido por reCAPTCHA e sujeito à Política de Privacidade.
          </p>
        </div>
        <div className="mt-8 text-brand-200 text-xs font-mono">
          v2.5.0 • Conformidade Portaria 671
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="h-full w-full max-w-md mx-auto bg-white shadow-2xl overflow-hidden relative">
        <Routes>
          <Route path="/" element={
            <Dashboard user={user} punches={punches} onPunch={handlePunch} />
          } />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </HashRouter>
  );
};

export default App;
