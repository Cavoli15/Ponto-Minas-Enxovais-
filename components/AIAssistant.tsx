import React, { useState } from 'react';
import { Bot, RefreshCw, AlertCircle, CheckCircle, ChevronRight, XCircle } from 'lucide-react';
import { analyzeCompliance } from '../services/geminiService';
import { User, PunchRecord, AnalysisResult } from '../types';

interface AIAssistantProps {
  user: User;
  punches: PunchRecord[];
}

const AIAssistant: React.FC<AIAssistantProps> = ({ user, punches }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    const data = await analyzeCompliance(user, punches);
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
            <Bot className="text-white w-6 h-6" />
          </div>
          <div>
            <h3 className="text-white font-bold">Cavoli AI</h3>
            <p className="text-indigo-100 text-xs">Assistente de Conformidade</p>
          </div>
        </div>
        <button 
          onClick={handleAnalyze}
          disabled={loading}
          className="text-white hover:bg-white/10 p-2 rounded-full transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="p-5">
        {!result && !loading && (
          <div className="text-center py-8">
            <p className="text-slate-500 text-sm mb-4">
              Utilize a IA para verificar inconsistências, horas extras excessivas e conformidade com a CLT em tempo real.
            </p>
            <button 
              onClick={handleAnalyze}
              className="px-4 py-2 bg-indigo-50 text-indigo-700 font-medium rounded-lg text-sm hover:bg-indigo-100 transition-colors"
            >
              Analisar Jornada Hoje
            </button>
          </div>
        )}

        {loading && (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
            <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <span className="text-xs">Analisando regras da CLT...</span>
          </div>
        )}

        {result && !loading && (
          <div className="animate-fade-in">
            <div className={`flex items-start gap-3 p-4 rounded-lg border mb-4 ${
              result.status === 'compliant' ? 'bg-green-50 border-green-200' :
              result.status === 'warning' ? 'bg-amber-50 border-amber-200' :
              'bg-red-50 border-red-200'
            }`}>
              {result.status === 'compliant' && <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />}
              {result.status === 'warning' && <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />}
              {result.status === 'violation' && <XCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />}
              
              <div>
                <h4 className={`font-semibold text-sm ${
                   result.status === 'compliant' ? 'text-green-800' :
                   result.status === 'warning' ? 'text-amber-800' :
                   'text-red-800'
                }`}>
                  {result.status === 'compliant' ? 'Conformidade Verificada' : 'Atenção Necessária'}
                </h4>
                <p className="text-xs mt-1 text-slate-700 leading-relaxed">
                  {result.message}
                </p>
              </div>
            </div>

            {result.details.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Detalhes</p>
                {result.details.map((detail, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                    <ChevronRight className="w-4 h-4 mt-0.5 text-slate-400" />
                    <span>{detail}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AIAssistant;
