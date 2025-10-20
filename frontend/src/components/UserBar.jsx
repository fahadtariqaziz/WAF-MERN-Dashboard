import { AiOutlineDelete } from "react-icons/ai";
import axios from 'axios';
import { toast } from 'react-toastify';

const UserBar = ({id, sNum, name, username, email, role, status, setRefreshTrigger}) => {

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${username}?`)) {
      return;
    }

    try {
      const res = await axios.delete(`/api/users/${id}`);
      if(res.data.success) {
        toast.success(res.data.message);
        setRefreshTrigger(prev => prev + 1);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  }

  const getRoleBadge = () => {
    const badges = {
      admin: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
      moderator: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
      user: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
    };
    return badges[role] || badges.user;
  };

  const getStatusBadge = () => {
    const badges = {
      active: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
      inactive: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
      banned: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
    };
    return badges[status] || badges.active;
  };

  return (
    <div className="flex w-full bg-green-100 dark:bg-gray-800 rounded-lg min-h-[100px] hover:bg-green-200 dark:hover:bg-gray-700 transition duration-200 ease-in-out border dark:border-gray-700">

      <div className="w-[5%] flex items-center justify-center text-xl font-bold text-green-100 bg-emerald-900 dark:bg-emerald-800 rounded-l-lg">{sNum}</div>

      <div className="w-[60%] pl-4 py-3 flex flex-col justify-center">
        <h2 className="text-xl font-bold text-green-950 dark:text-white">{name}</h2>
        <p className="text-gray-700 dark:text-gray-300 text-sm">@{username}</p>
        <p className="text-gray-600 dark:text-gray-400 text-sm">{email}</p>
      </div>

      <div className="w-[25%] flex flex-col justify-center gap-2 px-2">
        <div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadge()}`}>
            {role.toUpperCase()}
          </span>
        </div>
        <div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge()}`}>
            {status?.toUpperCase() || 'ACTIVE'}
          </span>
        </div>
      </div>

      <div className="w-[10%] flex items-center justify-center pr-4">
        <button
          className="bg-red-500 dark:bg-red-600 h-12 w-12 rounded-md cursor-pointer hover:bg-red-700 dark:hover:bg-red-700 transition duration-300 text-2xl flex items-center justify-center text-white"
          onClick={handleDelete}
          title="Delete user"
        >
          <AiOutlineDelete />
        </button>
      </div>
    </div>
  )
}

export default UserBar
