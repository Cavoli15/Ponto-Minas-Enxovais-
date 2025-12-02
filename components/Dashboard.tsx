import React from 'react';
import { User, PunchRecord } from '../types';
import ClockIn from './ClockIn';
import HistoryPanel from './HistoryPanel';
import { BarChart3 } from 'lucide-react';
import AIAssistant from './AIAssistant';
import ReportManager from './ReportManager';

interface DashboardProps {
  user: User;
  punches: PunchRecord[];
  onPunch: (record: PunchRecord) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, punches, onPunch }) => {
  const [view, setView] = React.useState<'clock' | 'analysis'>('clock');
  
  const lastPunch = punches.length > 0 
    ? punches.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0] 
    : undefined;

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {view === 'clock' ? (
        <>
          <div className="h-[60%] shrink-0">
             <ClockIn user={user} onPunch={onPunch} lastPunch={lastPunch} />
          </div>
          <HistoryPanel punches={punches} />
        </>
      ) : (
        <div className="p-6 h-full overflow-y-auto no-scrollbar pb-24">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Gestão de Jornada</h2>
          </div>
          
          <AIAssistant user={user} punches={punches} />
          
          <div className="mt-6 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-semibold text-slate-700 mb-2">Banco de Horas</h3>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 text-sm">Saldo Atual</span>
              <span className="text-green-600 font-bold">+ 04:30h</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-3">
              <div className="bg-green-500 h-2 rounded-full w-[65%]"></div>
            </div>
          </div>

          <ReportManager user={user} punches={punches} />
        </div>
      )}

      {/* Bottom Nav */}
      <div className="bg-white border-t border-slate-200 p-2 flex justify-around items-center absolute bottom-0 w-full z-20 pb-safe">
        <button 
          onClick={() => setView('clock')}
          className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-colors ${view === 'clock' ? 'text-brand-600 bg-brand-50' : 'text-slate-400'}`}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[10px] font-medium">Ponto</span>
        </button>

        <button 
          onClick={() => setView('analysis')}
          className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-colors ${view === 'analysis' ? 'text-brand-600 bg-brand-50' : 'text-slate-400'}`}
        >
          <BarChart3 className="w-6 h-6" />
          <span className="text-[10px] font-medium">Gestão</span>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;