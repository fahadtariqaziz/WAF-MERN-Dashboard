import { useEffect, useState } from "react"
import { PieChart } from "react-minimal-pie-chart";
import axios from 'axios';

const UsersPiechart = () => {
  const [hovered, setHovered] = useState(undefined);
  const [stats, setStats] = useState({ admins: 0, moderators: 0, users: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/api/users/stats');
        setStats(res.data.stats.byRole);
      } catch(error) {
        console.log('Error fetching user stats: ', error);
      }
    }

    fetchStats();
  }, []);

  const data = [
    {title: 'Admin', value: stats.admins || 0, color: '#e63946'},
    {title: 'Moderator', value: stats.moderators || 0, color: '#1d3557'},
    {title: 'User', value: stats.users || 0, color: '#588157'},
  ].filter(item => item.value > 0); // Only show non-zero values

  return (
    <div className="w-full h-64">
      {data.length > 0 ? (
        <PieChart
          data={data}
          lineWidth={50}
          label={({ dataEntry }) => dataEntry.value ? `${dataEntry.title}: ${dataEntry.value}` : ''}
          labelStyle={{ fontSize: '5px', fill: 'antiquewhite', fontWeight: 'bold' }}
          labelPosition={75}
        />
      ) : (
        <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
          No user data available
        </div>
      )}
    </div>
  )
}

export default UsersPiechart
