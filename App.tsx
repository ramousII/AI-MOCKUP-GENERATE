
import React, { useState, useCallback } from 'react';
import { generateMockup } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';
import ImageUploader from './components/ImageUploader';
import GeneratedImageDisplay from './components/GeneratedImageDisplay';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { GithubIcon } from './components/icons/GithubIcon';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [referenceImageFile, setReferenceImageFile] = useState<File | null>(null);
  const [referenceImagePreview, setReferenceImagePreview] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback((file: File) => {
    setReferenceImageFile(file);
    setReferenceImagePreview(URL.createObjectURL(file));
    setGeneratedImage(null); // Clear previous generation
    setError(null);
  }, []);

  const handleGenerateClick = async () => {
    if (!referenceImageFile || !prompt) {
      setError('Please provide both an image and a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const { data, mimeType } = await fileToBase64(referenceImageFile);
      const resultBase64 = await generateMockup(prompt, { data, mimeType });
      setGeneratedImage(`data:image/png;base64,${resultBase64}`);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 md:p-8">
      <header className="w-full max-w-6xl text-center mb-8">
         <div className="flex justify-center items-center gap-4">
             <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-purple-400 to-indigo-500 text-transparent bg-clip-text">
                AI Mockup Generator
             </h1>
             <a href="https://github.com/GoogleCloudPlatform/generative-ai/tree/main/gemini/getting-started/web-apps/react-mockup-generator" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                <GithubIcon className="w-8 h-8"/>
             </a>
         </div>

        <p className="mt-4 text-lg text-gray-400">
          Upload an image, describe the mockup you want, and let AI bring it to life.
        </p>
      </header>

      <main className="w-full max-w-6xl flex-grow grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Panel: Inputs */}
        <div className="bg-gray-800/50 rounded-2xl p-6 flex flex-col gap-6 shadow-lg border border-gray-700">
          <ImageUploader onImageSelect={handleImageSelect} imagePreview={referenceImagePreview} />
          
          <div className="flex flex-col gap-2">
            <label htmlFor="prompt" className="text-lg font-semibold text-gray-200">2. Describe Your Mockup</label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A mockup of this logo on a black t-shirt worn by a model."
              className="w-full h-32 p-3 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 resize-none"
              disabled={isLoading}
            />
          </div>
          
          <button
            onClick={handleGenerateClick}
            disabled={isLoading || !prompt || !referenceImageFile}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </>
            ) : (
              <>
                <SparklesIcon className="w-5 h-5" />
                Generate Mockup
              </>
            )}
          </button>
        </div>

        {/* Right Panel: Output */}
        <div className="bg-gray-800/50 rounded-2xl p-6 flex flex-col justify-center items-center shadow-lg border border-gray-700 min-h-[400px] lg:min-h-0">
          {error && <div className="text-red-400 bg-red-900/50 p-4 rounded-lg text-center">{error}</div>}
          
          {!isLoading && !generatedImage && !error && (
            <div className="text-center text-gray-500">
              <p className="text-xl">Your generated mockup will appear here</p>
            </div>
          )}

          {isLoading && (
             <div className="w-full h-full flex flex-col items-center justify-center gap-4">
               <div className="w-full max-w-md h-auto aspect-square bg-gray-700 rounded-lg animate-pulse"></div>
               <div className="w-4/5 h-6 bg-gray-700 rounded-lg animate-pulse mt-4"></div>
             </div>
          )}
          
          {generatedImage && (
            <GeneratedImageDisplay imageUrl={generatedImage} prompt={prompt} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
