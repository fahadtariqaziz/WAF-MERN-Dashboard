import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FiUser, FiMail, FiShield } from 'react-icons/fi';

const UserDashboard = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4'>
      <div className='bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl max-w-2xl w-full'>
        <div className='text-center mb-8'>
          <div className='inline-flex items-center justify-center w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full mb-4'>
            <FiShield className='text-4xl text-blue-600 dark:text-blue-400' />
          </div>
          <h1 className='text-3xl font-bold text-gray-800 dark:text-white mb-2'>
            Welcome to WAF Dashboard
          </h1>
          <p className='text-gray-600 dark:text-gray-400'>
            You are logged in as a regular user
          </p>
        </div>

        <div className='bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-6 mb-6'>
          <h2 className='text-lg font-semibold text-blue-900 dark:text-blue-200 mb-4'>
            Your Account Information
          </h2>
          <div className='space-y-3'>
            <div className='flex items-center gap-3'>
              <FiUser className='text-blue-600 dark:text-blue-400' />
              <div>
                <p className='text-sm text-gray-600 dark:text-gray-400'>Name</p>
                <p className='font-semibold text-gray-800 dark:text-white'>{user?.name}</p>
              </div>
            </div>
            <div className='flex items-center gap-3'>
              <FiMail className='text-blue-600 dark:text-blue-400' />
              <div>
                <p className='text-sm text-gray-600 dark:text-gray-400'>Email</p>
                <p className='font-semibold text-gray-800 dark:text-white'>{user?.email}</p>
              </div>
            </div>
            <div className='flex items-center gap-3'>
              <FiShield className='text-blue-600 dark:text-blue-400' />
              <div>
                <p className='text-sm text-gray-600 dark:text-gray-400'>Role</p>
                <span className='px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full text-sm font-semibold'>
                  {user?.role?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className='bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg p-6'>
          <h3 className='text-lg font-semibold text-yellow-900 dark:text-yellow-200 mb-2'>
            ℹ️ Limited Access
          </h3>
          <p className='text-yellow-800 dark:text-yellow-300 mb-4'>
            Your current role has limited access to the dashboard features.
          </p>
          <div className='text-sm text-yellow-700 dark:text-yellow-400'>
            <p className='mb-2'><strong>To access full features, you need:</strong></p>
            <ul className='list-disc list-inside space-y-1 ml-2'>
              <li>Moderator role - View users and WAF attack logs</li>
              <li>Admin role - Full access to all features</li>
            </ul>
            <p className='mt-4 text-xs'>
              Please contact your system administrator to upgrade your account.
            </p>
          </div>
        </div>

        <div className='mt-6 text-center'>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            Last login: {user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'First time'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
