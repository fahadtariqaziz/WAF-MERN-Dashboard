import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { PieChart } from 'react-minimal-pie-chart';

const AttacksPage = () => {
  const [stats, setStats] = useState(null);
  const [attacks, setAttacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ attackType: '', severity: '' });

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      const [statsRes, attacksRes] = await Promise.all([
        axios.get('/api/attacks/stats'),
        axios.get('/api/attacks', { params: filter })
      ]);

      setStats(statsRes.data.stats);
      setAttacks(attacksRes.data.attacks);
    } catch (error) {
      console.error('Fetch attacks error:', error);
      toast.error('Failed to fetch attack data');
    } finally {
      setLoading(false);
    }
  };

  const handleParseLogs = async () => {
    try {
      toast.info('Parsing ModSecurity logs...');
      const res = await axios.get('/api/attacks/parse-logs');
      toast.success(res.data.message);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to parse logs');
    }
  };

  if (loading) {
    return <div className='p-5 text-center'>Loading...</div>;
  }

  const pieData = [
    { title: 'XSS', value: stats.byType.xss, color: '#ef4444' },
    { title: 'SQLi', value: stats.byType.sqli, color: '#f59e0b' },
    { title: 'RCE', value: stats.byType.rce, color: '#8b5cf6' },
    { title: 'LFI', value: stats.byType.lfi, color: '#3b82f6' },
    { title: 'RFI', value: stats.byType.rfi, color: '#10b981' },
    { title: 'Other', value: stats.byType.other, color: '#6b7280' },
  ].filter(item => item.value > 0);

  return (
    <div className='p-5'>
      <div className='flex justify-between items-center mb-5 border-b-2 pb-2'>
        <h1 className='font-semibold text-2xl dark:text-white'>WAF Attack Statistics</h1>
        <button
          onClick={handleParseLogs}
          className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition'
        >
          Parse Logs
        </button>
      </div>

      {/* Statistics Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mb-6'>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow'>
          <h3 className='text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2'>Total Attacks</h3>
          <p className='text-3xl font-bold text-gray-800 dark:text-white'>{stats.total}</p>
        </div>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow'>
          <h3 className='text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2'>Blocked</h3>
          <p className='text-3xl font-bold text-green-600'>{stats.blocked}</p>
        </div>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow'>
          <h3 className='text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2'>Last 24h</h3>
          <p className='text-3xl font-bold text-orange-600'>{stats.last24h}</p>
        </div>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow'>
          <h3 className='text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2'>Critical</h3>
          <p className='text-3xl font-bold text-red-600'>{stats.bySeverity.critical}</p>
        </div>
      </div>

      {/* Charts */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-6'>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow'>
          <h3 className='text-lg font-semibold mb-4 dark:text-white'>Attacks by Type</h3>
          {pieData.length > 0 ? (
            <div className='flex items-center gap-4'>
              <div className='w-48 h-48'>
                <PieChart data={pieData} lineWidth={50} />
              </div>
              <div className='flex-1'>
                {pieData.map((item) => (
                  <div key={item.title} className='flex items-center gap-2 mb-2'>
                    <div
                      className='w-4 h-4 rounded'
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className='text-sm dark:text-gray-300'>
                      {item.title}: {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className='text-gray-500 dark:text-gray-400'>No attacks recorded</p>
          )}
        </div>

        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow'>
          <h3 className='text-lg font-semibold mb-4 dark:text-white'>Top Attacked Endpoints</h3>
          {stats.topEndpoints.length > 0 ? (
            <ul className='space-y-2'>
              {stats.topEndpoints.map((endpoint, idx) => (
                <li key={idx} className='flex justify-between items-center border-b dark:border-gray-700 pb-2'>
                  <span className='text-sm font-mono dark:text-gray-300'>{endpoint._id}</span>
                  <span className='bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 px-2 py-1 rounded text-xs font-semibold'>
                    {endpoint.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className='text-gray-500 dark:text-gray-400'>No data available</p>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-4'>
        <div className='flex gap-4'>
          <div>
            <label className='block text-sm font-semibold mb-2 dark:text-gray-300'>Attack Type</label>
            <select
              value={filter.attackType}
              onChange={(e) => setFilter({ ...filter, attackType: e.target.value })}
              className='border-2 border-gray-300 dark:border-gray-600 rounded px-3 py-2 dark:bg-gray-700 dark:text-white'
            >
              <option value=''>All</option>
              <option value='XSS'>XSS</option>
              <option value='SQLi'>SQL Injection</option>
              <option value='RCE'>RCE</option>
              <option value='LFI'>LFI</option>
              <option value='RFI'>RFI</option>
              <option value='Other'>Other</option>
            </select>
          </div>
          <div>
            <label className='block text-sm font-semibold mb-2 dark:text-gray-300'>Severity</label>
            <select
              value={filter.severity}
              onChange={(e) => setFilter({ ...filter, severity: e.target.value })}
              className='border-2 border-gray-300 dark:border-gray-600 rounded px-3 py-2 dark:bg-gray-700 dark:text-white'
            >
              <option value=''>All</option>
              <option value='CRITICAL'>Critical</option>
              <option value='HIGH'>High</option>
              <option value='MEDIUM'>Medium</option>
              <option value='LOW'>Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Attacks Table */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden'>
        <table className='w-full'>
          <thead className='bg-gray-100 dark:bg-gray-700'>
            <tr>
              <th className='text-left p-3 dark:text-gray-300'>Time</th>
              <th className='text-left p-3 dark:text-gray-300'>Type</th>
              <th className='text-left p-3 dark:text-gray-300'>Severity</th>
              <th className='text-left p-3 dark:text-gray-300'>Source IP</th>
              <th className='text-left p-3 dark:text-gray-300'>Endpoint</th>
              <th className='text-left p-3 dark:text-gray-300'>Status</th>
            </tr>
          </thead>
          <tbody>
            {attacks.length > 0 ? (
              attacks.map((attack, idx) => (
                <tr key={attack._id || idx} className='border-b dark:border-gray-700'>
                  <td className='p-3 text-sm dark:text-gray-300'>
                    {new Date(attack.timestamp).toLocaleString()}
                  </td>
                  <td className='p-3'>
                    <span className='bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 px-2 py-1 rounded text-xs font-semibold'>
                      {attack.attackType}
                    </span>
                  </td>
                  <td className='p-3'>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        attack.severity === 'CRITICAL'
                          ? 'bg-red-600 text-white'
                          : attack.severity === 'HIGH'
                          ? 'bg-orange-500 text-white'
                          : attack.severity === 'MEDIUM'
                          ? 'bg-yellow-500 text-white'
                          : 'bg-blue-500 text-white'
                      }`}
                    >
                      {attack.severity}
                    </span>
                  </td>
                  <td className='p-3 text-sm font-mono dark:text-gray-300'>{attack.sourceIP}</td>
                  <td className='p-3 text-sm font-mono dark:text-gray-300'>{attack.targetEndpoint}</td>
                  <td className='p-3'>
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        attack.blocked
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                      }`}
                    >
                      {attack.blocked ? 'Blocked' : 'Allowed'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan='6' className='p-4 text-center text-gray-500 dark:text-gray-400'>
                  No attacks recorded. Click "Parse Logs" to import from ModSecurity.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AttacksPage;
