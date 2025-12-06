import React, { useRef } from 'react';
import { useGame } from '../context/GameContext';
import { User, LogOut, Shield, ChevronRight, Camera, Wallet, Award } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, logout, updateAvatar } = useGame();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        // Simulate upload by just setting a random new avatar from unsplash or just using a local object URL
        const randomId = Math.floor(Math.random() * 1000);
        const newAvatar = `https://i.pravatar.cc/300?u=${randomId}`;
        updateAvatar(newAvatar);
        alert("Avatar Updated Successfully!");
    }
  };

  const MenuItem: React.FC<{ icon: any, text: string, onClick?: () => void, subText?: string }> = ({ icon: Icon, text, onClick, subText }) => (
    <button onClick={onClick} className="w-full bg-slate-800 p-4 rounded-2xl flex items-center justify-between border border-slate-700/50 hover:bg-slate-700 transition-colors group mb-3 shadow-sm">
        <div className="flex items-center gap-4">
            <div className="bg-slate-900 p-3 rounded-xl text-purple-400 group-hover:text-purple-300 group-hover:scale-110 transition-transform">
                <Icon size={20} />
            </div>
            <div className="text-left">
                <span className="block text-slate-200 font-medium">{text}</span>
                {subText && <span className="text-xs text-slate-500">{subText}</span>}
            </div>
        </div>
        <ChevronRight size={18} className="text-slate-600 group-hover:text-white" />
    </button>
  );

  return (
    <div className="p-4 bg-slate-950 min-h-screen pb-24">
      {/* Avatar Section */}
      <div className="flex flex-col items-center py-10 relative">
        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 p-[3px] shadow-2xl shadow-purple-900/50">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
                    {user?.avatar ? (
                        <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <User size={48} className="text-slate-500" />
                    )}
                </div>
            </div>
            <div className="absolute bottom-1 right-1 bg-white text-purple-900 p-2 rounded-full shadow-lg border-2 border-slate-900 group-hover:scale-110 transition-transform">
                <Camera size={16} />
            </div>
        </div>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
        
        <h2 className="text-2xl font-bold text-white mt-4">{user?.email.split('@')[0]}</h2>
        <p className="text-slate-500 text-sm font-mono bg-slate-900 px-3 py-1 rounded-full mt-2 border border-slate-800">
            UID: <span className="text-slate-300">{user?.uid}</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10"><Wallet size={40}/></div>
            <p className="text-slate-400 text-xs uppercase tracking-wider">Total Balance</p>
            <p className="text-white font-black text-xl mt-1">₹{user?.balance.toFixed(2)}</p>
        </div>
        <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-2 opacity-10"><Award size={40}/></div>
            <p className="text-slate-400 text-xs uppercase tracking-wider">Role</p>
            <p className="text-purple-400 font-black text-xl mt-1 uppercase">{user?.role}</p>
        </div>
      </div>

      {/* Menu */}
      <div className="space-y-1">
        <MenuItem icon={Wallet} text="Transaction History" subText="View all deposits and withdrawals" onClick={() => window.location.hash = '#/wallet'} />
        <MenuItem icon={Shield} text="Security Settings" subText="Change password and 2FA" />
        <MenuItem icon={LogOut} text="Logout" onClick={logout} />
      </div>

      <div className="mt-8 text-center">
         <p className="text-slate-700 text-xs">Pro Trade Version 2.0.1</p>
      </div>
    </div>
  );
};

export default Profile;
