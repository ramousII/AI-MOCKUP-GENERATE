
import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';

interface GeneratedImageDisplayProps {
  imageUrl: string;
  prompt: string;
}

const GeneratedImageDisplay: React.FC<GeneratedImageDisplayProps> = ({ imageUrl, prompt }) => {
  const downloadFileName = prompt.substring(0, 30).replace(/\s+/g, '_').toLowerCase() + '_mockup.png';
    
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-4 animate-fade-in">
      <div className="w-full max-w-md aspect-square rounded-lg overflow-hidden shadow-2xl border border-gray-700">
        <img src={imageUrl} alt={prompt} className="w-full h-full object-contain" />
      </div>
      <a
        href={imageUrl}
        download={downloadFileName}
        className="w-full max-w-md mt-4 flex items-center justify-center gap-2 bg-green-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-green-500 transition-all duration-300 transform hover:scale-105"
      >
        <DownloadIcon className="w-5 h-5" />
        Download Mockup
      </a>
    </div>
  );
};

export default GeneratedImageDisplay;
