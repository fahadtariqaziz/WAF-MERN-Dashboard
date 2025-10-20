import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireAdmin, requireModerator }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-2xl text-gray-600 dark:text-gray-400'>Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to='/login' />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <h2 className='text-2xl font-bold text-red-600 mb-2'>Access Denied</h2>
          <p className='text-gray-600 dark:text-gray-400'>You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  if (requireModerator && user.role !== 'admin' && user.role !== 'moderator') {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='text-center'>
          <h2 className='text-2xl font-bold text-red-600 mb-2'>Access Denied</h2>
          <p className='text-gray-600 dark:text-gray-400'>You need moderator or admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
