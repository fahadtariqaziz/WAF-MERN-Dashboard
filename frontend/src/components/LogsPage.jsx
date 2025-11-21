import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaFileAlt, FaSearch, FaSync, FaDownload } from 'react-icons/fa';

const LogsPage = () => {
  const [selectedLog, setSelectedLog] = useState('apache-access');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [numLines, setNumLines] = useState(100);
  const [searchPattern, setSearchPattern] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [stats, setStats] = useState(null);

  const logTypes = [
    { value: 'apache-access', label: 'Apache Access Log', color: 'blue', endpoint: '/api/logs/apache-access' },
    { value: 'apache-error', label: 'Apache Error Log', color: 'red', endpoint: '/api/logs/apache-error' },
    { value: 'modsecurity', label: 'ModSecurity Audit Log', color: 'orange', endpoint: '/api/logs/modsecurity' },
    { value: 'backend', label: 'Backend Application Log', color: 'green', endpoint: '/api/logs/backend' },
    { value: 'auth', label: 'System Auth Log', color: 'purple', endpoint: '/api/logs/system?type=auth' },
    { value: 'syslog', label: 'System Log', color: 'gray', endpoint: '/api/logs/system?type=syslog' },
    { value: 'iptables', label: 'iptables Firewall Log', color: 'indigo', endpoint: '/api/logs/iptables' }
  ];

  useEffect(() => {
    fetchLogs();
    fetchStats();
  }, [selectedLog, numLines]);

  useEffect(() => {
    let interval;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchLogs();
      }, 5000); // Refresh every 5 seconds
    }
    return () => clearInterval(interval);
  }, [autoRefresh, selectedLog, numLines]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const logType = logTypes.find(lt => lt.value === selectedLog);
      const endpoint = `${logType.endpoint}${logType.endpoint.includes('?') ? '&' : '?'}lines=${numLines}`;
      const res = await axios.get(endpoint);
      setLogs(res.data.logs || []);
    } catch (error) {
      console.error('Fetch logs error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/logs/stats');
      setStats(res.data.stats);
    } catch (error) {
      console.error('Fetch stats error:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchPattern.trim()) {
      toast.error('Please enter a search pattern');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('/api/logs/search', {
        logType: selectedLog,
        pattern: searchPattern,
        lines: numLines
      });
      setLogs(res.data.logs || []);
      toast.success(`Found ${res.data.lines} matching lines`);
    } catch (error) {
      console.error('Search logs error:', error);
      toast.error(error.response?.data?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const logType = logTypes.find(lt => lt.value === selectedLog);
    const content = logs.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedLog}-${new Date().toISOString().split('T')[0]}.log`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Log file downloaded');
  };

  const getLogColor = (log) => {
    const logLower = log.toLowerCase();
    if (logLower.includes('error') || logLower.includes('fail') || logLower.includes('critical')) {
      return 'text-red-600 dark:text-red-400';
    }
    if (logLower.includes('warn') || logLower.includes('alert')) {
      return 'text-yellow-600 dark:text-yellow-400';
    }
    if (logLower.includes('success') || logLower.includes('ok')) {
      return 'text-green-600 dark:text-green-400';
    }
    return 'text-gray-700 dark:text-gray-300';
  };

  const currentLogType = logTypes.find(lt => lt.value === selectedLog);

  return (
    <div className='p-5 space-y-6'>
      {/* Header */}
      <div className='flex justify-between items-center'>
        <h1 className='text-2xl font-bold dark:text-white'>System Logs</h1>
        <div className='flex gap-2'>
          <button
            onClick={fetchLogs}
            disabled={loading}
            className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-2 disabled:opacity-50'
          >
            <FaSync className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            onClick={handleDownload}
            disabled={logs.length === 0}
            className='px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center gap-2 disabled:opacity-50'
          >
            <FaDownload /> Download
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className='grid grid-cols-1 md:grid-cols-5 gap-4'>
          <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
            <p className='text-gray-500 dark:text-gray-400 text-sm'>Apache Access</p>
            <p className='text-2xl font-bold dark:text-white'>{stats.apacheAccess.toLocaleString()}</p>
            <p className='text-xs text-gray-400'>lines</p>
          </div>
          <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
            <p className='text-gray-500 dark:text-gray-400 text-sm'>Apache Error</p>
            <p className='text-2xl font-bold text-red-500'>{stats.apacheError.toLocaleString()}</p>
            <p className='text-xs text-gray-400'>lines</p>
          </div>
          <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
            <p className='text-gray-500 dark:text-gray-400 text-sm'>ModSecurity</p>
            <p className='text-2xl font-bold text-orange-500'>{stats.modsecurity.toLocaleString()}</p>
            <p className='text-xs text-gray-400'>lines</p>
          </div>
          <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
            <p className='text-gray-500 dark:text-gray-400 text-sm'>System Auth</p>
            <p className='text-2xl font-bold text-purple-500'>{stats.system.toLocaleString()}</p>
            <p className='text-xs text-gray-400'>lines</p>
          </div>
          <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
            <p className='text-gray-500 dark:text-gray-400 text-sm'>iptables Rules</p>
            <p className='text-2xl font-bold text-indigo-500'>{stats.iptablesRules || 0}</p>
            <p className='text-xs text-gray-400'>active</p>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow p-4 space-y-4'>
        <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
          {/* Log Type Selection */}
          <div>
            <label className='block text-sm font-medium mb-2 dark:text-gray-300'>Select Log Type</label>
            <select
              value={selectedLog}
              onChange={(e) => setSelectedLog(e.target.value)}
              className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
            >
              {logTypes.map(lt => (
                <option key={lt.value} value={lt.value}>{lt.label}</option>
              ))}
            </select>
          </div>

          {/* Number of Lines */}
          <div>
            <label className='block text-sm font-medium mb-2 dark:text-gray-300'>Number of Lines</label>
            <select
              value={numLines}
              onChange={(e) => setNumLines(parseInt(e.target.value))}
              className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
            >
              <option value={50}>Last 50 lines</option>
              <option value={100}>Last 100 lines</option>
              <option value={200}>Last 200 lines</option>
              <option value={500}>Last 500 lines</option>
              <option value={1000}>Last 1000 lines</option>
            </select>
          </div>

          {/* Auto Refresh Toggle */}
          <div>
            <label className='block text-sm font-medium mb-2 dark:text-gray-300'>Auto Refresh</label>
            <div className='flex items-center h-10'>
              <label className='relative inline-flex items-center cursor-pointer'>
                <input
                  type='checkbox'
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className='sr-only peer'
                />
                <div className='w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[""] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600'></div>
                <span className='ml-3 text-sm font-medium text-gray-900 dark:text-gray-300'>
                  {autoRefresh ? 'On (5s)' : 'Off'}
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className='flex gap-2'>
          <input
            type='text'
            value={searchPattern}
            onChange={(e) => setSearchPattern(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder='Search logs (regex supported)...'
            className='flex-1 px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
          />
          <button
            onClick={handleSearch}
            className='px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 flex items-center gap-2'
          >
            <FaSearch /> Search
          </button>
          {searchPattern && (
            <button
              onClick={() => {
                setSearchPattern('');
                fetchLogs();
              }}
              className='px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600'
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Log Viewer */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden'>
        <div className='p-4 border-b dark:border-gray-700 flex justify-between items-center'>
          <div className='flex items-center gap-2'>
            <FaFileAlt className={`text-${currentLogType.color}-500`} />
            <h2 className='text-xl font-semibold dark:text-white'>{currentLogType.label}</h2>
            {loading && <span className='text-sm text-gray-500 dark:text-gray-400'>(Loading...)</span>}
          </div>
          <span className='text-sm text-gray-500 dark:text-gray-400'>
            {logs.length} {logs.length === 1 ? 'line' : 'lines'}
          </span>
        </div>

        <div className='p-4 bg-gray-900 text-gray-100 font-mono text-sm overflow-x-auto max-h-[600px] overflow-y-auto'>
          {loading ? (
            <div className='text-center py-8 text-gray-400'>Loading logs...</div>
          ) : logs.length === 0 ? (
            <div className='text-center py-8 text-gray-400'>No logs available</div>
          ) : (
            <div className='space-y-1'>
              {logs.map((log, index) => (
                <div
                  key={index}
                  className='hover:bg-gray-800 px-2 py-1 rounded border-l-2 border-transparent hover:border-blue-500'
                >
                  <span className='text-gray-500 select-none mr-2'>{index + 1}.</span>
                  <span className={getLogColor(log)}>{log}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Info Panel */}
      <div className='bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4'>
        <h3 className='font-semibold text-blue-800 dark:text-blue-200 mb-2'>Log Viewer Tips</h3>
        <ul className='text-sm text-blue-700 dark:text-blue-300 space-y-1'>
          <li>• <strong>Color Coding:</strong> Errors in red, warnings in yellow, success in green</li>
          <li>• <strong>Search:</strong> Use regex patterns (e.g., "error|fail" for multiple terms)</li>
          <li>• <strong>Auto Refresh:</strong> Enable to monitor logs in real-time (updates every 5 seconds)</li>
          <li>• <strong>Download:</strong> Export current logs to a text file for offline analysis</li>
          <li>• <strong>Hover:</strong> Hover over log lines for better readability</li>
        </ul>
      </div>
    </div>
  );
};

export default LogsPage;
