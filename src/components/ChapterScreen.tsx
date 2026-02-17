import { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { createClient } from '@supabase/supabase-js';
import type { Chapter, SupabaseConfig } from '../types';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface Props {
  file: File;
  bookTitle: string;
  config: SupabaseConfig;
}

export function ChapterScreen({ file, bookTitle, config }: Props) {
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [pendingStart, setPendingStart] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncStatus, setSyncStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileUrl = useRef<string | null>(null);

  useEffect(() => {
    fileUrl.current = URL.createObjectURL(file);
    return () => {
      if (fileUrl.current) URL.revokeObjectURL(fileUrl.current);
    };
  }, [file]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const handleStartChapter = () => {
    setPendingStart(currentPage);
  };

  const handleEndChapter = () => {
    if (pendingStart === null) return;
    
    const name = prompt('Chapter name:', `Chapter ${chapters.length + 1}`);
    if (name) {
      setChapters([...chapters, {
        id: crypto.randomUUID(),
        name,
        startPage: pendingStart,
        endPage: currentPage
      }]);
      setPendingStart(null);
    }
  };

  const handleRemoveChapter = (id: string) => {
    setChapters(chapters.filter(c => c.id !== id));
  };

  const extractTextFromPages = async (startPage: number, endPage: number): Promise<string> => {
    const pdf = await pdfjs.getDocument(fileUrl.current!).promise;
    const textParts: string[] = [];
    
    for (let i = startPage; i <= endPage; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: unknown) => (item as { str: string }).str)
        .join(' ');
      textParts.push(pageText);
    }
    
    return textParts.join('\n\n');
  };

  const handleSync = async () => {
    if (chapters.length === 0) {
      setError('Add at least one chapter before syncing');
      return;
    }

    setSyncing(true);
    setError(null);
    setSyncProgress(0);

    try {
      const supabase = createClient(config.url, config.anonKey);

      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i];
        setSyncStatus(`Extracting: ${chapter.name}...`);
        
        const contentText = await extractTextFromPages(
          chapter.startPage,
          chapter.endPage || chapter.startPage
        );

        setSyncStatus(`Uploading: ${chapter.name}...`);
        
        const { error: insertError } = await supabase
          .from(config.tableName)
          .insert({
            book_title: bookTitle,
            chapter_title: chapter.name,
            start_page: chapter.startPage,
            end_page: chapter.endPage || chapter.startPage,
            content_text: contentText
          });

        if (insertError) throw insertError;

        setSyncProgress(((i + 1) / chapters.length) * 100);
      }

      setSyncStatus('✅ All chapters synced!');
      setTimeout(() => {
        setSyncing(false);
        setSyncStatus('');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed');
      setSyncing(false);
    }
  };

  return (
    <div className="flex h-full">
      {/* Left Panel - Chapters */}
      <div className="w-72 bg-gray-800 border-r border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-700">
          <h2 className="font-semibold text-white">{bookTitle}</h2>
          <p className="text-sm text-gray-400">{numPages} pages</p>
        </div>

        <div className="flex-1 overflow-auto p-4">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Chapters ({chapters.length})</h3>
          
          {chapters.length === 0 ? (
            <p className="text-gray-500 text-sm">No chapters yet. Navigate to a page and click "Start Chapter".</p>
          ) : (
            <div className="space-y-2">
              {chapters.map((chapter) => (
                <div
                  key={chapter.id}
                  className="bg-gray-700 rounded-lg p-3 group"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-white text-sm">{chapter.name}</p>
                      <p className="text-xs text-gray-400">
                        Pages {chapter.startPage}–{chapter.endPage || '?'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveChapter(chapter.id)}
                      className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sync Button */}
        <div className="p-4 border-t border-gray-700">
          {syncing ? (
            <div>
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden mb-2">
                <div 
                  className="h-full bg-green-500 transition-all duration-300"
                  style={{ width: `${syncProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-400 text-center">{syncStatus}</p>
            </div>
          ) : (
            <button
              onClick={handleSync}
              disabled={chapters.length === 0}
              className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
            >
              🚀 Sync to Supabase
            </button>
          )}
          {error && (
            <p className="text-red-400 text-sm mt-2 text-center">{error}</p>
          )}
        </div>
      </div>

      {/* Right Panel - PDF Viewer */}
      <div className="flex-1 flex flex-col bg-gray-900">
        {/* Page Navigation */}
        <div className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              className="px-3 py-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded text-white"
            >
              ←
            </button>
            <span className="text-white">
              Page {currentPage} of {numPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(numPages, currentPage + 1))}
              disabled={currentPage >= numPages}
              className="px-3 py-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 rounded text-white"
            >
              →
            </button>
          </div>

          <input
            type="range"
            min={1}
            max={numPages || 1}
            value={currentPage}
            onChange={(e) => setCurrentPage(Number(e.target.value))}
            className="w-48 accent-green-500"
          />
        </div>

        {/* PDF Display */}
        <div ref={containerRef} className="flex-1 overflow-auto flex justify-center p-4">
          {fileUrl.current && (
            <Document
              file={fileUrl.current}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={<div className="text-gray-400">Loading PDF...</div>}
              error={<div className="text-red-400">Failed to load PDF</div>}
            >
              <Page
                pageNumber={currentPage}
                width={600}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            </Document>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="flex items-center justify-center gap-4 px-4 py-4 bg-gray-800 border-t border-gray-700">
          {pendingStart === null ? (
            <button
              onClick={handleStartChapter}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              📍 Start Chapter Here (p.{currentPage})
            </button>
          ) : (
            <>
              <span className="text-gray-400">
                Chapter starts at page {pendingStart}
              </span>
              <button
                onClick={handleEndChapter}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
              >
                ✓ End Chapter Here (p.{currentPage})
              </button>
              <button
                onClick={() => setPendingStart(null)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
