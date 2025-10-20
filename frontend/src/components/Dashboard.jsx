import { useEffect, useState } from 'react';
import axios from 'axios';
import UsersPiechart from './UsersPiechart';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    byRole: { admins: 0, moderators: 0, users: 0 },
    byStatus: { active: 0, inactive: 0, banned: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/users/stats');
      setStats(res.data.stats);
    } catch (error) {
      console.error('Error fetching user stats:', error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className='p-5 text-center dark:text-white'>Loading...</div>;
  }

  return (
    <div className='px-5'>
      <h1 className='font-semibold text-2xl mb-5 border-b-2 pb-2 dark:text-white dark:border-gray-700'>
        Dashboard
      </h1>

      {/* Statistics Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mb-8'>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md'>
          <h3 className='text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2'>Total Users</h3>
          <p className='text-3xl font-bold text-gray-800 dark:text-white'>{stats.total}</p>
        </div>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md'>
          <h3 className='text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2'>Admins</h3>
          <p className='text-3xl font-bold text-red-600'>{stats.byRole.admins}</p>
        </div>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md'>
          <h3 className='text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2'>Moderators</h3>
          <p className='text-3xl font-bold text-blue-600'>{stats.byRole.moderators}</p>
        </div>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md'>
          <h3 className='text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2'>Users</h3>
          <p className='text-3xl font-bold text-green-600'>{stats.byRole.users}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md'>
          <h2 className='text-xl font-semibold mb-4 dark:text-white'>User Distribution by Role</h2>
          <UsersPiechart />
        </div>

        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md'>
          <h2 className='text-xl font-semibold mb-4 dark:text-white'>User Status</h2>
          <div className='space-y-4'>
            <div className='flex justify-between items-center p-4 bg-green-50 dark:bg-green-900 rounded-lg'>
              <span className='font-medium text-green-800 dark:text-green-200'>Active</span>
              <span className='text-2xl font-bold text-green-600 dark:text-green-400'>
                {stats.byStatus.active}
              </span>
            </div>
            <div className='flex justify-between items-center p-4 bg-yellow-50 dark:bg-yellow-900 rounded-lg'>
              <span className='font-medium text-yellow-800 dark:text-yellow-200'>Inactive</span>
              <span className='text-2xl font-bold text-yellow-600 dark:text-yellow-400'>
                {stats.byStatus.inactive}
              </span>
            </div>
            <div className='flex justify-between items-center p-4 bg-red-50 dark:bg-red-900 rounded-lg'>
              <span className='font-medium text-red-800 dark:text-red-200'>Banned</span>
              <span className='text-2xl font-bold text-red-600 dark:text-red-400'>
                {stats.byStatus.banned}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
