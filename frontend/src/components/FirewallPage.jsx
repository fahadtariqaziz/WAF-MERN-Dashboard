import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaShieldAlt, FaBan, FaCheck, FaTrash, FaPlus, FaPowerOff, FaEdit, FaDownload, FaCog } from 'react-icons/fa';

// Rules Table Component
const RulesTable = ({ rules, onToggle, onDelete, onEdit }) => {
  if (rules.length === 0) {
    return (
      <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
        No rules found
      </div>
    );
  }

  return (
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
            <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Actions</th>
          </tr>
        </thead>
        <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
          {rules.map((rule) => (
            <tr key={rule._id} className='hover:bg-gray-50 dark:hover:bg-gray-700'>
              <td className='px-4 py-3'>
                <span className={`px-2 py-1 text-xs rounded ${
                  rule.ruleType === 'PORT_BLOCK' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                  rule.ruleType === 'IP_BLOCK' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                  rule.ruleType === 'WEBSITE_BLOCK' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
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
              <td className='px-4 py-3'>
                <div className='flex gap-2'>
                  <button
                    onClick={() => onEdit(rule)}
                    className='p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900 rounded'
                    title='Edit'
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => onToggle(rule._id)}
                    className={`p-2 rounded ${
                      rule.isActive ? 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900' :
                      'text-green-600 hover:bg-green-50 dark:hover:bg-green-900'
                    }`}
                    title={rule.isActive ? 'Deactivate' : 'Activate'}
                  >
                    <FaPowerOff />
                  </button>
                  <button
                    onClick={() => onDelete(rule._id)}
                    className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded'
                    title='Delete'
                  >
                    <FaTrash />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Rate Limits Tab Component
const RateLimitsTab = ({ rateLimits, onDelete }) => {
  if (rateLimits.length === 0) {
    return (
      <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
        No rate limited IPs
      </div>
    );
  }

  const formatDuration = (duration) => {
    switch (duration) {
      case '30min': return '30 minutes';
      case '2hours': return '2 hours';
      case '1day': return '1 day';
      case 'permanent': return 'Permanent';
      default: return duration;
    }
  };

  return (
    <div className='overflow-x-auto'>
      <table className='w-full'>
        <thead className='bg-gray-50 dark:bg-gray-700'>
          <tr>
            <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>IP Address</th>
            <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Violations</th>
            <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Ban Duration</th>
            <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Status</th>
            <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Last Violation</th>
            <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Actions</th>
          </tr>
        </thead>
        <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
          {rateLimits.map((limit) => (
            <tr key={limit._id} className='hover:bg-gray-50 dark:hover:bg-gray-700'>
              <td className='px-4 py-3 font-mono text-sm dark:text-gray-300'>{limit.ip}</td>
              <td className='px-4 py-3 text-sm dark:text-gray-300'>{limit.violationCount}</td>
              <td className='px-4 py-3 text-sm dark:text-gray-300'>{formatDuration(limit.currentBanDuration)}</td>
              <td className='px-4 py-3'>
                <span className={`px-2 py-1 text-xs rounded ${
                  limit.isCurrentlyBanned ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                  'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                }`}>
                  {limit.isCurrentlyBanned ? 'Banned' : 'Active'}
                </span>
              </td>
              <td className='px-4 py-3 text-sm dark:text-gray-300'>
                {new Date(limit.lastViolation).toLocaleString()}
              </td>
              <td className='px-4 py-3'>
                <button
                  onClick={() => onDelete(limit.ip)}
                  className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded'
                  title='Remove'
                >
                  <FaTrash />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ModSecurity Rule Sets Component
const ModSecurityRuleSetsTable = ({ ruleSets, onDownload, onDelete, onToggle }) => {
  if (!ruleSets || ruleSets.length === 0) {
    return (
      <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
        No rule sets available
      </div>
    );
  }

  const getRuleTypeColor = (ruleType) => {
    const colors = {
      modsecurity: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      snort: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      suricata: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      fail2ban: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      iplist: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
      clamav: 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200',
      custom: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return colors[ruleType] || colors.custom;
  };

  const getCategoryColor = (category) => {
    const colors = {
      core: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
      additional: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'threat-intel': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
      ids: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      malware: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      custom: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    };
    return colors[category] || colors.custom;
  };

  // Group by rule type
  const groupedRules = ruleSets.reduce((acc, ruleSet) => {
    const type = ruleSet.ruleType || 'custom';
    if (!acc[type]) acc[type] = [];
    acc[type].push(ruleSet);
    return acc;
  }, {});

  const ruleTypeLabels = {
    modsecurity: 'ModSecurity WAF Rules',
    snort: 'Snort IDS Rules',
    suricata: 'Suricata IDS Rules',
    fail2ban: 'Fail2Ban Filters',
    iplist: 'IP Blacklists / Threat Intelligence',
    clamav: 'ClamAV Malware Signatures',
    custom: 'Custom Rules'
  };

  return (
    <div className='space-y-6'>
      {Object.entries(groupedRules).map(([ruleType, rules]) => (
        <div key={ruleType}>
          <h4 className='text-md font-semibold dark:text-white mb-3 flex items-center gap-2'>
            <span className={`px-3 py-1 text-sm rounded ${getRuleTypeColor(ruleType)}`}>
              {ruleTypeLabels[ruleType] || ruleType}
            </span>
            <span className='text-sm text-gray-500'>({rules.length})</span>
          </h4>
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead className='bg-gray-50 dark:bg-gray-700'>
                <tr>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Name</th>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Description</th>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Version</th>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Size</th>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Category</th>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Status</th>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Actions</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {rules.map((ruleSet) => (
                  <tr key={ruleSet._id} className='hover:bg-gray-50 dark:hover:bg-gray-700'>
                    <td className='px-4 py-3 text-sm font-medium dark:text-gray-300'>{ruleSet.name}</td>
                    <td className='px-4 py-3 text-xs dark:text-gray-400 max-w-xs truncate'>{ruleSet.description}</td>
                    <td className='px-4 py-3 text-xs dark:text-gray-400'>{ruleSet.version}</td>
                    <td className='px-4 py-3 text-xs dark:text-gray-400'>{ruleSet.size || 'N/A'}</td>
                    <td className='px-4 py-3'>
                      <span className={`px-2 py-1 text-xs rounded ${getCategoryColor(ruleSet.category)}`}>
                        {ruleSet.category}
                      </span>
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex flex-col gap-1'>
                        {ruleSet.isDownloaded ? (
                          <>
                            <span className='px-2 py-1 text-xs rounded bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'>
                              Downloaded
                            </span>
                            {ruleSet.isActive && (
                              <span className='px-2 py-1 text-xs rounded bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'>
                                Active
                              </span>
                            )}
                          </>
                        ) : (
                          <span className='px-2 py-1 text-xs rounded bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'>
                            Not Downloaded
                          </span>
                        )}
                      </div>
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex gap-2'>
                        {!ruleSet.isDownloaded ? (
                          <button
                            onClick={() => onDownload(ruleSet._id)}
                            className='p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900 rounded'
                            title='Download'
                          >
                            <FaDownload />
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => onToggle(ruleSet._id)}
                              className={`p-2 rounded ${
                                ruleSet.isActive ? 'text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900' :
                                'text-green-600 hover:bg-green-50 dark:hover:bg-green-900'
                              }`}
                              title={ruleSet.isActive ? 'Deactivate' : 'Activate'}
                            >
                              <FaPowerOff />
                            </button>
                            <button
                              onClick={() => onDelete(ruleSet._id)}
                              className='p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded'
                              title='Delete'
                            >
                              <FaTrash />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
};

// All Rules Tab Component
const AllRulesTab = ({ allRulesData, rules, onEdit, onToggle, onDelete, modsecRuleSets, onModSecDownload, onModSecDelete, onModSecToggle }) => {
  if (!allRulesData) {
    return <div className='text-center py-8 text-gray-500 dark:text-gray-400'>Loading...</div>;
  }

  return (
    <div className='space-y-6'>
      {/* Custom Rules */}
      <div>
        <h3 className='text-lg font-semibold dark:text-white mb-3'>
          Custom Firewall Rules ({allRulesData.customRules?.count || 0})
        </h3>
        <RulesTable rules={rules} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />
      </div>

      {/* Available Security Rule Sets to Download */}
      <div>
        <h3 className='text-lg font-semibold dark:text-white mb-3 flex items-center gap-2'>
          <span>Available Security Rule Sets</span>
          <span className='text-sm font-normal text-gray-500'>({modsecRuleSets?.length || 0} total)</span>
        </h3>
        <p className='text-sm text-gray-600 dark:text-gray-400 mb-4'>
          Download and activate security rules: ModSecurity WAF, Snort/Suricata IDS, Fail2Ban filters, IP blacklists, and ClamAV signatures
        </p>
        <ModSecurityRuleSetsTable
          ruleSets={modsecRuleSets}
          onDownload={onModSecDownload}
          onDelete={onModSecDelete}
          onToggle={onModSecToggle}
        />
      </div>

      {/* ModSecurity Rules */}
      <div>
        <h3 className='text-lg font-semibold dark:text-white mb-3'>
          Downloaded ModSecurity Rules ({allRulesData.modsecurityRules?.count || 0})
        </h3>
        {allRulesData.modsecurityRules?.rules.length > 0 ? (
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead className='bg-gray-50 dark:bg-gray-700'>
                <tr>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Type</th>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Filename</th>
                  <th className='px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase'>Status</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {allRulesData.modsecurityRules.rules.map((rule, index) => (
                  <tr key={index} className='hover:bg-gray-50 dark:hover:bg-gray-700'>
                    <td className='px-4 py-3'>
                      <span className='px-2 py-1 text-xs rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'>
                        {rule.type}
                      </span>
                    </td>
                    <td className='px-4 py-3 font-mono text-sm dark:text-gray-300'>{rule.filename}</td>
                    <td className='px-4 py-3'>
                      <span className='px-2 py-1 text-xs rounded bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'>
                        {rule.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className='text-center py-4 text-gray-500 dark:text-gray-400'>
            ModSecurity rules not available or not configured
          </div>
        )}
      </div>

      {/* IPTables Rules */}
      <div>
        <h3 className='text-lg font-semibold dark:text-white mb-3'>IPTables Rules (Raw Output)</h3>
        <pre className='bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-xs font-mono max-h-96'>
          {allRulesData.iptablesRules?.output || 'No iptables output available'}
        </pre>
      </div>
    </div>
  );
};

// Rate Limit Settings Tab Component
const RateLimitSettingsTab = ({ settings, onUpdate }) => {
  const [formData, setFormData] = useState({
    enabled: settings?.enabled ?? true,
    windowMs: settings?.windowMs ?? 60000,
    maxRequests: settings?.maxRequests ?? 100,
    banDuration: settings?.banDuration ?? '2hours',
    message: settings?.message ?? 'Too many requests, please try again later.',
    whitelist: settings?.whitelist?.join(', ') ?? ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      ...formData,
      whitelist: formData.whitelist.split(',').map(ip => ip.trim()).filter(ip => ip)
    };
    onUpdate(data);
  };

  return (
    <div className='max-w-2xl'>
      <form onSubmit={handleSubmit} className='space-y-6'>
        <div className='bg-white dark:bg-gray-800 p-6 rounded-lg shadow'>
          <h3 className='text-lg font-semibold dark:text-white mb-4'>Global Rate Limit Settings</h3>

          <div className='space-y-4'>
            <div className='flex items-center'>
              <input
                type='checkbox'
                checked={formData.enabled}
                onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                className='w-4 h-4 text-blue-600 rounded'
              />
              <label className='ml-2 text-sm dark:text-gray-300'>Enable Rate Limiting</label>
            </div>

            <div>
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>
                Time Window (ms) - {(formData.windowMs / 1000).toFixed(0)}s
              </label>
              <input
                type='range'
                min='1000'
                max='3600000'
                step='1000'
                value={formData.windowMs}
                onChange={(e) => setFormData({ ...formData, windowMs: parseInt(e.target.value) })}
                className='w-full'
              />
              <p className='text-xs text-gray-500 mt-1'>Time window for counting requests</p>
            </div>

            <div>
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>
                Max Requests per Window
              </label>
              <input
                type='number'
                min='1'
                max='10000'
                value={formData.maxRequests}
                onChange={(e) => setFormData({ ...formData, maxRequests: parseInt(e.target.value) })}
                className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
              />
            </div>

            <div>
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>
                Ban Duration
              </label>
              <select
                value={formData.banDuration}
                onChange={(e) => setFormData({ ...formData, banDuration: e.target.value })}
                className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
              >
                <option value='30min'>30 minutes</option>
                <option value='2hours'>2 hours</option>
                <option value='1day'>1 day</option>
                <option value='permanent'>Permanent</option>
              </select>
            </div>

            <div>
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>
                Error Message
              </label>
              <input
                type='text'
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
              />
            </div>

            <div>
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>
                Whitelist IPs (comma-separated)
              </label>
              <textarea
                value={formData.whitelist}
                onChange={(e) => setFormData({ ...formData, whitelist: e.target.value })}
                className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                rows='3'
                placeholder='e.g., 192.168.1.1, 10.0.0.1'
              />
            </div>
          </div>

          <button
            type='submit'
            className='mt-4 px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
          >
            Update Settings
          </button>
        </div>
      </form>
    </div>
  );
};

const FirewallPage = () => {
  const [stats, setStats] = useState(null);
  const [rules, setRules] = useState([]);
  const [rateLimits, setRateLimits] = useState([]);
  const [allRulesData, setAllRulesData] = useState(null);
  const [modsecRuleSets, setModsecRuleSets] = useState([]);
  const [rateLimitSettings, setRateLimitSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBlockPortModal, setShowBlockPortModal] = useState(false);
  const [showBlockIpModal, setShowBlockIpModal] = useState(false);
  const [showBlockWebsiteModal, setShowBlockWebsiteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [activeTab, setActiveTab] = useState('port-block');
  const [filterText, setFilterText] = useState('');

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

  const [websiteForm, setWebsiteForm] = useState({
    domain: '',
    action: 'DROP',
    description: ''
  });

  const [editForm, setEditForm] = useState({
    description: '',
    action: 'DROP'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statusRes, rulesRes, rateLimitsRes, allRulesRes, modsecRes, rateLimitSettingsRes] = await Promise.all([
        axios.get('/api/firewall/status'),
        axios.get('/api/firewall/rules'),
        axios.get('/api/firewall/rate-limits'),
        axios.get('/api/firewall/all-rules'),
        axios.get('/api/firewall/modsec-rulesets'),
        axios.get('/api/firewall/rate-limit-settings')
      ]);

      setStats(statusRes.data.stats);
      setRules(rulesRes.data.rules);
      setRateLimits(rateLimitsRes.data.rateLimits);
      setAllRulesData(allRulesRes.data);
      setModsecRuleSets(modsecRes.data.ruleSets);
      setRateLimitSettings(rateLimitSettingsRes.data.settings);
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

  const handleBlockWebsite = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/firewall/block-website', websiteForm);
      toast.success(`Website ${websiteForm.domain} blocked successfully`);
      setShowBlockWebsiteModal(false);
      setWebsiteForm({ domain: '', action: 'DROP', description: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to block website');
    }
  };

  const handleEditRule = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/firewall/rule/${editingRule._id}/edit`, editForm);
      toast.success('Rule updated successfully');
      setShowEditModal(false);
      setEditingRule(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to edit rule');
    }
  };

  const openEditModal = (rule) => {
    setEditingRule(rule);
    setEditForm({
      description: rule.description || '',
      action: rule.action || 'DROP'
    });
    setShowEditModal(true);
  };

  const handleDeleteRateLimit = async (ip) => {
    if (!window.confirm(`Are you sure you want to remove rate limit tracking for ${ip}?`)) return;

    try {
      await axios.delete(`/api/firewall/rate-limit/${ip}`);
      toast.success('Rate limit removed successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove rate limit');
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

  const handleModSecDownload = async (id) => {
    try {
      await axios.post(`/api/firewall/modsec-rulesets/${id}/download`);
      toast.success('Rule set downloaded successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to download rule set');
    }
  };

  const handleModSecDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this rule set?')) return;

    try {
      await axios.delete(`/api/firewall/modsec-rulesets/${id}`);
      toast.success('Rule set removed successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove rule set');
    }
  };

  const handleModSecToggle = async (id) => {
    try {
      await axios.put(`/api/firewall/modsec-rulesets/${id}/toggle`);
      toast.success('Rule set toggled successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to toggle rule set');
    }
  };

  const handleUpdateRateLimitSettings = async (settings) => {
    try {
      await axios.put('/api/firewall/rate-limit-settings', settings);
      toast.success('Rate limit settings updated successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update rate limit settings');
    }
  };

  // Filter rules based on active tab and filter text
  const getFilteredRules = () => {
    let filtered = rules;

    // Filter by tab
    switch (activeTab) {
      case 'port-block':
        filtered = rules.filter(r => r.ruleType === 'PORT_BLOCK');
        break;
      case 'ip-block':
        filtered = rules.filter(r => r.ruleType === 'IP_BLOCK' || r.ruleType === 'IP_ALLOW');
        break;
      case 'website-block':
        filtered = rules.filter(r => r.ruleType === 'WEBSITE_BLOCK');
        break;
      case 'rate-limits':
        return rateLimits.filter(rl =>
          filterText === '' || rl.ip.toLowerCase().includes(filterText.toLowerCase())
        );
      case 'all-rules':
        return rules;
      default:
        filtered = rules;
    }

    // Apply text filter
    if (filterText) {
      filtered = filtered.filter(rule =>
        rule.target.toLowerCase().includes(filterText.toLowerCase()) ||
        (rule.description && rule.description.toLowerCase().includes(filterText.toLowerCase()))
      );
    }

    return filtered;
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
            onClick={() => setShowBlockWebsiteModal(true)}
            className='px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 flex items-center gap-2'
          >
            <FaPlus /> Block Website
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
      <div className='grid grid-cols-1 md:grid-cols-5 gap-4'>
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

        <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-gray-500 dark:text-gray-400 text-sm'>Blocked Websites</p>
              <p className='text-2xl font-bold dark:text-white'>{stats?.websiteBlocks || 0}</p>
            </div>
            <FaBan className='text-3xl text-purple-500' />
          </div>
        </div>

        <div className='bg-white dark:bg-gray-800 p-4 rounded-lg shadow'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-gray-500 dark:text-gray-400 text-sm'>Rate Limited</p>
              <p className='text-2xl font-bold dark:text-white'>{stats?.rateLimitedIPs || 0}</p>
            </div>
            <FaBan className='text-3xl text-yellow-500' />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow'>
        <div className='flex border-b dark:border-gray-700 overflow-x-auto'>
          <button
            onClick={() => setActiveTab('port-block')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'port-block'
                ? 'border-b-2 border-blue-500 text-blue-500'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            Port Block
          </button>
          <button
            onClick={() => setActiveTab('ip-block')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'ip-block'
                ? 'border-b-2 border-orange-500 text-orange-500'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            IP Block
          </button>
          <button
            onClick={() => setActiveTab('website-block')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'website-block'
                ? 'border-b-2 border-purple-500 text-purple-500'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            Website Block
          </button>
          <button
            onClick={() => setActiveTab('rate-limits')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'rate-limits'
                ? 'border-b-2 border-yellow-500 text-yellow-500'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            Rate Limits
          </button>
          <button
            onClick={() => setActiveTab('all-rules')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'all-rules'
                ? 'border-b-2 border-green-500 text-green-500'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            All Rules
          </button>
          <button
            onClick={() => setActiveTab('rate-limit-settings')}
            className={`px-6 py-3 font-medium ${
              activeTab === 'rate-limit-settings'
                ? 'border-b-2 border-indigo-500 text-indigo-500'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            <FaCog className='inline mr-2' />
            Rate Limit Settings
          </button>
        </div>

        {/* Filter Section */}
        {activeTab !== 'all-rules' && activeTab !== 'rate-limit-settings' && (
          <div className='p-4 border-b dark:border-gray-700'>
            <input
              type='text'
              placeholder='Filter by IP, port, domain, or description...'
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className='w-full px-4 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
            />
          </div>
        )}

        {/* Tab Content */}
        <div className='p-4'>
          {activeTab === 'rate-limits' ? (
            <RateLimitsTab
              rateLimits={getFilteredRules()}
              onDelete={handleDeleteRateLimit}
            />
          ) : activeTab === 'all-rules' ? (
            <AllRulesTab
              allRulesData={allRulesData}
              rules={rules}
              onEdit={openEditModal}
              onToggle={handleToggleRule}
              onDelete={handleDeleteRule}
              modsecRuleSets={modsecRuleSets}
              onModSecDownload={handleModSecDownload}
              onModSecDelete={handleModSecDelete}
              onModSecToggle={handleModSecToggle}
            />
          ) : activeTab === 'rate-limit-settings' ? (
            <RateLimitSettingsTab
              settings={rateLimitSettings}
              onUpdate={handleUpdateRateLimitSettings}
            />
          ) : (
            <RulesTable
              rules={getFilteredRules()}
              onToggle={handleToggleRule}
              onDelete={handleDeleteRule}
              onEdit={openEditModal}
            />
          )}
        </div>
      </div>

      {/* Block Website Modal */}
      {showBlockWebsiteModal && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md'>
            <h2 className='text-xl font-bold mb-4 dark:text-white'>Block Website</h2>
            <form onSubmit={handleBlockWebsite} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Domain Name</label>
                <input
                  type='text'
                  value={websiteForm.domain}
                  onChange={(e) => setWebsiteForm({ ...websiteForm, domain: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  placeholder='e.g., facebook.com'
                  required
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Action</label>
                <select
                  value={websiteForm.action}
                  onChange={(e) => setWebsiteForm({ ...websiteForm, action: e.target.value })}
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
                  value={websiteForm.description}
                  onChange={(e) => setWebsiteForm({ ...websiteForm, description: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  placeholder='e.g., Block social media'
                />
              </div>

              <div className='flex gap-2 justify-end'>
                <button
                  type='button'
                  onClick={() => setShowBlockWebsiteModal(false)}
                  className='px-4 py-2 border rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 dark:text-white'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600'
                >
                  Block Website
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Rule Modal */}
      {showEditModal && editingRule && (
        <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
          <div className='bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md'>
            <h2 className='text-xl font-bold mb-4 dark:text-white'>Edit Rule</h2>
            <form onSubmit={handleEditRule} className='space-y-4'>
              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Target</label>
                <input
                  type='text'
                  value={editingRule.target}
                  disabled
                  className='w-full px-3 py-2 border rounded bg-gray-100 dark:bg-gray-600 dark:border-gray-600 dark:text-white'
                />
              </div>

              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Action</label>
                <select
                  value={editForm.action}
                  onChange={(e) => setEditForm({ ...editForm, action: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                >
                  <option value='DROP'>DROP</option>
                  <option value='REJECT'>REJECT</option>
                  {editingRule.ruleType === 'IP_ALLOW' && <option value='ACCEPT'>ACCEPT</option>}
                </select>
              </div>

              <div>
                <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Description</label>
                <input
                  type='text'
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className='w-full px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  placeholder='Enter description'
                />
              </div>

              <div className='flex gap-2 justify-end'>
                <button
                  type='button'
                  onClick={() => setShowEditModal(false)}
                  className='px-4 py-2 border rounded hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700 dark:text-white'
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                >
                  Update Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
