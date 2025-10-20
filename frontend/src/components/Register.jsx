import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const result = await register(
      formData.name,
      formData.username,
      formData.email,
      formData.password
    );

    if (result.success) {
      toast.success('Registration successful!');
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
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-gray-800 py-12'>
      <div className='bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl w-96'>
        <div className='text-center mb-8'>
          <h1 className='text-3xl font-bold text-gray-800 dark:text-white mb-2'>Create Account</h1>
          <p className='text-gray-600 dark:text-gray-400'>Sign up for WAF Dashboard</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className='mb-4'>
            <label className='block text-gray-700 dark:text-gray-300 mb-2'>Full Name</label>
            <input
              type='text'
              name='name'
              required
              value={formData.name}
              onChange={handleChange}
              className='w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
              placeholder='Enter your full name'
            />
          </div>

          <div className='mb-4'>
            <label className='block text-gray-700 dark:text-gray-300 mb-2'>Username</label>
            <input
              type='text'
              name='username'
              required
              value={formData.username}
              onChange={handleChange}
              className='w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
              placeholder='Choose a username'
            />
          </div>

          <div className='mb-4'>
            <label className='block text-gray-700 dark:text-gray-300 mb-2'>Email</label>
            <input
              type='email'
              name='email'
              required
              value={formData.email}
              onChange={handleChange}
              className='w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
              placeholder='Enter your email'
            />
          </div>

          <div className='mb-4'>
            <label className='block text-gray-700 dark:text-gray-300 mb-2'>Password</label>
            <input
              type='password'
              name='password'
              required
              value={formData.password}
              onChange={handleChange}
              className='w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
              placeholder='Create a password'
            />
          </div>

          <div className='mb-6'>
            <label className='block text-gray-700 dark:text-gray-300 mb-2'>Confirm Password</label>
            <input
              type='password'
              name='confirmPassword'
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              className='w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
              placeholder='Confirm your password'
            />
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition duration-200 font-semibold disabled:opacity-50'
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className='mt-6 text-center'>
          <p className='text-gray-600 dark:text-gray-400'>
            Already have an account?{' '}
            <Link to='/login' className='text-emerald-600 hover:text-emerald-700 font-semibold'>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
