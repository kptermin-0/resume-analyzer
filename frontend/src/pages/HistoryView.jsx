import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { FileText, Eye, AlertCircle, Brain } from 'lucide-react';

export default function HistoryView() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedResume, setSelectedResume] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        const { data } = await axios.get('http://localhost:5001/api/resume/history', {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        setHistory(data);
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return <div className="animate-pulse space-y-4">
      <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
      <div className="h-64 bg-gray-100 dark:bg-gray-800 rounded-xl"></div>
    </div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Analysis History</h2>
      </div>

      {history.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">No history yet</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Upload a resume to see your analysis history here.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {history.map((resume) => (
              <li key={resume._id}>
                <div 
                   className="block hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                   onClick={() => setSelectedResume(resume === selectedResume ? null : resume)}
                >
                  <div className="px-4 py-4 sm:px-6 flex items-center justify-between">
                    <div className="flex items-center">
                       <div className={`flex-shrink-0 h-12 w-12 rounded-full flex items-center justify-center ${
                          resume.score > 75 ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' :
                          resume.score > 50 ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' :
                          'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                       }`}>
                          <span className="text-lg font-bold">{resume.score}</span>
                       </div>
                       <div className="ml-4">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate cursor-pointer">
                             Analyzed Resume
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                             {format(new Date(resume.createdAt), 'MMMM d, yyyy h:mm a')}
                          </p>
                       </div>
                    </div>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 mr-3">
                           {resume.skillsDetected?.length || 0} Skills
                        </span>
                        <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {selectedResume === resume && (
                    <div className="px-4 py-5 sm:p-6 bg-gray-50 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-700 animate-in slide-in-from-top-2 duration-200">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            
                            <div>
                                <h4 className="flex items-center text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                   <Brain className="w-4 h-4 mr-2 text-blue-500"/>
                                   Top Detected Skills
                                </h4>
                                <div className="flex flex-wrap gap-1">
                                    {resume.skillsDetected?.slice(0, 10).map((s,i) => <span key={i} className="px-2 py-1 text-xs rounded bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300">{s}</span>)}
                                </div>
                            </div>

                            <div>
                                <h4 className="flex items-center text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                   <AlertCircle className="w-4 h-4 mr-2 text-rose-500"/>
                                   Missing Skills
                                </h4>
                                <div className="flex flex-wrap gap-1">
                                    {resume.missingSkills?.map((s,i) => <span key={i} className="px-2 py-1 text-xs rounded bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-rose-600 dark:text-rose-400">{s}</span>)}
                                </div>
                            </div>
                            
                            <div className="md:col-span-2">
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Key Suggestions</h4>
                                <ul className="space-y-2">
                                    {resume.suggestions?.slice(0, 3).map((s,i) => (
                                        <li key={i} className="text-sm text-gray-600 dark:text-gray-400 list-disc ml-4">{s}</li>
                                    ))}
                                </ul>
                            </div>

                        </div>
                    </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
