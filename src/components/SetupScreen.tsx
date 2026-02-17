import { useState } from 'react';
import type { SupabaseConfig } from '../types';

interface Props {
  onComplete: (config: SupabaseConfig) => void;
}

export function SetupScreen({ onComplete }: Props) {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [tableName, setTableName] = useState('chapters');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url && anonKey && tableName) {
      onComplete({ url, anonKey, tableName });
    }
  };

  return (
    <div className="flex items-center justify-center h-full p-4">
      <div className="bg-gray-800 rounded-xl p-8 max-w-md w-full shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-2">Connect to Supabase</h2>
        <p className="text-gray-400 mb-6 text-sm">
          Enter your Supabase credentials. They'll be saved locally.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Supabase URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://xxx.supabase.co"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Anon Key
            </label>
            <input
              type="password"
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJ..."
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-green-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Table Name
            </label>
            <input
              type="text"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              placeholder="chapters"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-green-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors mt-6"
          >
            Connect & Continue
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-900 rounded-lg">
          <p className="text-xs text-gray-500 mb-2">Required table schema:</p>
          <pre className="text-xs text-gray-400 overflow-x-auto">
{`CREATE TABLE chapters (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  book_title TEXT,
  chapter_title TEXT,
  start_page INTEGER,
  end_page INTEGER,
  content_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);`}
          </pre>
        </div>
      </div>
    </div>
  );
}
