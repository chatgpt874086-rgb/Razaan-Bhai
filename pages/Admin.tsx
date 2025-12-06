import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { TransactionType, TransactionStatus, GameType } from '../types';
import { Users, DollarSign, Activity, Check, X, Settings, Save, Gamepad2, AlertTriangle } from 'lucide-react';

const Admin: React.FC = () => {
  const { adminStats, transactions, adminProcessTransaction, gameState30, gameState60, allUsers, settings, updateAdminSettings, setForcedResult, forcedResult30, forcedResult60 } = useGame();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'game_control' | 'requests' | 'users' | 'settings'>('dashboard');
  
  // Local state for settings form
  const [upiId, setUpiId] = useState(settings.upiId);
  const [img30, setImg30] = useState(settings.gameImage30);
  const [img60, setImg60] = useState(settings.gameImage60);

  const handleSaveSettings = () => {
    updateAdminSettings({
        upiId,
        gameImage30: img30,
        gameImage60: img60
    });
    alert("Settings Saved Successfully!");
  };

  const getBetsSummary = (gameType: GameType) => {
    const bets = gameType === 30 ? gameState30.activeBets : gameState60.activeBets;
    const totalBetAmount = bets.reduce((acc, b) => acc + b.amount, 0);
    const bigBets = bets.filter(b => b.selection === 'BIG').reduce((acc, b) => acc + b.amount, 0);
    const smallBets = bets.filter(b => b.selection === 'SMALL').reduce((acc, b) => acc + b.amount, 0);
    const greenBets = bets.filter(b => b.selection === 'GREEN').reduce((acc, b) => acc + b.amount, 0);
    const redBets = bets.filter(b => b.selection === 'RED').reduce((acc, b) => acc + b.amount, 0);
    const violetBets = bets.filter(b => b.selection === 'VIOLET').reduce((acc, b) => acc + b.amount, 0);
    
    return { total: totalBetAmount, big: bigBets, small: smallBets, green: greenBets, red: redBets, violet: violetBets };
  };

  const summary30 = getBetsSummary(30);
  const summary60 = getBetsSummary(60);

  const pendingTransactions = transactions.filter(t => t.status === TransactionStatus.PENDING);

  return (
    <div className="p-4 bg-slate-900 min-h-screen pb-24">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-black text-white italic tracking-wider">ADMIN PANEL</h1>
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg">SUPER ADMIN</div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-2">
        {['dashboard', 'game_control', 'requests', 'users', 'settings'].map(tab => (
           <button 
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 rounded-full capitalize whitespace-nowrap text-xs font-bold transition-all border ${activeTab === tab ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-900/50' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
           >
              {tab.replace('_', ' ')}
           </button>
        ))}
      </div>

      {/* Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6 animate-in fade-in">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
                    <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Users size={16} />
                        <span className="text-xs font-bold uppercase">Total Users</span>
                    </div>
                    <p className="text-3xl font-black text-white">{adminStats.totalUsers}</p>
                </div>
                <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
                    <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <DollarSign size={16} />
                        <span className="text-xs font-bold uppercase">System Bal</span>
                    </div>
                    <p className="text-3xl font-black text-green-400">₹{adminStats.systemBalance.toLocaleString()}</p>
                </div>
            </div>

            {/* Live Monitor */}
            <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
                <h3 className="flex items-center gap-2 font-bold text-white mb-4">
                    <Activity size={18} className="text-blue-400" />
                    Live Activity
                </h3>
                <div className="space-y-4">
                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                        <div className="flex justify-between items-center mb-2">
                             <span className="text-slate-400 text-xs font-bold uppercase">30s Game</span>
                             <span className={`text-xs font-bold ${gameState30.status === 'LOCKED' ? 'text-red-500' : 'text-green-500'}`}>{gameState30.status} ({gameState30.timeLeft}s)</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="bg-slate-800 p-2 rounded-lg"><p className="text-[10px] text-slate-500">Total Bet</p><p className="text-white font-bold">₹{summary30.total}</p></div>
                            <div className="bg-slate-800 p-2 rounded-lg"><p className="text-[10px] text-slate-500">Big</p><p className="text-orange-400 font-bold">₹{summary30.big}</p></div>
                            <div className="bg-slate-800 p-2 rounded-lg"><p className="text-[10px] text-slate-500">Small</p><p className="text-blue-400 font-bold">₹{summary30.small}</p></div>
                        </div>
                    </div>
                    <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
                        <div className="flex justify-between items-center mb-2">
                             <span className="text-slate-400 text-xs font-bold uppercase">60s Game</span>
                             <span className={`text-xs font-bold ${gameState60.status === 'LOCKED' ? 'text-red-500' : 'text-green-500'}`}>{gameState60.status} ({gameState60.timeLeft}s)</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="bg-slate-800 p-2 rounded-lg"><p className="text-[10px] text-slate-500">Total Bet</p><p className="text-white font-bold">₹{summary60.total}</p></div>
                            <div className="bg-slate-800 p-2 rounded-lg"><p className="text-[10px] text-slate-500">Big</p><p className="text-orange-400 font-bold">₹{summary60.big}</p></div>
                            <div className="bg-slate-800 p-2 rounded-lg"><p className="text-[10px] text-slate-500">Small</p><p className="text-blue-400 font-bold">₹{summary60.small}</p></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}

      {/* Game Control (God Mode) */}
      {activeTab === 'game_control' && (
          <div className="space-y-6 animate-in fade-in">
              {/* 30s Control */}
              <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                  <div className="bg-slate-900/50 p-4 border-b border-slate-700 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                          <Gamepad2 size={18} className="text-purple-400"/>
                          <h3 className="font-bold text-white">30s Controller</h3>
                      </div>
                      <div className="text-xs font-mono text-slate-400">{gameState30.periodId}</div>
                  </div>
                  <div className="p-4">
                      <div className="flex items-center justify-between mb-4 bg-slate-900 p-3 rounded-xl border border-slate-700">
                          <span className="text-xs text-slate-400 uppercase font-bold">Status</span>
                          <span className={`${gameState30.status === 'LOCKED' ? 'text-red-500' : 'text-green-500'} font-black font-mono`}>{gameState30.timeLeft}s</span>
                      </div>
                      
                      <p className="text-xs text-slate-400 mb-2 font-bold uppercase">Force Result (Next Round)</p>
                      <div className="grid grid-cols-5 gap-2 mb-4">
                          {[0,1,2,3,4,5,6,7,8,9].map(num => (
                              <button 
                                key={num}
                                onClick={() => setForcedResult(30, num)}
                                className={`py-2 rounded-lg font-bold border transition-all ${forcedResult30 === num ? 'bg-purple-600 border-purple-400 text-white shadow-[0_0_15px_rgba(147,51,234,0.5)] scale-105' : 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600'}`}
                              >
                                {num}
                              </button>
                          ))}
                      </div>
                      {forcedResult30 !== null && (
                          <div className="bg-yellow-900/20 border border-yellow-500/50 p-3 rounded-lg flex items-center gap-2">
                              <AlertTriangle size={16} className="text-yellow-500" />
                              <span className="text-yellow-200 text-xs">Result Forced to: <strong>{forcedResult30}</strong></span>
                              <button onClick={() => setForcedResult(30, null)} className="ml-auto text-xs underline text-yellow-500">Clear</button>
                          </div>
                      )}
                  </div>
              </div>

               {/* 60s Control */}
              <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
                  <div className="bg-slate-900/50 p-4 border-b border-slate-700 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                          <Gamepad2 size={18} className="text-blue-400"/>
                          <h3 className="font-bold text-white">60s Controller</h3>
                      </div>
                      <div className="text-xs font-mono text-slate-400">{gameState60.periodId}</div>
                  </div>
                  <div className="p-4">
                      <div className="flex items-center justify-between mb-4 bg-slate-900 p-3 rounded-xl border border-slate-700">
                          <span className="text-xs text-slate-400 uppercase font-bold">Status</span>
                          <span className={`${gameState60.status === 'LOCKED' ? 'text-red-500' : 'text-green-500'} font-black font-mono`}>{gameState60.timeLeft}s</span>
                      </div>
                      
                      <p className="text-xs text-slate-400 mb-2 font-bold uppercase">Force Result (Next Round)</p>
                      <div className="grid grid-cols-5 gap-2 mb-4">
                          {[0,1,2,3,4,5,6,7,8,9].map(num => (
                              <button 
                                key={num}
                                onClick={() => setForcedResult(60, num)}
                                className={`py-2 rounded-lg font-bold border transition-all ${forcedResult60 === num ? 'bg-blue-600 border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.5)] scale-105' : 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600'}`}
                              >
                                {num}
                              </button>
                          ))}
                      </div>
                      {forcedResult60 !== null && (
                          <div className="bg-yellow-900/20 border border-yellow-500/50 p-3 rounded-lg flex items-center gap-2">
                              <AlertTriangle size={16} className="text-yellow-500" />
                              <span className="text-yellow-200 text-xs">Result Forced to: <strong>{forcedResult60}</strong></span>
                              <button onClick={() => setForcedResult(60, null)} className="ml-auto text-xs underline text-yellow-500">Clear</button>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-4 animate-in fade-in">
            {pendingTransactions.length === 0 && (
                <div className="text-center py-10 opacity-50">
                    <Check size={40} className="mx-auto mb-2 text-slate-500" />
                    <p className="text-slate-500">All caught up! No pending requests.</p>
                </div>
            )}
            {pendingTransactions.map(tx => (
                <div key={tx.id} className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-lg">
                    <div className="flex justify-between mb-3 border-b border-slate-700 pb-2">
                        <span className={`font-black uppercase tracking-wider ${tx.type === TransactionType.DEPOSIT ? 'text-green-400' : 'text-red-400'}`}>{tx.type}</span>
                        <span className="text-white font-mono font-bold text-lg">₹{tx.amount}</span>
                    </div>
                    <div className="text-xs text-slate-400 mb-4 space-y-2 font-mono">
                        <div className="flex justify-between"><span>User:</span> <span className="text-white">{tx.userId}</span></div>
                        {tx.utr && <div className="flex justify-between"><span>UTR:</span> <span className="text-yellow-200">{tx.utr}</span></div>}
                        {tx.upiId && <div className="flex justify-between"><span>UPI:</span> <span className="text-blue-200">{tx.upiId}</span></div>}
                        <div className="flex justify-between"><span>Date:</span> <span>{new Date(tx.date).toLocaleTimeString()}</span></div>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => adminProcessTransaction(tx.id, true)} className="flex-1 bg-green-600 hover:bg-green-500 py-3 rounded-xl flex items-center justify-center text-white font-bold transition-colors">
                            <Check size={18} className="mr-2"/> Approve
                        </button>
                         <button onClick={() => adminProcessTransaction(tx.id, false)} className="flex-1 bg-red-600 hover:bg-red-500 py-3 rounded-xl flex items-center justify-center text-white font-bold transition-colors">
                            <X size={18} className="mr-2"/> Reject
                        </button>
                    </div>
                </div>
            ))}
        </div>
      )}

      {/* Users */}
      {activeTab === 'users' && (
          <div className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 animate-in fade-in shadow-lg">
              <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-400 uppercase bg-slate-900/50">
                      <tr>
                          <th className="px-4 py-4 font-bold">User Details</th>
                          <th className="px-4 py-4 font-bold text-right">Balance</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                      {allUsers.map(u => (
                          <tr key={u.uid} className="hover:bg-slate-700/50 transition-colors">
                              <td className="px-4 py-4">
                                  <div className="text-white font-bold">{u.email.split('@')[0]}</div>
                                  <div className="text-xs text-slate-500 font-mono mt-0.5">{u.uid}</div>
                                  <div className="mt-1">
                                      <span className={`text-[10px] px-2 py-0.5 rounded ${u.role === 'ADMIN' ? 'bg-purple-900 text-purple-200' : 'bg-slate-700 text-slate-300'}`}>{u.role}</span>
                                  </div>
                              </td>
                              <td className="px-4 py-4 text-right">
                                  <span className="text-green-400 font-mono font-bold">₹{u.balance}</span>
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      )}

      {/* Settings */}
      {activeTab === 'settings' && (
        <div className="space-y-6 animate-in fade-in">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
                <h3 className="flex items-center gap-2 font-bold text-white mb-6">
                    <Settings size={20} className="text-slate-400" />
                    Global Configuration
                </h3>
                
                <div className="space-y-5">
                    <div>
                        <label className="text-xs text-slate-400 font-bold uppercase mb-2 block">Admin UPI ID (For Deposits)</label>
                        <input 
                            type="text" 
                            value={upiId} 
                            onChange={e => setUpiId(e.target.value)} 
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-purple-500 outline-none transition-colors"
                        />
                    </div>

                    <div>
                        <label className="text-xs text-slate-400 font-bold uppercase mb-2 block">30s Game Image URL</label>
                        <input 
                            type="text" 
                            value={img30} 
                            onChange={e => setImg30(e.target.value)} 
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-purple-500 outline-none transition-colors"
                        />
                        <div className="mt-2 h-20 rounded-lg overflow-hidden border border-slate-700 w-full">
                            <img src={img30} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                    </div>

                     <div>
                        <label className="text-xs text-slate-400 font-bold uppercase mb-2 block">60s Game Image URL</label>
                        <input 
                            type="text" 
                            value={img60} 
                            onChange={e => setImg60(e.target.value)} 
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-purple-500 outline-none transition-colors"
                        />
                         <div className="mt-2 h-20 rounded-lg overflow-hidden border border-slate-700 w-full">
                            <img src={img60} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                    </div>

                    <button onClick={handleSaveSettings} className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-900/50 transition-all active:scale-95">
                        <Save size={20} />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
