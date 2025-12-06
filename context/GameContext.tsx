import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { User, UserRole, GameType, GameState, Bet, BetSelection, GameResult, Transaction, TransactionType, TransactionStatus, AppSettings, WinPopupData } from '../types';

interface GameContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (email: string, password: string) => Promise<boolean>;
  updateAvatar: (url: string) => void;
  gameState30: GameState;
  gameState60: GameState;
  placeBet: (gameType: GameType, selection: BetSelection, amount: number) => Promise<boolean>;
  walletBalance: number;
  transactions: Transaction[];
  requestDeposit: (amount: number, utr: string) => void;
  requestWithdraw: (amount: number, upiId: string, password: string) => boolean;
  adminStats: any;
  settings: AppSettings;
  updateAdminSettings: (settings: AppSettings) => void;
  adminProcessTransaction: (txId: string, approved: boolean) => void;
  allUsers: User[]; 
  winPopup: WinPopupData | null;
  clearWinPopup: () => void;
  setForcedResult: (gameType: GameType, number: number | null) => void;
  forcedResult30: number | null;
  forcedResult60: number | null;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Mock Data Helpers
const generatePeriodId = (gameType: GameType) => {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  // Format: YYYYMMDDHHMM + type
  return `${yyyy}${mm}${dd}${hh}${min}${gameType}`;
};

const getColorForNumber = (num: number): string => {
  if (num === 0) return 'violet-red';
  if (num === 5) return 'violet-green';
  if ([1, 3, 7, 9].includes(num)) return 'green';
  return 'red';
};

