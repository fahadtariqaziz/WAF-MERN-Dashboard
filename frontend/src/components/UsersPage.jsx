import { useEffect, useState } from 'react'
import axios from 'axios';
import { toast } from 'react-toastify';
import UserBar from './UserBar'
import SearchBar from './SearchBar';
import { useAuth } from '../context/AuthContext';

const UsersPage = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'user',
    status: 'active'
  });

  useEffect(() => {
    fetchUsers();
  }, [refreshTrigger]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data.users);
      setAllUsers(res.data.users);
    } catch(error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      const res = await axios.post('/api/users', formData);
      if (res.data.success) {
        toast.success(res.data.message);
        setShowModal(false);
        setFormData({ name: '', username: '', email: '', password: '', role: 'user', status: 'active' });
        setRefreshTrigger(prev => prev + 1);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add user');
    }
  };

  return (
    <div className='px-5'>
      <h1 className='font-semibold text-2xl mb-5 border-b-2 pb-2 dark:text-white dark:border-gray-700'>Users</h1>
      <div className='flex justify-center gap-2 mb-4'>
        <SearchBar users={allUsers} setUsers={setUsers} />
        <div className='w-[10%]'>
          <button
            onClick={() => setShowModal(true)}
            className='bg-emerald-600 dark:bg-emerald-700 text-white w-full h-full rounded-lg hover:bg-emerald-700 dark:hover:bg-emerald-800 transition font-semibold'
          >
            + Add User
          </button>
        </div>
      </div>

      {showModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white dark:bg-gray-800 p-6 rounded-lg w-96 max-h-[90vh] overflow-y-auto'>
            <h2 className='text-xl font-semibold mb-4 dark:text-white'>Add New User</h2>
            <form onSubmit={handleAddUser}>
              <div className='mb-3'>
                <label className='block mb-1 dark:text-gray-300'>Name</label>
                <input
                  type='text'
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className='w-full border-2 border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
                />
              </div>
              <div className='mb-3'>
                <label className='block mb-1 dark:text-gray-300'>Username</label>
                <input
                  type='text'
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  className='w-full border-2 border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
                />
              </div>
              <div className='mb-3'>
                <label className='block mb-1 dark:text-gray-300'>Email</label>
                <input
                  type='email'
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className='w-full border-2 border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
                />
              </div>
              <div className='mb-3'>
                <label className='block mb-1 dark:text-gray-300'>Password</label>
                <input
                  type='password'
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className='w-full border-2 border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
                  placeholder='Min 6 characters'
                />
              </div>
              <div className='mb-3'>
                <label className='block mb-1 dark:text-gray-300'>Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                  className='w-full border-2 border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
                >
                  <option value='user'>User</option>
                  <option value='moderator'>Moderator</option>
                  {currentUser?.role === 'admin' && <option value='admin'>Admin</option>}
                </select>
              </div>
              {currentUser?.role === 'admin' && (
                <div className='mb-4'>
                  <label className='block mb-1 dark:text-gray-300'>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className='w-full border-2 border-gray-300 dark:border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-green-800 dark:bg-gray-700 dark:text-white'
                  >
                    <option value='active'>Active</option>
                    <option value='inactive'>Inactive</option>
                    <option value='banned'>Banned</option>
                  </select>
                </div>
              )}
              <div className='flex gap-2'>
                <button
                  type='submit'
                  className='flex-1 bg-emerald-500 text-white py-2 rounded hover:bg-emerald-600'
                >
                  Add User
                </button>
                <button
                  type='button'
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ name: '', username: '', email: '', password: '', role: 'user', status: 'active' });
                  }}
                  className='flex-1 bg-gray-300 dark:bg-gray-600 dark:text-white py-2 rounded hover:bg-gray-400 dark:hover:bg-gray-500'
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <div className='p-4 rounded-lg flex flex-col gap-5'>
        {users.length ? (
          users.map((user, index) => (
          <UserBar
            key={user._id}
            id={user._id}
            sNum={index+1}
            name={user.name}
            username={user.username}
            email={user.email}
            role={user.role}
            status={user.status}
            setRefreshTrigger={setRefreshTrigger}
          />
        ))
        ) : (
          <div className='text-center text-xl text-zinc-400 dark:text-zinc-500'>
            <p>No users found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsersPage
