import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(formData.username, formData.password);

    if (result.success) {
      toast.success('Login successful!');
      navigate('/dashboard');
    } else {
      toast.error(result.message);
    }

    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-gray-800'>
      <div className='bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl w-96'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-gray-800 dark:text-white mb-2'>WAF Dashboard</h1>
          <p className='text-gray-600 dark:text-gray-400'>Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className='mb-4'>
            <label className='block text-gray-700 dark:text-gray-300 mb-2'>Username or Email</label>
            <input
              type='text'
              name='username'
              required
              value={formData.username}
              onChange={handleChange}
              className='w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
              placeholder='Enter your username or email'
            />
          </div>

          <div className='mb-6'>
            <label className='block text-gray-700 dark:text-gray-300 mb-2'>Password</label>
            <input
              type='password'
              name='password'
              required
              value={formData.password}
              onChange={handleChange}
              className='w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
              placeholder='Enter your password'
            />
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition duration-200 font-semibold disabled:opacity-50'
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className='mt-6 text-center'>
          <p className='text-gray-600 dark:text-gray-400'>
            Don't have an account?{' '}
            <Link to='/register' className='text-emerald-600 hover:text-emerald-700 font-semibold'>
              Sign up
            </Link>
          </p>
        </div>

        <div className='mt-4 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg'>
          <p className='text-sm text-blue-800 dark:text-blue-200 font-semibold'>Demo Accounts:</p>
          <p className='text-xs text-blue-700 dark:text-blue-300 mt-2'>
            Username: <span className='font-mono'>emmaj</span> / Password: <span className='font-mono'>password123</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
