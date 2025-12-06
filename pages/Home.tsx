import React from 'react';
import { useGame } from '../context/GameContext';
import { useNavigate } from 'react-router-dom';
import { Wallet, Clock, Trophy, ChevronRight } from 'lucide-react';

const GameCard: React.FC<{ title: string; time: string; image: string; type: number; onClick: () => void }> = ({ title, time, image, type, onClick }) => (
  <div onClick={onClick} className="group relative bg-slate-800 rounded-3xl overflow-hidden shadow-lg border border-slate-700 active:scale-95 transition-all cursor-pointer h-48">
    <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-transparent"></div>
    
    <div className="absolute bottom-0 left-0 w-full p-4">
      <div className="flex justify-between items-end">
        <div>
           <div className="flex items-center text-xs text-purple-300 bg-purple-900/80 backdrop-blur px-2 py-1 rounded-lg w-fit mb-2 border border-purple-500/30">
              <Clock size={12} className="mr-1" />
              {time}
           </div>
           <h3 className="text-xl font-black text-white leading-none">{title}</h3>
        </div>
        <div className="bg-white/10 p-2 rounded-full backdrop-blur-sm border border-white/20">
            <ChevronRight size={20} className="text-white" />
        </div>
      </div>
    </div>
  </div>
);

const Home: React.FC = () => {
  const { user, settings } = useGame();
  const navigate = useNavigate();

  return (
    <div className="p-5 space-y-8 pb-24">
      {/* Header */}
      <div className="flex justify-between items-center">
         <div>
            <h1 className="text-2xl font-bold text-white">Hello, {user?.email.split('@')[0]}</h1>
            <p className="text-slate-400 text-sm">Let's make some profit today!</p>
         </div>
         <div onClick={() => navigate('/profile')} className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 overflow-hidden cursor-pointer">
            {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-purple-600"></div>}
         </div>
      </div>

      {/* Balance Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 to-indigo-700 p-6 rounded-[2rem] shadow-2xl shadow-purple-900/40">
        <div className="absolute top-0 right-0 p-8 opacity-20 transform translate-x-4 -translate-y-4">
            <Wallet size={100} color="white" />
        </div>
        <div className="relative z-10">
            <p className="text-purple-200 text-sm font-medium uppercase tracking-wider mb-1">Total Assets</p>
            <h2 className="text-4xl font-black text-white tracking-tight">₹ {user?.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h2>
            <div className="flex gap-3 mt-6">
                <button onClick={() => navigate('/wallet')} className="flex-1 bg-white/20 backdrop-blur-md hover:bg-white/30 text-white py-2.5 rounded-xl text-sm font-bold transition-colors">
                    Deposit
                </button>
                 <button onClick={() => navigate('/wallet')} className="flex-1 bg-black/20 backdrop-blur-md hover:bg-black/30 text-white py-2.5 rounded-xl text-sm font-bold transition-colors">
                    Withdraw
                </button>
            </div>
        </div>
      </div>

      {/* Games Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-200 font-bold text-lg">Live Market</h3>
            <span className="text-xs text-slate-500 bg-slate-900 px-2 py-1 rounded-lg border border-slate-800 animate-pulse">● Live</span>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <GameCard 
            title="Wingo 30s" 
            time="30 Seconds" 
            image={settings.gameImage30}
            type={30}
            onClick={() => navigate('/game/30')} 
          />
          <GameCard 
            title="Wingo 1 min" 
            time="60 Seconds" 
            image={settings.gameImage60}
            type={60}
            onClick={() => navigate('/game/60')} 
          />
        </div>
      </div>
      
      {/* Quick Info */}
      <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 flex items-start gap-4">
        <div className="bg-yellow-500/10 p-3 rounded-full text-yellow-500">
            <Trophy size={24} />
        </div>
        <div>
            <h4 className="text-white font-bold text-sm">Pro Tip</h4>
            <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                Use the Martingale strategy: If you lose, double your bet on the same color. If you win, reset to base amount.
            </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
