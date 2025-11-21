import NavButton from './NavButton';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FiSun, FiMoon, FiLogOut, FiShield } from 'react-icons/fi';

const Sidenav = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className='h-screen w-64 p-4 bg-white dark:bg-gray-800 border-r dark:border-gray-700 flex flex-col'>
      {/* Header */}
      <div className='w-full bg-gradient-to-br from-green-400 to-emerald-600 dark:from-green-600 dark:to-emerald-800 text-3xl font-semibold text-white rounded-xl flex items-end justify-center pb-5 h-40 shadow-lg'>
        <div className='flex items-center gap-2'>
          <FiShield className='text-4xl' />
          <span>WAF</span>
        </div>
      </div>

      {/* User Info */}
      <div className='mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg'>
        <p className='text-sm text-gray-600 dark:text-gray-400'>Logged in as</p>
        <p className='font-semibold text-gray-800 dark:text-white truncate'>{user?.name}</p>
        <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
          <span
            className={`px-2 py-1 rounded ${
              user?.role === 'admin'
                ? 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                : user?.role === 'moderator'
                ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                : 'bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200'
            }`}
          >
            {user?.role?.toUpperCase()}
          </span>
        </p>
      </div>

      {/* Navigation */}
      <div className='flex flex-col gap-2 mt-6 flex-1'>
        <NavButton name='Home' />
        <NavButton name='Users' />
        <NavButton name='Attacks' />
        <NavButton name='Firewall' />
        <NavButton name='Logs' />
      </div>

      {/* Bottom Actions */}
      <div className='mt-auto space-y-2'>
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className='w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition'
        >
          {isDark ? (
            <>
              <FiSun className='text-yellow-500 text-xl' />
              <span className='text-gray-800 dark:text-white font-medium'>Light Mode</span>
            </>
          ) : (
            <>
              <FiMoon className='text-blue-600 text-xl' />
              <span className='text-gray-800 font-medium'>Dark Mode</span>
            </>
          )}
        </button>

        {/* Logout Button */}
        <button
          onClick={logout}
          className='w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-red-100 dark:bg-red-900 hover:bg-red-200 dark:hover:bg-red-800 transition text-red-800 dark:text-red-200'
        >
          <FiLogOut className='text-xl' />
          <span className='font-medium'>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidenav;
