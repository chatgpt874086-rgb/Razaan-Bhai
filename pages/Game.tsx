import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { GameType, BetSelection } from '../types';
import { ChevronLeft, Trophy, Clock, X, Info } from 'lucide-react';

const WinLossPopup: React.FC<{ data: { won: boolean, amount: number, resultNumber: number }, onClose: () => void }> = ({ data, onClose }) => {
  const isWin = data.won;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in">
        <div className={`relative w-80 p-6 rounded-3xl border-2 ${isWin ? 'border-yellow-500 bg-gradient-to-b from-yellow-900 to-slate-900' : 'border-slate-600 bg-slate-900'} shadow-2xl text-center transform animate-in zoom-in duration-300`}>
             <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
                <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold shadow-lg border-4 ${isWin ? 'bg-yellow-500 border-yellow-200 text-yellow-900' : 'bg-slate-700 border-slate-500 text-slate-400'}`}>
                    {data.resultNumber}
                </div>
             </div>
             
             <div className="mt-12">
                 <h2 className={`text-3xl font-black italic tracking-wider mb-2 ${isWin ? 'text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-yellow-600' : 'text-slate-400'}`}>
                    {isWin ? 'YOU WON!' : 'YOU LOST'}
                 </h2>
                 {isWin && (
                     <p className="text-4xl font-bold text-white drop-shadow-lg mb-4">
                        ₹{data.amount.toLocaleString()}
                     </p>
                 )}
                 {!isWin && <p className="text-slate-500 mb-6">Better luck next time!</p>}

                 <button onClick={onClose} className={`w-full py-3 rounded-xl font-bold transition-transform active:scale-95 ${isWin ? 'bg-yellow-500 text-yellow-900 hover:bg-yellow-400' : 'bg-slate-700 text-white hover:bg-slate-600'}`}>
                    Close
                 </button>
             </div>
        </div>
    </div>
  );
};

const Game: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const { gameState30, gameState60, placeBet, user, winPopup, clearWinPopup } = useGame();
  
  const gameType = parseInt(type || '30') as GameType;
  const gameState = gameType === 30 ? gameState30 : gameState60;

  const [selectedBet, setSelectedBet] = useState<BetSelection | null>(null);
  const [betAmount, setBetAmount] = useState<number>(10);
  const [showBetModal, setShowBetModal] = useState(false);

  useEffect(() => {
    if (winPopup) {
       const timer = setTimeout(() => {
          clearWinPopup();
       }, 4000);
       return () => clearTimeout(timer);
    }
  }, [winPopup, clearWinPopup]);

  const handleBetClick = (selection: BetSelection) => {
    if (gameState.status === 'LOCKED') return;
    setSelectedBet(selection);
    setShowBetModal(true);
  };

  const confirmBet = async () => {
    if (selectedBet) {
      const success = await placeBet(gameType, selectedBet, betAmount);
      if (success) {
        setShowBetModal(false);
      } else {
        alert("Insufficient Balance");
      }
    }
  };

  const getTimeString = (seconds: number) => {
    return `00:${seconds.toString().padStart(2, '0')}`;
  };

  const getBallColor = (num: number) => {
    if (num === 0) return 'bg-gradient-to-br from-purple-500 to-red-500';
    if (num === 5) return 'bg-gradient-to-br from-purple-500 to-green-500';
    if ([1,3,7,9].includes(num)) return 'bg-green-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-slate-900 pb-24 relative overflow-hidden">
      {winPopup && <WinLossPopup data={winPopup} onClose={clearWinPopup} />}

      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-96 bg-purple-900/20 blur-3xl -z-10 rounded-full pointer-events-none"></div>

      {/* Header */}
      <div className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-lg border-b border-slate-800 p-4 flex items-center justify-between">
        <button onClick={() => navigate('/')} className="text-white p-2 hover:bg-slate-800 rounded-full transition-colors">
          <ChevronLeft />
        </button>
        <div className="text-center">
          <h1 className="font-bold text-lg bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Win Go {gameType}s</h1>
          <div className="flex items-center justify-center gap-2">
            <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400 font-mono">ID: {gameState.periodId}</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-slate-400 uppercase tracking-wider">Balance</p>
          <p className="font-bold text-green-400 text-lg">₹{user?.balance.toLocaleString()}</p>
        </div>
      </div>

      {/* Timer Section */}
      <div className="p-6 flex justify-center">
        <div className={`relative w-full max-w-sm h-32 rounded-2xl border flex items-center justify-center overflow-hidden transition-all duration-500 ${gameState.status === 'LOCKED' ? 'bg-red-900/20 border-red-500/50 shadow-red-900/20' : 'bg-slate-800 border-slate-700 shadow-xl'}`}>
            <div className={`absolute inset-0 opacity-10 ${gameState.status === 'LOCKED' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
            
            {/* Countdown Circles Decoration */}
            <div className="absolute right-0 top-0 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
            <div className="absolute left-0 bottom-0 w-16 h-16 bg-white/5 rounded-full blur-lg"></div>

            <div className="text-center z-10">
                <div className={`flex items-center justify-center space-x-2 mb-2 ${gameState.status === 'LOCKED' ? 'text-red-400' : 'text-blue-400'}`}>
                    <Clock size={18} className={gameState.status === 'LOCKED' ? 'animate-pulse' : ''} />
                    <span className="text-xs uppercase font-bold tracking-widest">{gameState.status === 'LOCKED' ? 'BETS CLOSED' : 'BETS OPEN'}</span>
                </div>
                <div className={`text-5xl font-mono font-black tracking-wider ${gameState.status === 'LOCKED' ? 'text-red-500' : 'text-white'}`}>
                    {getTimeString(gameState.timeLeft)}
                </div>
            </div>
            
            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 h-1.5 bg-slate-700 w-full">
                <div 
                    className={`h-full transition-all duration-1000 ease-linear ${gameState.timeLeft <= 5 ? 'bg-red-500' : 'bg-gradient-to-r from-blue-500 to-purple-500'}`} 
                    style={{ width: `${(gameState.timeLeft / gameType) * 100}%` }}
                ></div>
            </div>
        </div>
      </div>

      {/* Betting Board */}
      <div className={`px-4 transition-all duration-500 ${gameState.status === 'LOCKED' ? 'opacity-40 grayscale pointer-events-none scale-[0.98]' : 'opacity-100 scale-100'}`}>
        
        {/* Colors */}
        <div className="flex gap-3 mb-4">
            <button onClick={() => handleBetClick(BetSelection.GREEN)} className="flex-1 py-4 rounded-xl bg-gradient-to-b from-green-500 to-green-700 shadow-[0_4px_0_rgb(20,83,45)] active:shadow-none active:translate-y-[4px] font-bold text-white transition-all">
                Green
                <span className="block text-[10px] font-medium opacity-80">x2</span>
            </button>
            <button onClick={() => handleBetClick(BetSelection.VIOLET)} className="flex-1 py-4 rounded-xl bg-gradient-to-b from-purple-500 to-purple-700 shadow-[0_4px_0_rgb(88,28,135)] active:shadow-none active:translate-y-[4px] font-bold text-white transition-all">
                Violet
                <span className="block text-[10px] font-medium opacity-80">x4.5</span>
            </button>
            <button onClick={() => handleBetClick(BetSelection.RED)} className="flex-1 py-4 rounded-xl bg-gradient-to-b from-red-500 to-red-700 shadow-[0_4px_0_rgb(127,29,29)] active:shadow-none active:translate-y-[4px] font-bold text-white transition-all">
                Red
                <span className="block text-[10px] font-medium opacity-80">x2</span>
            </button>
        </div>

        {/* Numbers */}
        <div className="grid grid-cols-5 gap-3 mb-4 bg-slate-800/60 backdrop-blur p-4 rounded-3xl border border-slate-700/50">
            {[0,1,2,3,4,5,6,7,8,9].map((num) => (
                <button 
                    key={num}
                    onClick={() => handleBetClick(String(num) as BetSelection)}
                    className={`aspect-square rounded-full font-bold text-xl shadow-lg active:scale-90 transition-transform flex flex-col items-center justify-center ${getBallColor(num)} text-white border-2 border-white/10`}
                >
                    {num}
                </button>
            ))}
        </div>

        {/* Big / Small */}
        <div className="flex gap-3">
            <button onClick={() => handleBetClick(BetSelection.BIG)} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-orange-400 to-orange-600 font-black text-white shadow-lg active:scale-95 transition-transform border border-white/10 flex items-center justify-center gap-2">
                BIG
                <span className="text-[10px] bg-black/20 px-2 rounded">5-9</span>
            </button>
            <button onClick={() => handleBetClick(BetSelection.SMALL)} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-400 to-blue-600 font-black text-white shadow-lg active:scale-95 transition-transform border border-white/10 flex items-center justify-center gap-2">
                SMALL
                <span className="text-[10px] bg-black/20 px-2 rounded">0-4</span>
            </button>
        </div>
      </div>

      {/* History */}
      <div className="mt-6 bg-slate-800 rounded-t-3xl border-t border-slate-700 min-h-[400px]">
        <div className="p-4 border-b border-slate-700 flex items-center gap-2">
             <Trophy size={20} className="text-yellow-500" />
             <h3 className="font-bold text-white">Game History</h3>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-900/50">
                    <tr>
                        <th className="px-4 py-3">Period</th>
                        <th className="px-4 py-3 text-center">Number</th>
                        <th className="px-4 py-3 text-center">Size</th>
                        <th className="px-4 py-3 text-right">Result</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                    {gameState.history.map((res) => (
                        <tr key={res.periodId} className="hover:bg-slate-700/30 transition-colors">
                            <td className="px-4 py-3 font-mono text-slate-400 text-xs">{res.periodId.slice(-6)}</td>
                            <td className="px-4 py-3 text-center">
                                <span className={`font-bold text-lg bg-clip-text text-transparent ${[1,3,7,9].includes(res.number) ? 'bg-gradient-to-b from-green-400 to-green-600' : [0,5].includes(res.number) ? 'bg-gradient-to-b from-purple-400 to-purple-600' : 'bg-gradient-to-b from-red-400 to-red-600'}`}>
                                    {res.number}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                                <span className={`text-xs px-2 py-1 rounded font-bold ${res.isBig ? 'bg-orange-900/50 text-orange-400' : 'bg-blue-900/50 text-blue-400'}`}>
                                    {res.isBig ? 'BIG' : 'SMALL'}
                                </span>
                            </td>
                            <td className="px-4 py-3 flex justify-end gap-1">
                                {res.color.includes('green') && <div className="w-4 h-4 rounded-full bg-green-500 shadow-lg shadow-green-500/50"></div>}
                                {res.color.includes('violet') && <div className="w-4 h-4 rounded-full bg-purple-500 shadow-lg shadow-purple-500/50"></div>}
                                {res.color.includes('red') && <div className="w-4 h-4 rounded-full bg-red-500 shadow-lg shadow-red-500/50"></div>}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

      {/* Bet Modal */}
      {showBetModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-slate-800 w-full max-w-md rounded-3xl p-6 border border-slate-700 shadow-2xl animate-in slide-in-from-bottom duration-300">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-white">Confirm Bet</h3>
                        <p className="text-sm text-slate-400">Select amount for <span className="text-purple-400 font-bold">{selectedBet}</span></p>
                    </div>
                    <button onClick={() => setShowBetModal(false)} className="bg-slate-700 p-2 rounded-full text-slate-400 hover:text-white"><X size={20}/></button>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                    {[10, 100, 500, 1000, 5000, 10000].map(amt => (
                        <button 
                            key={amt}
                            onClick={() => setBetAmount(amt)} 
                            className={`py-3 rounded-xl border font-bold transition-all ${betAmount === amt ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-900/50 scale-105' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                        >
                            ₹{amt}
                        </button>
                    ))}
                </div>
                
                <div className="bg-slate-900 rounded-xl p-4 mb-6 border border-slate-700 flex items-center justify-between">
                     <span className="text-slate-400">Custom Amount</span>
                     <div className="flex items-center gap-1">
                        <span className="text-green-500 font-bold">₹</span>
                        <input 
                            type="number" 
                            value={betAmount} 
                            onChange={(e) => setBetAmount(Number(e.target.value))}
                            className="bg-transparent text-white font-bold text-right outline-none w-24 text-xl"
                        />
                     </div>
                </div>

                <div className="flex gap-3">
                    <button onClick={() => setShowBetModal(false)} className="flex-1 py-4 rounded-xl bg-slate-700 text-slate-300 font-bold">Cancel</button>
                    <button onClick={confirmBet} className="flex-[2] py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold shadow-lg shadow-purple-900/50 active:scale-95 transition-transform">
                        Place Bet ₹{betAmount}
                    </button>
                </div>
                
                <p className="text-center text-xs text-slate-500 mt-4 flex items-center justify-center gap-1">
                    <Info size={12}/> By placing a bet you agree to the rules.
                </p>
            </div>
        </div>
      )}
    </div>
  );
};

export default Game;
