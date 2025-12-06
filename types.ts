export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export enum GameType {
  SECONDS_30 = 30,
  SECONDS_60 = 60
}

export enum BetSelection {
  GREEN = 'GREEN',
  VIOLET = 'VIOLET',
  RED = 'RED',
  BIG = 'BIG',
  SMALL = 'SMALL',
  N0 = '0', N1 = '1', N2 = '2', N3 = '3', N4 = '4', 
  N5 = '5', N6 = '6', N7 = '7', N8 = '8', N9 = '9'
}

export enum TransactionType {
  DEPOSIT = 'DEPOSIT',
  WITHDRAW = 'WITHDRAW',
  BET = 'BET',
  WIN = 'WIN'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED'
}

export interface User {
  uid: string;
  email: string;
  password?: string; // For mock auth only
  balance: number;
  role: UserRole;
  avatar?: string;
}

export interface Bet {
  id: string;
  userId: string;
  periodId: string;
  gameType: GameType;
  selection: BetSelection;
  amount: number;
  isWin?: boolean;
  winAmount?: number;
}

export interface GameResult {
  periodId: string;
  number: number;
  color: string; // 'green', 'red', 'violet-red', 'violet-green'
  isBig: boolean;
  timestamp: number;
}

export interface GameState {
  periodId: string;
  timeLeft: number;
  status: 'BETTING' | 'LOCKED' | 'RESULT';
  history: GameResult[];
  activeBets: Bet[];
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  date: string;
  utr?: string; // For deposits
  upiId?: string; // For withdrawals
}

export interface AppSettings {
  upiId: string;
  gameImage30: string;
  gameImage60: string;
}

export interface WinPopupData {
  won: boolean;
  amount: number;
  selection: string;
  resultNumber: number;
}