const initialGameState = (gameType: GameType): GameState => ({
  periodId: generatePeriodId(gameType),
  timeLeft: gameType,
  status: 'BETTING',
  history: [],
  activeBets: []
});

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([
    { uid: 'admin123', email: 'admin@protrade.com', password: 'admin', balance: 1000000, role: UserRole.ADMIN },
    { uid: 'user1', email: 'user@test.com', password: '123', balance: 5000, role: UserRole.USER }
  ]);
  
  const [gameState30, setGameState30] = useState<GameState>(initialGameState(GameType.SECONDS_30));
  const [gameState60, setGameState60] = useState<GameState>(initialGameState(GameType.SECONDS_60));
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [winPopup, setWinPopup] = useState<WinPopupData | null>(null);

  // Refs for forced results to avoid stale closures in interval
  const forcedResult30Ref = useRef<number | null>(null);
  const forcedResult60Ref = useRef<number | null>(null);
  // State for UI to see what's forced
  const [forcedResult30, setForcedResult30State] = useState<number | null>(null);
  const [forcedResult60, setForcedResult60State] = useState<number | null>(null);

  const [settings, setSettings] = useState<AppSettings>({
    upiId: 'admin@okaxis',
    gameImage30: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?w=800&q=80', // Crypto art
    gameImage60: 'https://images.unsplash.com/photo-1621504450168-38f64731993e?w=800&q=80' // Charts
  });

  // Simulate Login
  const login = async (email: string, pass: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 800)); 
    const found = users.find(u => u.email === email && u.password === pass);
    if (found) {
      setUser(found);
      return true;
    }
    return false;
  };

  const register = async (email: string, pass: string): Promise<boolean> => {
    await new Promise(r => setTimeout(r, 800));
    if (users.find(u => u.email === email)) return false;
    const newUser: User = {
      uid: Math.random().toString(36).substr(2, 9),
      email,
      password: pass,
      balance: 100, // Sign up bonus
      role: UserRole.USER
    };
    setUsers([...users, newUser]);
    setUser(newUser);
    return true;
  };

  const logout = () => setUser(null);

  const updateAvatar = (url: string) => {
    if(user) {
        const updated = { ...user, avatar: url };
        setUser(updated);
        setUsers(users.map(u => u.uid === user.uid ? updated : u));
    }
  };

  const setForcedResult = (gameType: GameType, number: number | null) => {
    if (gameType === GameType.SECONDS_30) {
        forcedResult30Ref.current = number;
        setForcedResult30State(number);
    } else {
        forcedResult60Ref.current = number;
        setForcedResult60State(number);
    }
  };

  // --- GAME LOGIC ENGINE ---
  const processGameStep = (prev: GameState, type: GameType): GameState => {
    let newState = { ...prev };
    
    // Decrement time
    newState.timeLeft -= 1;

    // Phase: Betting -> Locked
    if (newState.timeLeft <= 5 && newState.status === 'BETTING') {
      newState.status = 'LOCKED';
    }

    // Phase: End of Round -> Result
    if (newState.timeLeft <= 0) {
      // 1. Determine Winning Number
      let winningNumber: number;
      
      const forcedRef = type === GameType.SECONDS_30 ? forcedResult30Ref : forcedResult60Ref;

      if (forcedRef.current !== null) {
          // ADMIN OVERRIDE
          winningNumber = forcedRef.current;
          // Reset forced result
          forcedRef.current = null;
          if (type === GameType.SECONDS_30) setForcedResult30State(null);
          else setForcedResult60State(null);
      } else {
          // AI LOGIC (Profit Optimization)
          const bets = newState.activeBets;
          const betsOnSmall = bets.filter(b => b.selection === 'SMALL').reduce((acc, b) => acc + b.amount, 0);
          const betsOnBig = bets.filter(b => b.selection === 'BIG').reduce((acc, b) => acc + b.amount, 0);
          
          if (betsOnSmall > betsOnBig) {
             winningNumber = Math.floor(Math.random() * 5) + 5; // Big wins (5-9)
          } else if (betsOnBig > betsOnSmall) {
             winningNumber = Math.floor(Math.random() * 5); // Small wins (0-4)
          } else {
             winningNumber = Math.floor(Math.random() * 10); // Random
          }
      }

      const isBig = winningNumber >= 5;
      const color = getColorForNumber(winningNumber);

      const result: GameResult = {
        periodId: newState.periodId,
        number: winningNumber,
        color,
        isBig,
        timestamp: Date.now()
      };

      // 2. Calculate Winnings
      let totalWon = 0;
      let userWon = false;
      let lastSelection = '';
      const bets = newState.activeBets;

      bets.forEach(bet => {
        let win = false;
        let multiplier = 0;

        if (bet.selection === String(winningNumber)) { win = true; multiplier = 9; }
        else if (bet.selection === 'BIG' && isBig) { win = true; multiplier = 2; }
        else if (bet.selection === 'SMALL' && !isBig) { win = true; multiplier = 2; }
        else if (bet.selection === 'GREEN' && color.includes('green')) { win = true; multiplier = color === 'violet-green' ? 1.5 : 2; }
        else if (bet.selection === 'RED' && color.includes('red')) { win = true; multiplier = color === 'violet-red' ? 1.5 : 2; }
        else if (bet.selection === 'VIOLET' && color.includes('violet')) { win = true; multiplier = 4.5; }

        if (win && user && bet.userId === user.uid) {
           const winAmt = bet.amount * multiplier;
           totalWon += winAmt;
           userWon = true;
           lastSelection = bet.selection;
        }
      });

      if (user) {
         const userBetInRound = bets.some(b => b.userId === user.uid);
         if (userBetInRound) {
            setWinPopup({
                won: userWon,
                amount: totalWon,
                selection: lastSelection || 'BET',
                resultNumber: winningNumber
            });
            if (totalWon > 0) {
                const newBal = user.balance + totalWon;
                setUser({ ...user, balance: newBal });
                setUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, balance: newBal } : u));
            }
         }
      }

      // Reset for next round
      newState.history = [result, ...newState.history].slice(0, 50); 
      newState.activeBets = [];
      newState.status = 'BETTING';
      newState.timeLeft = type;
      newState.periodId = generatePeriodId(type);
    }

    return newState;
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setGameState30(prev => processGameStep(prev, GameType.SECONDS_30));
      setGameState60(prev => processGameStep(prev, GameType.SECONDS_60));
    }, 1000);
    return () => clearInterval(timer);
  }, [user]); 

  const placeBet = async (gameType: GameType, selection: BetSelection, amount: number): Promise<boolean> => {
    if (!user || user.balance < amount) return false;

    const newBalance = user.balance - amount;
    setUser({ ...user, balance: newBalance });
    setUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, balance: newBalance } : u));

    const newBet: Bet = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.uid,
      periodId: gameType === 30 ? gameState30.periodId : gameState60.periodId,
      gameType,
      selection,
      amount
    };

    if (gameType === 30) {
      setGameState30(prev => ({ ...prev, activeBets: [...prev.activeBets, newBet] }));
    } else {
      setGameState60(prev => ({ ...prev, activeBets: [...prev.activeBets, newBet] }));
    }

    return true;
  };

  const requestDeposit = (amount: number, utr: string) => {
    if (!user) return;
    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.uid,
      type: TransactionType.DEPOSIT,
      amount,
      status: TransactionStatus.PENDING,
      date: new Date().toISOString(),
      utr
    };
    setTransactions([newTx, ...transactions]);
  };

  const requestWithdraw = (amount: number, upiId: string, pass: string): boolean => {
    if (!user || user.balance < amount || user.password !== pass) return false;
    setUser({ ...user, balance: user.balance - amount });
    setUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, balance: u.balance - amount } : u));

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.uid,
      type: TransactionType.WITHDRAW,
      amount,
      status: TransactionStatus.PENDING,
      date: new Date().toISOString(),
      upiId
    };
    setTransactions([newTx, ...transactions]);
    return true;
  };

  const adminProcessTransaction = (txId: string, approved: boolean) => {
    const tx = transactions.find(t => t.id === txId);
    if (!tx) return;

    if (tx.type === TransactionType.DEPOSIT && approved) {
      setUsers(prev => prev.map(u => {
        if (u.uid === tx.userId) return { ...u, balance: u.balance + tx.amount };
        return u;
      }));
      if (user && user.uid === tx.userId) {
        setUser(prev => prev ? { ...prev, balance: prev.balance + tx.amount } : null);
      }
    } else if (tx.type === TransactionType.WITHDRAW && !approved) {
      // Refund
      setUsers(prev => prev.map(u => {
        if (u.uid === tx.userId) return { ...u, balance: u.balance + tx.amount };
        return u;
      }));
      if (user && user.uid === tx.userId) {
        setUser(prev => prev ? { ...prev, balance: prev.balance + tx.amount } : null);
      }
    }
    setTransactions(prev => prev.map(t => t.id === txId ? { ...t, status: approved ? TransactionStatus.APPROVED : TransactionStatus.REJECTED } : t));
  };

  const updateAdminSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
  };

  return (
    <GameContext.Provider value={{
      user, login, logout, register, updateAvatar,
      gameState30, gameState60, placeBet,
      walletBalance: user?.balance || 0,
      transactions, requestDeposit, requestWithdraw,
      adminStats: { totalUsers: users.length, systemBalance: users.reduce((a, b) => a + b.balance, 0) },
      settings, updateAdminSettings,
      adminProcessTransaction,
      allUsers: users,
      winPopup,
      clearWinPopup: () => setWinPopup(null),
      setForcedResult, forcedResult30, forcedResult60
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within a GameProvider');
  return context;
};
