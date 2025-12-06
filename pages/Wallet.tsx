import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { TransactionType, TransactionStatus } from '../types';
import { ArrowDownLeft, ArrowUpRight, History, QrCode, CreditCard, Copy } from 'lucide-react';

const Wallet: React.FC = () => {
  const { walletBalance, requestDeposit, requestWithdraw, transactions, settings } = useGame();
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'history'>('deposit');
  
  // Deposit State
  const [depositAmount, setDepositAmount] = useState(500);
  const [utr, setUtr] = useState('');

  // Withdraw State
  const [withdrawAmount, setWithdrawAmount] = useState(0);
  const [upiId, setUpiId] = useState('');
  const [password, setPassword] = useState('');

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (utr.length < 12) return alert("Invalid UTR");
    requestDeposit(depositAmount, utr);
    alert("Deposit Request Submitted");
    setUtr('');
    setActiveTab('history');
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const success = requestWithdraw(withdrawAmount, upiId, password);
    if (success) {
      alert("Withdrawal Request Submitted");
      setActiveTab('history');
      setWithdrawAmount(0);
      setPassword('');
    } else {
      alert("Failed. Check Balance or Password.");
    }
  };

  return (
    <div className="p-4 min-h-screen bg-slate-900 pb-24">
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-3xl border border-slate-700 shadow-xl mb-6 text-center">
        <p className="text-slate-400 text-xs uppercase tracking-widest font-bold">Total Balance</p>
        <h2 className="text-4xl font-black text-white mt-2">₹ {walletBalance.toLocaleString()}</h2>
      </div>

      {/* Tabs */}
      <div className="flex bg-slate-800 rounded-2xl p-1 mb-6 border border-slate-700">
        {['deposit', 'withdraw', 'history'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 py-3 text-sm font-bold rounded-xl capitalize transition-all ${
              activeTab === tab 
                ? 'bg-slate-600 text-white shadow-lg' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Deposit Tab */}
        {activeTab === 'deposit' && (
          <div className="bg-slate-800/50 rounded-3xl p-6 border border-slate-700 shadow-lg">
            <div className="flex flex-col items-center mb-8">
                <div className="bg-white p-4 rounded-2xl shadow-xl shadow-white/10">
                    <QrCode size={160} color="black" />
                </div>
                <div className="flex items-center mt-6 bg-slate-900 pl-4 pr-2 py-3 rounded-xl border border-slate-700 w-full max-w-xs justify-between group cursor-pointer hover:border-slate-500 transition-colors" onClick={() => navigator.clipboard.writeText(settings.upiId)}>
                    <span className="text-slate-300 font-mono text-sm">{settings.upiId}</span>
                    <div className="bg-slate-800 p-2 rounded-lg text-slate-400 group-hover:text-white group-hover:bg-slate-700">
                        <Copy size={16} />
                    </div>
                </div>
                <p className="text-xs text-slate-500 mt-2 text-center w-64">Scan QR or Copy UPI ID to make payment. Enter UTR below.</p>
            </div>
            
            <form onSubmit={handleDeposit} className="space-y-5">
                <div>
                    <label className="text-xs text-slate-400 ml-1 font-bold uppercase">Amount</label>
                    <input type="number" value={depositAmount} onChange={e => setDepositAmount(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-green-500 outline-none transition-colors font-bold" />
                </div>
                <div>
                    <label className="text-xs text-slate-400 ml-1 font-bold uppercase">UTR / Ref Number</label>
                    <input type="text" value={utr} onChange={e => setUtr(e.target.value)} placeholder="12 Digit UTR Number" className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-green-500 outline-none transition-colors" required />
                </div>
                <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-green-900/50 active:scale-95">Submit Deposit Request</button>
            </form>
          </div>
        )}

        {/* Withdraw Tab */}
        {activeTab === 'withdraw' && (
          <div className="bg-slate-800/50 rounded-3xl p-6 border border-slate-700 shadow-lg">
            <form onSubmit={handleWithdraw} className="space-y-5">
                <div>
                    <label className="text-xs text-slate-400 ml-1 font-bold uppercase">Withdraw Amount</label>
                    <input type="number" value={withdrawAmount} onChange={e => setWithdrawAmount(Number(e.target.value))} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-red-500 outline-none transition-colors font-bold" />
                </div>
                <div>
                    <label className="text-xs text-slate-400 ml-1 font-bold uppercase">Your UPI ID / Bank</label>
                    <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="user@upi" className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-red-500 outline-none transition-colors" required />
                </div>
                 <div>
                    <label className="text-xs text-slate-400 ml-1 font-bold uppercase">Login Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl p-4 text-white focus:border-red-500 outline-none transition-colors" required />
                </div>
                <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-red-900/50 active:scale-95">Request Withdraw</button>
            </form>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="space-y-3">
             {transactions.length === 0 && <p className="text-center text-slate-500 mt-10">No transactions found.</p>}
             {transactions.map(tx => (
                 <div key={tx.id} className="bg-slate-800 p-4 rounded-2xl flex items-center justify-between border border-slate-700 hover:bg-slate-700/50 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-full ${tx.type === TransactionType.DEPOSIT ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
                            {tx.type === TransactionType.DEPOSIT ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                        </div>
                        <div>
                            <p className="font-bold text-white capitalize text-sm">{tx.type}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{new Date(tx.date).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className={`font-black ${tx.type === TransactionType.DEPOSIT ? 'text-green-400' : 'text-red-400'}`}>
                            {tx.type === TransactionType.DEPOSIT ? '+' : '-'} ₹{tx.amount}
                        </p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${
                            tx.status === TransactionStatus.APPROVED ? 'bg-green-900 text-green-300' :
                            tx.status === TransactionStatus.REJECTED ? 'bg-red-900 text-red-300' :
                            'bg-yellow-900 text-yellow-300'
                        }`}>
                            {tx.status}
                        </span>
                    </div>
                 </div>
             ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wallet;
