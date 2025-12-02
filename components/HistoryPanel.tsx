import React from 'react';
import { PunchRecord } from '../types';
import { formatTime, getPunchLabel } from '../services/utils';
import { Clock, ShieldCheck } from 'lucide-react';

interface HistoryPanelProps {
  punches: PunchRecord[];
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ punches }) => {
  // Sort descending
  const sorted = [...punches].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="bg-white rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.05)] flex-1 overflow-hidden flex flex-col">
      <div className="p-6 pb-2">
        <h3 className="font-bold text-lg text-slate-800 flex items-center justify-between">
          Histórico Hoje
          <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
            {punches.length} registros
          </span>
        </h3>
      </div>
      
      <div className="overflow-y-auto flex-1 p-6 pt-2 space-y-4 no-scrollbar pb-24">
        {sorted.length === 0 ? (
          <div className="text-center text-slate-400 py-10">
            <Clock className="w-10 h-10 mx-auto mb-2 opacity-20" />
            <p className="text-sm">Nenhum registro hoje.</p>
          </div>
        ) : (
          sorted.map((punch) => (
            <div key={punch.id} className="flex items-center gap-4 relative">
               {/* Timeline line */}
               <div className="absolute left-[19px] top-8 bottom-[-20px] w-0.5 bg-slate-100 last:hidden"></div>
               
               <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 z-10">
                 <span className="text-xs font-bold text-slate-600">
                   {formatTime(punch.timestamp)}
                 </span>
               </div>
               
               <div className="flex-1 bg-white border border-slate-100 p-3 rounded-xl shadow-sm flex justify-between items-center">
                 <div>
                   <p className="font-semibold text-sm text-slate-700">
                     {getPunchLabel(punch.type)}
                   </p>
                   <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-1">
                     <ShieldCheck size={10} className="text-green-500" />
                     {punch.hash.substring(0, 12)}...
                   </div>
                 </div>
                 {punch.photoUrl && (
                   <img src={punch.photoUrl} alt="Proof" className="w-8 h-8 rounded bg-slate-200 object-cover" />
                 )}
               </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;
