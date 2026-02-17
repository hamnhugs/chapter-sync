import { useState, useCallback } from 'react';

interface Props {
  onUpload: (file: File, title: string) => void;
}

export function UploadScreen({ onUpload }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === 'application/pdf') {
      setFile(droppedFile);
      setTitle(droppedFile.name.replace('.pdf', ''));
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setTitle(selectedFile.name.replace('.pdf', ''));
    }
  };

  const handleContinue = () => {
    if (file && title) {
      onUpload(file, title);
    }
  };

  return (
    <div className="flex items-center justify-center h-full p-4">
      <div className="max-w-lg w-full">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-xl p-12 text-center transition-colors
            ${dragOver ? 'border-green-500 bg-green-500/10' : 'border-gray-600 bg-gray-800'}
            ${file ? 'border-green-500' : ''}
          `}
        >
          {file ? (
            <div>
              <div className="text-5xl mb-4">📄</div>
              <p className="text-white font-medium">{file.name}</p>
              <p className="text-gray-400 text-sm mt-1">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
              <button
                onClick={() => setFile(null)}
                className="text-red-400 hover:text-red-300 text-sm mt-3"
              >
                Remove
              </button>
            </div>
          ) : (
            <div>
              <div className="text-5xl mb-4">📁</div>
              <p className="text-white font-medium mb-2">Drop your PDF here</p>
              <p className="text-gray-400 text-sm mb-4">or click to browse</p>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
                id="file-input"
              />
              <label
                htmlFor="file-input"
                className="inline-block px-6 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg cursor-pointer transition-colors text-white"
              >
                Browse Files
              </label>
            </div>
          )}
        </div>

        {file && (
          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Book Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-green-500"
                placeholder="Enter book title"
              />
            </div>
            <button
              onClick={handleContinue}
              disabled={!title}
              className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
            >
              Continue to Chapter Selection
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
