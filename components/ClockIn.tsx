import React, { useState, useEffect } from 'react';
import { MapPin, Lock, AlertTriangle, CheckCircle, Coffee, Clock } from 'lucide-react';
import { GeoLocationData, PunchType, PunchRecord, User } from '../types';
import { generateAuditHash, formatTime, formatDate } from '../services/utils';
import BiometricCam from './BiometricCam';

interface ClockInProps {
  user: User;
  onPunch: (record: PunchRecord) => void;
  lastPunch?: PunchRecord;
}

const ClockIn: React.FC<ClockInProps> = ({ user, onPunch, lastPunch }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [location, setLocation] = useState<GeoLocationData | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [punchType, setPunchType] = useState<PunchType>(PunchType.ENTRY);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [breakRemaining, setBreakRemaining] = useState<string>("");
  const [returnPrediction, setReturnPrediction] = useState<string>("");

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // Logic for Break Prediction
      if (lastPunch && lastPunch.type === PunchType.BREAK_START) {
        const breakStart = new Date(lastPunch.timestamp);
        // Assuming 1 Hour Break (CLT Standard)
        const targetReturn = new Date(breakStart.getTime() + 60 * 60 * 1000);
        
        setReturnPrediction(formatTime(targetReturn.toISOString()));

        const diff = targetReturn.getTime() - now.getTime();
        
        if (diff > 0) {
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);
          setBreakRemaining(`${minutes}m ${seconds}s restantes`);
        } else {
          const overdueMinutes = Math.abs(Math.floor(diff / (1000 * 60)));
          setBreakRemaining(`Atrasado há ${overdueMinutes} min`);
        }
      } else {
        setBreakRemaining("");
        setReturnPrediction("");
      }

    }, 1000);
    return () => clearInterval(timer);
  }, [lastPunch]);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.watchPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
          setLocError(null);
        },
        (error) => {
          setLocError('GPS obrigatório para registro de ponto.');
          console.error(error);
        },
        { enableHighAccuracy: true }
      );
    } else {
      setLocError('Geolocalização não suportada neste dispositivo.');
    }
  }, []);

  const determineNextPunchType = (): PunchType => {
    if (!lastPunch) return PunchType.ENTRY;
    switch (lastPunch.type) {
      case PunchType.ENTRY: return PunchType.BREAK_START;
      case PunchType.BREAK_START: return PunchType.BREAK_END;
      case PunchType.BREAK_END: return PunchType.EXIT;
      case PunchType.EXIT: return PunchType.ENTRY;
      default: return PunchType.ENTRY;
    }
  };

  const nextType = determineNextPunchType();
  const isOnBreak = lastPunch?.type === PunchType.BREAK_START;

  const handleStartPunch = () => {
    if (!location) {
      alert("Aguardando sinal de GPS...");
      return;
    }
    setPunchType(nextType);
    setShowCamera(true);
  };

  const handleBiometricCapture = (photoUrl: string) => {
    const timestamp = new Date().toISOString();
    
    // Create Audit Hash (simulating Portaria 671 requirement)
    // Hash includes: User + Time + Type + Location
    const rawData = `${user.id}${timestamp}${punchType}${location?.latitude}`;
    const hash = generateAuditHash(rawData);

    const newRecord: PunchRecord = {
      id: crypto.randomUUID(),
      userId: user.id,
      timestamp,
      type: punchType,
      location: location!,
      photoUrl,
      hash,
      synced: true, // Assuming instant sync for this demo
    };

    onPunch(newRecord);
    setShowCamera(false);
    setSuccessMsg(`Ponto registrado: ${formatTime(timestamp)}`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {showCamera && (
        <BiometricCam 
          onCapture={handleBiometricCapture} 
          onCancel={() => setShowCamera(false)} 
        />
      )}

      {/* Header */}
      <div className={`p-6 pb-12 rounded-b-[2.5rem] shadow-xl text-white transition-colors duration-500 ${isOnBreak ? 'bg-indigo-600' : 'bg-brand-700'}`}>
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold">Olá, {user.name.split(' ')[0]}</h1>
            <p className="text-brand-100 text-sm opacity-90">{user.position}</p>
          </div>
          <img 
            src={user.avatarUrl} 
            alt="User" 
            className="w-12 h-12 rounded-full border-2 border-brand-300" 
          />
        </div>
        
        <div className="text-center mt-2">
          <p className="text-brand-200 text-sm uppercase tracking-widest font-semibold mb-1">
            {formatDate(currentTime.toISOString())}
          </p>
          <h2 className="text-5xl font-mono font-bold tracking-tight">
            {formatTime(currentTime.toISOString())}
          </h2>
        </div>
      </div>

      {/* Main Action Area */}
      <div className="flex-1 flex flex-col items-center justify-center -mt-8 px-6 pb-20">
        
        {/* Status Card */}
        <div className="bg-white w-full max-w-sm rounded-2xl p-4 shadow-lg mb-8 flex items-center justify-between border border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${locError ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase">Localização</p>
              <p className="text-sm font-medium text-slate-700">
                {locError ? "Sinal Perdido" : "Loja Matriz - Permitido"}
              </p>
            </div>
          </div>
          {!locError && location && (
            <div className="text-[10px] text-slate-400 font-mono text-right">
              {location.latitude.toFixed(4)}<br/>
              {location.longitude.toFixed(4)}
            </div>
          )}
        </div>

        {/* The Big Button */}
        <div className="relative group">
          <div className={`absolute inset-0 rounded-full blur opacity-40 group-hover:opacity-60 transition-opacity duration-500 ${isOnBreak ? 'bg-indigo-400' : 'bg-brand-400'}`}></div>
          <button
            onClick={handleStartPunch}
            disabled={!!locError || !!successMsg}
            className={`
              relative w-48 h-48 rounded-full shadow-2xl border-8 border-white
              flex flex-col items-center justify-center
              transition-all duration-300 transform active:scale-95
              ${successMsg 
                ? 'bg-green-500 hover:bg-green-600' 
                : isOnBreak
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-brand-600 hover:bg-brand-700'
              }
            `}
          >
            {successMsg ? (
              <>
                <CheckCircle className="w-16 h-16 text-white mb-2" />
                <span className="text-white font-bold text-lg">Registrado</span>
              </>
            ) : (
              <>
                <div className="mb-2">
                   {nextType === PunchType.BREAK_START || nextType === PunchType.BREAK_END ? (
                     <Coffee className="w-10 h-10 text-white" />
                   ) : (
                     <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 7V12H17M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                     </svg>
                   )}
                </div>
                <span className="text-white font-bold text-xl uppercase tracking-wide px-2 text-center leading-tight">
                  {nextType === PunchType.ENTRY ? 'Entrar' : 
                   nextType === PunchType.EXIT ? 'Sair' : 
                   nextType === PunchType.BREAK_START ? 'Intervalo' : 'Voltar'}
                </span>
                <span className="text-white/80 text-xs mt-1 font-medium">Toque para registrar</span>
              </>
            )}
          </button>
        </div>

        {/* Break Prediction Info */}
        {isOnBreak && (
          <div className="mt-8 w-full max-w-sm bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center justify-between animate-fade-in">
             <div>
                <p className="text-xs text-indigo-500 font-bold uppercase mb-1 flex items-center gap-1">
                  <Clock size={12} /> Previsão de Retorno
                </p>
                <p className="text-2xl font-mono font-bold text-indigo-700">
                  {returnPrediction}
                </p>
             </div>
             <div className="text-right">
                <p className="text-xs text-indigo-400 font-medium">Tempo Restante</p>
                <p className={`text-sm font-bold ${breakRemaining.includes('Atrasado') ? 'text-red-500' : 'text-indigo-600'}`}>
                  {breakRemaining}
                </p>
             </div>
          </div>
        )}

        {/* Security Badge */}
        {!isOnBreak && (
          <div className="mt-10 flex items-center gap-2 text-slate-400 text-xs">
            <Lock size={12} />
            <span>Ambiente Seguro • Criptografia SHA-256</span>
          </div>
        )}
        
        {/* Compliance Warning */}
        {lastPunch && lastPunch.type === PunchType.EXIT && (
           <div className="mt-4 flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-1 rounded-full text-xs font-medium border border-amber-100">
             <AlertTriangle size={12} />
             <span>Jornada encerrada. Descanso min. 11h.</span>
           </div>
        )}

      </div>
    </div>
  );
};

export default ClockIn;