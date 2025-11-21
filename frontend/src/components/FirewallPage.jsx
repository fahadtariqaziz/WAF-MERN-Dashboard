import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaShieldAlt, FaBan, FaCheck, FaTrash, FaPlus, FaPowerOff } from 'react-icons/fa';

const FirewallPage = () => {
  const [stats, setStats] = useState(null);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBlockPortModal, setShowBlockPortModal] = useState(false);
  const [showBlockIpModal, setShowBlockIpModal] = useState(false);

  // Form states
  const [portForm, setPortForm] = useState({
    port: '',
    protocol: 'tcp',
    action: 'DROP',
    description: ''
  });

  const [ipForm, setIpForm] = useState({
    ip: '',
    action: 'DROP',
    description: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statusRes, rulesRes] = await Promise.all([
        axios.get('/api/firewall/status'),
        axios.get('/api/firewall/rules')
      ]);

      setStats(statusRes.data.stats);
      setRules(rulesRes.data.rules);
    } catch (error) {
      console.error('Fetch firewall data error:', error);
      toast.error('Failed to fetch firewall data');
    } finally {
      setLoading(false);
    }
  };

  const handleBlockPort = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/firewall/block-port', portForm);
      toast.success(`Port ${portForm.port} blocked successfully`);
      setShowBlockPortModal(false);
      setPortForm({ port: '', protocol: 'tcp', action: 'DROP', description: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to block port');
    }
  };

  const handleBlockIp = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/firewall/block-ip', ipForm);
      toast.success(`IP ${ipForm.ip} blocked successfully`);
      setShowBlockIpModal(false);
      setIpForm({ ip: '', action: 'DROP', description: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to block IP');
    }
  };

  const handleDeleteRule = async (id) => {
    if (!window.confirm('Are you sure you want to delete this rule?')) return;

    try {
      await axios.delete(`/api/firewall/rule/${id}`);
      toast.success('Rule deleted successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete rule');
    }
  };

  const handleToggleRule = async (id) => {
    try {
      await axios.put(`/api/firewall/rule/${id}/toggle`);
      toast.success('Rule toggled successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to toggle rule');
    }
  };

  const handleFlushRules = async () => {
    if (!window.confirm('⚠️ WARNING: This will remove ALL iptables rules! Are you sure?')) return;

    try {
      await axios.post('/api/firewall/flush');
      toast.success('All firewall rules flushed successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to flush rules');
    }
  };

  if (loading) {
    return <div className='p-5 text-center'>Loading firewall data...</div>;
  }

  return (
    <div className='p-5 space-y-6'>
      {/* Header */}
      <div className='flex justify-between items-center'>
        <h1 className='text-2xl font-bold dark:text-white'>Firewall Management</h1>
        <div className='flex gap-2'>
          <button
            onClick={() => setShowBlockPortModal(true)}
            className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-2'
          >
            <FaPlus /> Block Port
          </button>
          <button
            onClick={() => setShowBlockIpModal(true)}
            className='px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 flex items-center gap-2'
          >
            <FaPlus /> Block IP
          </button>
          <button
            onClick={handleFlushRules}
            className='px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 flex items-center gap-2'
          >
            <FaPowerOff /> Flush All
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-gray-500 dark:text-gray-400 text-sm'>Total Rules</p>
              <p className='text-2xl font-bold dark:text-white'>{stats?.totalRules || 0}</p>
            </div>
            <FaShieldAlt className='text-3xl text-blue-500' />
          </div>
        </div>

        <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-gray-500 dark:text-gray-400 text-sm'>Active Rules</p>
              <p className='text-2xl font-bold dark:text-white'>{stats?.activeRules || 0}</p>
            </div>
            <FaCheck className='text-3xl text-green-500' />
          </div>
        </div>

        <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-gray-500 dark:text-gray-400 text-sm'>Blocked Ports</p>
              <p className='text-2xl font-bold dark:text-white'>{stats?.portBlocks || 0}</p>
            </div>
            <FaBan className='text-3xl text-red-500' />
          </div>
        </div>

        <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-gray-500 dark:text-gray-400 text-sm'>Blocked IPs</p>
              <p className='text-2xl font-bold dark:text-white'>{stats?.ipBlocks || 0}</p>
            </div>
            <FaBan className='text-3xl text-orange-500' />
          </div>
        </div>
      </div>

      {/* Firewall Rules Table */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden'>
        <div className='p-4 border-b dark:border-gray-700'>
          <h2 className='text-xl font-semibold dark:text-white'>Active Firewall Rules</h2>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead className='bg-gray-50 dark:bg-gray-700'>
              <tr>
                <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Type</th>
                <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Target</th>
                <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Protocol</th>
                <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Action</th>
                <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Description</th>
                <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Status</th>
                <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Created By</th>
                <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Actions</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {rules.length === 0 ? (
                <tr>
                  <td colSpan='8' className='px-4 py-8 text-center text-gray-500 dark:text-gray-400'>
                    No firewall rules configured yet
                  </td>
                </tr>
              ) : (
                rules.map((rule) => (
                  <tr key={rule._id} className='hover:bg-gray-50 dark:hover:bg-gray-700'>
                    <td className='px-4 py-3'>
                      <span className={`px-2 py-1 text-xs rounded ${
                        rule.ruleType === 'PORT_BLOCK' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                        rule.ruleType === 'IP_BLOCK' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      }`}>
                        {rule.ruleType.replace('_', ' ')}
                      </span>
                    </td>
                    <td className='px-4 py-3 font-mono text-sm dark:text-gray-300'>{rule.target}</td>
                    <td className='px-4 py-3 text-sm dark:text-gray-300'>{rule.protocol || 'N/A'}</td>
                    <td className='px-4 py-3'>
                      <span className={`px-2 py-1 text-xs rounded ${
                        rule.action === 'DROP' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                        rule.action === 'REJECT' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' :
                        'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      }`}>
                        {rule.action}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-sm dark:text-gray-300'>{rule.description || '-'}</td>
                    <td className='px-4 py-3'>
                      <span className={`px-2 py-1 text-xs rounded ${
                        rule.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                        'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                      }`}>
                        {rule.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-sm dark:text-gray-300'>{rule.createdBy?.username || 'Unknown'}</td>
                    <td className='px-4 py-3'>
                      <div className='flex gap-2'>
                        <button
                          onClick={() => handleToggleRule(rule._id)}
                          className={`p-2 rounded ${
                            rule.isActive ? 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900' :
                            'text-green-600 hover:bg-green-50 dark:hover:bg-green-900'
                          }`}
                          title={rule.isActive ? 'Deactivate' : 'Activate'}
                        >
                          <FaPowerOff />
                        </button>
                        <button
                          onClick={() => handleDeleteRule(rule._id)}
                          className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded'
                          title='Delete'
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Block Port Modal */}
      {showBlockPortModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md'>
            <h2 className='text-xl font-bold mb-4 dark:text-white'>Block Port</h2>
            <form onSubmit={handleBlockPort} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Port Number</label>
                <input
                  type='number'
                  min='1'
                  max='65535'
                  value={portForm.port}
                  onChange={(e) => setPortForm({ ...portForm, port: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  placeholder='e.g., 8080'
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Protocol</label>
                <select
                  value={portForm.protocol}
                  onChange={(e) => setPortForm({ ...portForm, protocol: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                >
                  <option value='tcp'>TCP</option>
                  <option value='udp'>UDP</option>
                  <option value='both'>Both</option>
                </select>
              </div>

              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Action</label>
                <select
                  value={portForm.action}
                  onChange={(e) => setPortForm({ ...portForm, action: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                >
                  <option value='DROP'>DROP (Silent)</option>
                  <option value='REJECT'>REJECT (Send response)</option>
                </select>
              </div>

              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Description (Optional)</label>
                <input
                  type='text'
                  value={portForm.description}
                  onChange={(e) => setPortForm({ ...portForm, description: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  placeholder='e.g., Block unauthorized access'
                />
              </div>

              <div className='flex gap-2 justify-end'>
                <button
                  type='button'
                  onClick={() => setShowBlockPortModal(false)}
                  className='px-4 py-2 border rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 dark:text-white'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                >
                  Block Port
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Block IP Modal */}
      {showBlockIpModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md'>
            <h2 className='text-xl font-bold mb-4 dark:text-white'>Block IP Address</h2>
            <form onSubmit={handleBlockIp} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>IP Address</label>
                <input
                  type='text'
                  value={ipForm.ip}
                  onChange={(e) => setIpForm({ ...ipForm, ip: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  placeholder='e.g., 192.168.1.100'
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Action</label>
                <select
                  value={ipForm.action}
                  onChange={(e) => setIpForm({ ...ipForm, action: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                >
                  <option value='DROP'>DROP (Silent)</option>
                  <option value='REJECT'>REJECT (Send response)</option>
                </select>
              </div>

              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Description (Optional)</label>
                <input
                  type='text'
                  value={ipForm.description}
                  onChange={(e) => setIpForm({ ...ipForm, description: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  placeholder='e.g., Suspicious activity detected'
                />
              </div>

              <div className='flex gap-2 justify-end'>
                <button
                  type='button'
                  onClick={() => setShowBlockIpModal(false)}
                  className='px-4 py-2 border rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 dark:text-white'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600'
                >
                  Block IP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FirewallPage;
