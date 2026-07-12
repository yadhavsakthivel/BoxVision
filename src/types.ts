export type Theme = 'light' | 'dark' | 'system';

export interface User {
  id: string;
  name: string;
  email: string;
  joinedDate: string;
}

export interface Analysis {
  id: string;
  userId: string;
  imageName: string;
  imageBase64: string;
  length: number;
  width: number;
  height: number;
  volume: number;
  confidence: number;
  accuracy: number;
  processingTime: number;
  timestamp: string;
  boxCorners?: { x: number; y: number }[];
  markerCorners?: { x: number; y: number }[];
  source?: 'upload' | 'camera';
}

export interface ProfileStats {
  totalUploads: number;
  avgVolume: number;
  avgConfidence: number;
  avgAccuracy: number;
  avgProcessingTime: number;
}

export type ActiveView = 
  | 'home'
  | 'dashboard'
  | 'upload'
  | 'result'
  | 'history'
  | 'analytics'
  | 'profile'
  | 'settings'
  | 'help'
  | 'about';

export interface CalibrationSetting {
  type: 'a4' | 'us-letter' | 'credit-card' | 'coin-quarter' | 'custom';
  customWidth?: number;
  customHeight?: number;
}

export interface ProcessingStep {
  name: string;
  status: 'pending' | 'processing' | 'completed';
  description: string;
}
