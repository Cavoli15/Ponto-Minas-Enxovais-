import React, { useState } from 'react';
import { Download, Mail, CheckCircle, FileSpreadsheet, Calendar } from 'lucide-react';
import { PunchRecord, User } from '../types';
import { generateCSV, calculateMonthlyHours } from '../services/utils';

interface ReportManagerProps {
  user: User;
  punches: PunchRecord[];
}

const ReportManager: React.FC<ReportManagerProps> = ({ user, punches }) => {
  const [email, setEmail] = useState('patroa@cavolisistemas.com.br');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleSendEmail = () => {
    setStatus('sending');
    // Simulate API delay
    setTimeout(() => {
      setStatus('sent');
      setTimeout(() => setStatus('idle'), 3000);
    }, 2000);
  };

  const handleDownload = () => {
    const csvContent = "data:text/csv;charset=utf-8," + generateCSV(punches);
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ponto_${user.name.split(' ')[0]}_${new Date().getMonth()+1}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentMonthName = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-6">
      <div className="bg-slate-800 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
            <FileSpreadsheet className="text-white w-5 h-5" />
          </div>
          <div>
            <h3 className="text-white font-bold text-sm">Relatórios Gerenciais</h3>
            <p className="text-slate-400 text-xs">Exportação e Envio</p>
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2 mb-4 text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <Calendar className="w-4 h-4 text-brand-600" />
            <span className="text-sm font-medium capitalize">{currentMonthName}</span>
            <span className="text-xs text-slate-400 ml-auto">
               Total Estimado: {calculateMonthlyHours(punches)}h
            </span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">E-mail do Gestor</label>
            <div className="flex gap-2">
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 text-sm border border-slate-300 rounded-lg px-3 py-2 outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              * O sistema enviará o relatório PDF automaticamente todo dia 30.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={handleSendEmail}
              disabled={status !== 'idle'}
              className={`
                flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold transition-all
                ${status === 'sent' 
                  ? 'bg-green-100 text-green-700 border border-green-200' 
                  : 'bg-brand-600 text-white hover:bg-brand-700 active:scale-95'}
              `}
            >
              {status === 'sending' ? (
                <span className="animate-pulse">Enviando...</span>
              ) : status === 'sent' ? (
                <>
                  <CheckCircle className="w-4 h-4" /> Enviado
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4" /> Enviar Agora
                </>
              )}
            </button>

            <button 
              onClick={handleDownload}
              className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 active:scale-95"
            >
              <Download className="w-4 h-4" /> Baixar CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportManager;