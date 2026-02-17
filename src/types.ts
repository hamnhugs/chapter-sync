export interface Chapter {
  id: string;
  name: string;
  startPage: number;
  endPage: number | null;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  tableName: string;
}

export type AppStep = 'setup' | 'upload' | 'chapters';
