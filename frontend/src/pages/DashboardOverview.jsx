import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis, Tooltip, BarChart, CartesianGrid, XAxis, YAxis, Bar } from 'recharts';
import { Brain, TrendingUp, AlertCircle, FileText } from 'lucide-react';
import { format } from 'date-fns';

export default function DashboardOverview() {
  const [latestResume, setLatestResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        const { data } = await axios.get('http://localhost:5001/api/resume/history', {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        
        if (data.length > 0) {
          setLatestResume(data[0]);
        }
      } catch (error) {
        console.error('Error fetching history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-pulse flex space-x-4"><div className="rounded-full bg-slate-200 h-10 w-10"></div><div className="flex-1 space-y-6 py-1"><div className="h-2 bg-slate-200 rounded"></div></div></div></div>;
  }

  if (!latestResume) {
    return (
      <div className="text-center py-20">
        <FileText className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900 border-none outline-none dark:text-white">No resumes analyzed yet</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by navigating to New Scan and uploading your resume.</p>
      </div>
    );
  }

  const scoreData = [{ name: 'Score', value: latestResume.score, fill: latestResume.score > 75 ? '#10b981' : latestResume.score > 50 ? '#f59e0b' : '#ef4444' }];
  
  // mock categorization for bar chart
  const skillCount = latestResume.skillsDetected?.length || 0;
  const missingCount = latestResume.missingSkills?.length || 0;
  
  const compData = [
      { name: 'Detected', count: skillCount, fill: '#3b82f6'},
      { name: 'Missing', count: missingCount, fill: '#f43f5e'}
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Score Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 col-span-1 md:col-span-1 flex flex-col items-center justify-center">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 self-start w-full">ATS Match Score</h2>
          <div className="h-48 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={20} data={scoreData} startAngle={180} endAngle={0}>
                <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                <RadialBar minAngle={15} background clockWise dataKey="value" cornerRadius={10} />
                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-4xl font-bold fill-gray-900 dark:fill-white">
                  {latestResume.score}
                </text>
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-[-20px]">Analyzed on {format(new Date(latestResume.createdAt), 'MMM d, yyyy')}</p>
        </div>

        {/* Breakdown Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 col-span-1 md:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Skills Overview</h2>
            <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" opacity={0.2} />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} className="text-sm text-gray-600 dark:text-gray-400" />
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}/>
                        <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={32} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Missing Skills */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
               <div className="flex items-center mb-4">
                  <AlertCircle className="text-rose-500 mr-2" size={20} />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Missing Critical Skills</h2>
               </div>
               <div className="flex flex-wrap gap-2">
                   {latestResume.missingSkills?.map((skill, i) => (
                       <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                           {skill}
                       </span>
                   ))}
                   {latestResume.missingSkills?.length === 0 && <span className="text-gray-500 dark:text-gray-400 text-sm">No critical skills missing!</span>}
               </div>
          </div>

          {/* Core Skills Detected */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
               <div className="flex items-center mb-4">
                  <Brain className="text-blue-500 mr-2" size={20} />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Detected Skills</h2>
               </div>
               <div className="flex flex-wrap gap-2">
                   {latestResume.skillsDetected?.map((skill, i) => (
                       <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                           {skill}
                       </span>
                   ))}
               </div>
          </div>
      </div>

      {/* Suggestions */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center mb-4">
            <TrendingUp className="text-emerald-500 mr-2" size={20} />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">AI Actionable Suggestions</h2>
        </div>
        <ul className="space-y-4">
            {latestResume.suggestions?.map((suggestion, i) => (
                <li key={i} className="flex p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700">
                    <span className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-sm font-bold mr-4">
                        {i + 1}
                    </span>
                    <p className="text-sm text-gray-800 dark:text-gray-300 leading-relaxed">{suggestion}</p>
                </li>
            ))}
        </ul>
      </div>

    </div>
  );
}
