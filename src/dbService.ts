import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DB_FILE = path.join(process.cwd(), 'db.json');

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  joinedDate: string;
}

export interface Analysis {
  id: string;
  userId: string;
  imageName: string;
  imageBase64: string; // original
  detectedImageBase64?: string; // annotated
  length: number;
  width: number;
  height: number;
  volume: number;
  confidence: number;
  accuracy: number;
  processingTime: number; // in ms
  timestamp: string;
  boxCorners?: { x: number; y: number }[];
  markerCorners?: { x: number; y: number }[];
  source?: 'upload' | 'camera';
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: boolean;
}

export interface DatabaseSchema {
  users: User[];
  analyses: Analysis[];
}

// Simple secure hashing using Node's native crypto
export function hashPassword(password: string): string {
  return crypto.createHmac('sha256', 'boxvision-ai-secret-salt').update(password).digest('hex');
}

export class DbService {
  private static initDb() {
    if (!fs.existsSync(DB_FILE)) {
      const initialDb: DatabaseSchema = {
        users: [
          // Pre-populate with a demo user so they can login immediately or register
          {
            id: 'public-user',
            name: 'Public User',
            email: 'public@boxvision.ai',
            passwordHash: hashPassword('password123'),
            joinedDate: new Date().toISOString()
          }
        ],
        analyses: [
          {
            id: 'demo-analysis-1',
            userId: 'public-user',
            imageName: 'cardboard_shipping_box.jpg',
            imageBase64: '', // Empty or placeholder base64
            length: 30.5,
            width: 20.0,
            height: 15.2,
            volume: 9272.0,
            confidence: 94.5,
            accuracy: 92.0,
            processingTime: 840,
            timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
            boxCorners: [
              { x: 150, y: 320 }, { x: 380, y: 350 }, { x: 500, y: 250 }, { x: 270, y: 220 }, // top face
              { x: 150, y: 480 }, { x: 380, y: 510 }, { x: 500, y: 410 }, { x: 270, y: 380 }  // bottom face
            ],
            markerCorners: [
              { x: 80, y: 400 }, { x: 180, y: 420 }, { x: 160, y: 460 }, { x: 60, y: 440 }
            ],
            source: 'upload'
          },
          {
            id: 'demo-analysis-2',
            userId: 'public-user',
            imageName: 'shoe_box.png',
            imageBase64: '',
            length: 33.0,
            width: 18.5,
            height: 12.0,
            volume: 7326.0,
            confidence: 88.0,
            accuracy: 90.5,
            processingTime: 1250,
            timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
            boxCorners: [
              { x: 200, y: 300 }, { x: 420, y: 310 }, { x: 480, y: 230 }, { x: 260, y: 220 },
              { x: 200, y: 420 }, { x: 420, y: 430 }, { x: 480, y: 350 }, { x: 260, y: 340 }
            ],
            markerCorners: [
              { x: 100, y: 380 }, { x: 160, y: 390 }, { x: 150, y: 420 }, { x: 90, y: 410 }
            ],
            source: 'upload'
          }
        ]
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf8');
    }
  }

  private static readDb(): DatabaseSchema {
    this.initDb();
    try {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      console.error('Error reading DB file, returning empty schema:', e);
      return { users: [], analyses: [] };
    }
  }

  private static writeDb(db: DatabaseSchema) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    } catch (e) {
      console.error('Error writing DB file:', e);
    }
  }

  // --- Users CRUD ---
  static getUsers(): User[] {
    return this.readDb().users;
  }

  static getUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  static getUserById(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  static createUser(name: string, email: string, passwordPlainText: string): User {
    const db = this.readDb();
    
    if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('A user with this email already exists.');
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email: email.toLowerCase(),
      passwordHash: hashPassword(passwordPlainText),
      joinedDate: new Date().toISOString()
    };

    db.users.push(newUser);
    this.writeDb(db);
    return newUser;
  }

  // --- Analyses CRUD ---
  static getAnalyses(userId: string): Analysis[] {
    return this.readDb().analyses.filter(a => a.userId === userId);
  }

  static getAnalysisById(id: string): Analysis | undefined {
    return this.readDb().analyses.find(a => a.id === id);
  }

  static createAnalysis(analysis: Omit<Analysis, 'id' | 'timestamp'>): Analysis {
    const db = this.readDb();
    const newAnalysis: Analysis = {
      ...analysis,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString()
    };

    db.analyses.unshift(newAnalysis); // Newest first
    this.writeDb(db);
    return newAnalysis;
  }

  static deleteAnalysis(id: string, userId: string): boolean {
    const db = this.readDb();
    const initialLength = db.analyses.length;
    db.analyses = db.analyses.filter(a => !(a.id === id && a.userId === userId));
    
    if (db.analyses.length < initialLength) {
      this.writeDb(db);
      return true;
    }
    return false;
  }

  static deleteUserAccount(userId: string): boolean {
    const db = this.readDb();
    const userExists = db.users.some(u => u.id === userId);
    if (!userExists) return false;

    db.users = db.users.filter(u => u.id !== userId);
    db.analyses = db.analyses.filter(a => a.userId !== userId);
    this.writeDb(db);
    return true;
  }
}
