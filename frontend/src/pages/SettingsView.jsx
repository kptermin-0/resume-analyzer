import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield } from 'lucide-react';

export default function SettingsView() {
  const { user } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Account Settings</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage your profile and preferences.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-4 py-5 sm:p-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            
            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                 <User className="w-4 h-4 mr-2"/> Full Name
              </label>
              <div className="mt-2 text-lg font-semibold text-gray-900 dark:text-white">
                 {user?.name}
              </div>
            </div>

            <div className="sm:col-span-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                 <Mail className="w-4 h-4 mr-2"/> Email Address
              </label>
              <div className="mt-2 text-lg text-gray-900 dark:text-white">
                 {user?.email}
              </div>
            </div>

            <div className="sm:col-span-2 pt-6 border-t border-gray-200 dark:border-gray-700 mt-2">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center">
                 <Shield className="w-5 h-5 mr-2 text-blue-500"/> Security
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Your account is currently secured with a standard password.
              </p>
              <div className="mt-4">
                <button type="button" className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  Change Password
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
