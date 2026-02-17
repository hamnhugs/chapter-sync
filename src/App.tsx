import { useState, useEffect } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { UploadScreen } from './components/UploadScreen';
import { ChapterScreen } from './components/ChapterScreen';
import type { AppStep, SupabaseConfig } from './types';

function App() {
  const [step, setStep] = useState<AppStep>('setup');
  const [config, setConfig] = useState<SupabaseConfig | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [bookTitle, setBookTitle] = useState('');

  useEffect(() => {
    // Check URL params first (bot-generated "book link")
    const params = new URLSearchParams(window.location.search);
    const urlSupabaseUrl = params.get('url');
    const urlAnonKey = params.get('key');
    const urlTable = params.get('table');

    if (urlSupabaseUrl && urlAnonKey) {
      const urlConfig: SupabaseConfig = {
        url: decodeURIComponent(urlSupabaseUrl),
        anonKey: decodeURIComponent(urlAnonKey),
        tableName: urlTable ? decodeURIComponent(urlTable) : 'chapters',
      };
      setConfig(urlConfig);
      localStorage.setItem('supabaseConfig', JSON.stringify(urlConfig));
      setStep('upload');
      // Clean URL so credentials aren't visible in browser bar
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }

    // Fall back to localStorage
    const saved = localStorage.getItem('supabaseConfig');
    if (saved) {
      const parsed = JSON.parse(saved);
      setConfig(parsed);
      setStep('upload');
    }
  }, []);

  const handleSetupComplete = (newConfig: SupabaseConfig) => {
    setConfig(newConfig);
    localStorage.setItem('supabaseConfig', JSON.stringify(newConfig));
    setStep('upload');
  };

  const handleFileUpload = (file: File, title: string) => {
    setPdfFile(file);
    setBookTitle(title);
    setStep('chapters');
  };

  const handleBack = () => {
    if (step === 'chapters') {
      setStep('upload');
      setPdfFile(null);
    } else if (step === 'upload') {
      setStep('setup');
    }
  };

  const handleReset = () => {
    localStorage.removeItem('supabaseConfig');
    setConfig(null);
    setPdfFile(null);
    setBookTitle('');
    setStep('setup');
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-white">📚 Chapter Sync</h1>
          {step !== 'setup' && (
            <button
              onClick={handleBack}
              className="text-gray-400 hover:text-white text-sm"
            >
              ← Back
            </button>
          )}
        </div>
        {config && (
          <button
            onClick={handleReset}
            className="text-gray-500 hover:text-gray-300 text-sm"
          >
            Reset Config
          </button>
        )}
      </header>

      <main className="h-[calc(100vh-57px)]">
        {step === 'setup' && <SetupScreen onComplete={handleSetupComplete} />}
        {step === 'upload' && <UploadScreen onUpload={handleFileUpload} />}
        {step === 'chapters' && pdfFile && config && (
          <ChapterScreen
            file={pdfFile}
            bookTitle={bookTitle}
            config={config}
          />
        )}
      </main>
    </div>
  );
}

export default App;
