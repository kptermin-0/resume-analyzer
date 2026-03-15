import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, File, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function NewScan() {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (file) => {
    if (file && file.type === 'application/pdf') {
       if (file.size > 10 * 1024 * 1024) {
           toast.error('File size must be under 10MB.');
           return;
       }
       setFile(file);
    } else {
      toast.error('Please upload a valid PDF file.');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      await axios.post('http://localhost:5001/api/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo.token}`,
        },
      });
      
      toast.success('Resume analyzed successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error analyzing resume');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 sm:p-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Analyze New Resume</h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Upload your PDF resume to get instant ATS feedback powered by AI.</p>
        </div>

        {isUploading ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-800/50">
             <div className="relative">
                <div className="absolute inset-0 bg-blue-400 rounded-full blur-xl opacity-20 animate-pulse"></div>
                <Loader2 className="animate-spin text-blue-600 dark:text-blue-400 h-16 w-16 relative z-10" />
             </div>
             <h3 className="mt-6 text-lg font-medium text-gray-900 dark:text-white">Analyzing Resume...</h3>
             <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm">
               Our AI is reading your experience, extracting skills, and generating a comprehensive ATS compatibility report. This usually takes 5-10 seconds.
             </p>
          </div>
        ) : (
          <>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`mt-2 flex justify-center px-6 pt-10 pb-10 border-2 border-dashed rounded-xl transition-all duration-200 ${
                isDragOver ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'
              }`}
            >
              <div className="space-y-2 text-center">
                {file ? (
                   <div className="flex flex-col items-center">
                      <div className="h-16 w-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="flex items-center text-sm text-gray-900 dark:text-white font-medium">
                        <File className="mr-2 h-4 w-4 text-gray-500 dark:text-gray-400" />
                        {file.name}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <button 
                         onClick={() => setFile(null)}
                         className="mt-4 text-sm text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 transition-colors"
                      >
                         Remove file
                      </button>
                   </div>
                ) : (
                  <>
                    <UploadCloud className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500 mb-4" />
                    <div className="flex text-sm text-gray-600 dark:text-gray-400 justify-center">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer rounded-md font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                      >
                        <span>Upload a file</span>
                        <input id="file-upload" name="file-upload" type="file" className="sr-only" accept=".pdf" onChange={handleFileChange} />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">PDF up to 10MB</p>
                  </>
                )}
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={handleUpload}
                disabled={!file}
                className="inline-flex justify-center rounded-lg shadow-sm border border-transparent bg-blue-600 px-6 py-3 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-300 disabled:cursor-not-allowed dark:disabled:bg-gray-700 dark:disabled:text-gray-500 transition-colors duration-200"
              >
                Start Analysis
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
