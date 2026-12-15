import {
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Activity,
  ArrowUpRight,
  Bell,
  Boxes,
  BriefcaseBusiness,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

const API = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const ENTITY_CONFIG = {
  employees: {
    label: 'Employees',
    singular: 'Employee',
    icon: Users,
    fields: [
      { name: 'employee_code', label: 'Employee ID', type: 'text' },
      { name: 'full_name', label: 'Full name', type: 'text' },
      { name: 'email', label: 'Work email', type: 'email' },
      { name: 'department', label: 'Department', type: 'text' },
      { name: 'designation', label: 'Designation', type: 'text' },
      { name: 'monthly_salary', label: 'Monthly salary', type: 'number' },
    ],
    columns: [
      'employee_code',
      'full_name',
      'email',
      'department',
      'designation',
      'monthly_salary',
      'status',
    ],
  },

  payroll_runs: {
    label: 'Payroll Runs',
    singular: 'Payroll Run',
    icon: Boxes,
    fields: [
      { name: 'run_code', label: 'Run Code', type: 'text' },
      { name: 'period_start', label: 'Period Start', type: 'date' },
      { name: 'period_end', label: 'Period End', type: 'date' },
      { name: 'status', label: 'Status', type: 'text' },
    ],
    columns: [
      'run_code',
      'period_start',
      'period_end',
      'total_amount',
      'status',
    ],
  },

  payroll_items: {
    label: 'Payroll Items',
    singular: 'Payroll Item',
    icon: Activity,
    fields: [
      { name: 'employee_id', label: 'Employee ID', type: 'text' },
      { name: 'payroll_run_id', label: 'Payroll Run ID', type: 'text' },
      { name: 'net_pay', label: 'Net Pay', type: 'number' },
      { name: 'status', label: 'Status', type: 'text' },
    ],
    columns: [
      'employee_id',
      'payroll_run_id',
      'net_pay',
      'status',
    ],
  },
};

const ENTITIES = Object.keys(ENTITY_CONFIG);

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

function formatValue(column, value) {
  if (value === null || value === undefined) {
    return '—';
  }

  if (
    ['monthly_salary', 'total_amount', 'net_pay']
      .includes(column)
  ) {
    const amount = Number(value);

    return Number.isFinite(amount)
      ? currency.format(amount)
      : String(value);
  }

  if (['period_start', 'period_end'].includes(column)) {
    return String(value).slice(0, 10);
  }

  return String(value);
}

export default function App() {

  // ==============================
  // STATE MANAGEMENT
  // ==============================

  
  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem('paydesk_session');

      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [rows, setRows] = useState([]);
  const [counts, setCounts] = useState({});
  const [tab, setTab] = useState('employees');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);

  const token = session?.token;

  const activeConfig =
    ENTITY_CONFIG[tab] || ENTITY_CONFIG.employees;

  // ==============================
  // LOGOUT
  // ==============================

  const handleLogout = useCallback(() => {
    localStorage.removeItem('paydesk_session');

    setSession(null);
    setRows([]);
    setCounts({});
    setNotice('');
    setModal(false);
    setForm({});
    setQuery('');
    setPassword('');
    setShowPassword(false);
    setConfirmPassword('');
    setShowConfirmPassword(false);
    setIsSignup(false);
    setAuthSuccess(false);
  }, []);

  // ==============================
  // CENTRALIZED API HANDLER
  // ==============================

  const api = useCallback(async (path, opts = {}) => {

    const response = await fetch(`${API}${path}`, {
      ...opts,

      headers: {
        'Content-Type': 'application/json',

        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),

        ...(opts.headers || {}),
      },
    });

    const text = await response.text();

    let data = {};

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        if (response.ok) {
          throw new Error('Invalid server response');
        }
      }
    }

    if (response.status === 401 && token) {
      handleLogout();

      throw new Error(
        'Your session has expired. Please sign in again.'
      );
    }

    if (!response.ok) {
      throw new Error(
        data?.error ||
        data?.message ||
        `Request failed (${response.status})`
      );
    }

    return data;

  }, [token, handleLogout]);

  // ==============================
  // LOGIN USER
  // ==============================

  async function handleLogin(e) {
    e.preventDefault();
    setAuthSuccess(false);

    setBusy(true);
    setNotice('');

    try {

      const data = await api('/api/auth/user/login', {
        method: 'POST',

        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      if (!data.token) {
        throw new Error(
          'Authentication token was not received'
        );
      }

      localStorage.setItem(
        'paydesk_session',
        JSON.stringify(data)
      );

      setSession(data);
      setPassword('');
      setShowPassword(false);

    } catch (error) {
      setNotice(error.message);

    } finally {
      setBusy(false);
    }
  }

  async function handleSignup(e) {
    e.preventDefault();
    setNotice('');
    setAuthSuccess(false);
    if (password.length < 8) {
      setNotice('Password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setNotice('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await api('/api/auth/user/register', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      setIsSignup(false);
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setShowConfirmPassword(false);
      setAuthSuccess(true);
      setNotice('Account created successfully. Please sign in.');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  function switchAuthMode() {
    setIsSignup((previous) => !previous);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setAuthSuccess(false);
    setNotice('');
  }

  // ==============================
  // FETCH RECORDS
  // ==============================

  const fetchRecords = useCallback(async (signal) => {

    if (!token) return;

    setLoading(true);

    try {

      const result = await api(`/api/auth/${tab}`, {
        signal,
      });

      if (signal?.aborted) return;

      const records = Array.isArray(result.data)
        ? result.data
        : [];

      setRows(records);

      setCounts((previous) => ({
        ...previous,
        [tab]: records.length,
      }));

    } catch (error) {

      if (error.name !== 'AbortError' && !signal?.aborted) {
        setNotice(error.message);
      }

    } finally {

      if (!signal?.aborted) {
        setLoading(false);
      }
    }

  }, [api, tab, token]);

  // ==============================
  // FETCH DASHBOARD COUNTS
  // ==============================

  const fetchCounts = useCallback(async (signal) => {

    if (!token) return;

    const results = await Promise.allSettled(
      ENTITIES.map(async (entity) => {

        const result = await api(`/api/auth/${entity}`, {
          signal,
        });

        return [
          entity,
          Array.isArray(result.data)
            ? result.data.length
            : 0,
        ];
      })
    );

    if (signal?.aborted) return;

    const updatedCounts = {};

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        const [entity, count] = result.value;

        updatedCounts[entity] = count;
      }
    });

    setCounts((previous) => ({
      ...previous,
      ...updatedCounts,
    }));

  }, [api, token]);

  // ==============================
  // REACT EFFECTS
  // ==============================

  useEffect(() => {

    if (!token) return;

    const controller = new AbortController();

    fetchRecords(controller.signal);

    return () => controller.abort();

  }, [token, fetchRecords]);

  useEffect(() => {

    if (!token) return;

    const controller = new AbortController();

    fetchCounts(controller.signal);

    return () => controller.abort();

  }, [token, fetchCounts]);

  useEffect(() => {

    if (!notice) return;

    const timeout = setTimeout(() => {
      setNotice('');
    }, 5000);

    return () => clearTimeout(timeout);

  }, [notice]);

  // ==============================
  // NAVIGATION
  // ==============================

  function changeTab(entity) {

    if (entity === tab) return;

    setTab(entity);
    setQuery('');
    setRows([]);
    setForm({});
    setNotice('');
    setModal(false);
  }

  // ==============================
  // SEARCH AND FILTERING
  // ==============================

  const filteredRows = useMemo(() => {

    const search = query.trim().toLowerCase();

    if (!search) return rows;

    return rows.filter((row) =>
      activeConfig.columns.some((column) =>
        String(row[column] ?? '')
          .toLowerCase()
          .includes(search)
      )
    );

  }, [rows, query, activeConfig]);

  // ==============================
  // OPEN CREATE MODAL
  // ==============================

  function openModal() {
    setForm({});
    setNotice('');
    setModal(true);
  }

  // ==============================
  // CREATE RECORD
  // ==============================

  async function createRecord(e) {
    e.preventDefault();

    setBusy(true);
    setNotice('');

    try {

      const payload = {};

      activeConfig.fields.forEach((field) => {

        const value = form[field.name];

        payload[field.name] =
          field.type === 'number'
            ? Number(value)
            : value;
      });

      await api(`/api/auth/${tab}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setModal(false);
      setForm({});

      await fetchRecords();
      await fetchCounts();

      setNotice(
        `${activeConfig.singular} created successfully`
      );

    } catch (error) {
      setNotice(error.message);

    } finally {
      setBusy(false);
    }
  }

  // ==============================
  // DELETE RECORD
  // ==============================

  async function deleteRecord(id) {

    if (!id) {
      setNotice('Record ID is missing');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to delete this record?'
    );

    if (!confirmed) return;

    setBusy(true);

    try {

      await api(
        `/api/auth/${tab}/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
        }
      );

      await fetchRecords();
      await fetchCounts();

      setNotice('Record deleted successfully');

    } catch (error) {
      setNotice(error.message);

    } finally {
      setBusy(false);
    }
  }

  // ==============================
  // REFRESH DASHBOARD
  // ==============================

  async function refreshDashboard() {

    await Promise.all([
      fetchRecords(),
      fetchCounts(),
    ]);
  }

  // ==============================
  // LOGIN & SIGNUP PAGE
  // ==============================

  if (!token) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <div className="brand-mark"><BriefcaseBusiness size={22} /></div>
          <p className="eyebrow">PAYROLL MANAGEMENT PLATFORM</p>
          <h1>{isSignup ? 'Join ' : 'Welcome to '}<span>PayDesk.</span></h1>
          <p className="muted">
            {isSignup ? 'Create an account to get started.' : 'Sign in to manage your payroll workspace.'}
          </p>
          <form className="login-form" onSubmit={isSignup ? handleSignup : handleLogin}>
            <label htmlFor="auth-email">
              Email address
              <input id="auth-email" type="email" value={email} placeholder="Enter your email"
                autoComplete="email" onChange={(e) => setEmail(e.target.value)} disabled={busy} required />
            </label>
            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>
              <div className="password-wrapper">
                <input id="auth-password" type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password" value={password}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  minLength={isSignup ? 8 : undefined} disabled={busy}
                  onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" className="password-toggle"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            {isSignup && (
              <div className="auth-field">
                <label htmlFor="auth-confirm">Confirm password</label>
                <div className="password-wrapper">
                  <input id="auth-confirm" type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm your password" value={confirmPassword}
                    autoComplete="new-password" minLength={8} disabled={busy}
                    onChange={(e) => setConfirmPassword(e.target.value)} required />
                  <button type="button" className="password-toggle"
                    onClick={() => setShowConfirmPassword((previous) => !previous)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}>
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                <small className="password-hint">Password must contain at least 8 characters.</small>
                {confirmPassword && (
                  <small className={password === confirmPassword ? 'auth-success' : 'notice'}>
                    {password === confirmPassword ? 'Passwords match.' : 'Passwords do not match.'}
                  </small>
                )}
              </div>
            )}
            {notice && <p className={authSuccess ? 'auth-success' : 'notice'} role="status">{notice}</p>}
            <button className="primary wide" type="submit" disabled={busy}>
              {busy ? (isSignup ? 'Creating account...' : 'Signing in...') : (isSignup ? 'Create account' : 'Sign in')}
              <ArrowUpRight size={16} />
            </button>
          </form>
          <div className="auth-switch">
            <span>{isSignup ? 'Already have an account?' : "Don't have an account?"}</span>
            <button type="button" className="auth-link" onClick={switchAuthMode} disabled={busy}>
              {isSignup ? 'Sign in' : 'Create account'}
            </button>
          </div>
          <p className="hint">PayDesk — Employee Payroll Management System</p>
        </div>
      </div>
    );
  }

  // ==============================
  // DASHBOARD STATISTICS
  // ==============================

  const statistics = [
    {
      label: 'Employees',
      value: counts.employees ?? '—',
      icon: Users,
      description: 'Employee records retrieved',
    },
    {
      label: 'Payroll Runs',
      value: counts.payroll_runs ?? '—',
      icon: Boxes,
      description: 'Payroll runs retrieved',
    },
    {
      label: 'Payroll Items',
      value: counts.payroll_items ?? '—',
      icon: Activity,
      description: 'Payroll items retrieved',
    },
    {
      label: 'Workspace',
      value: 'Active',
      icon: Sparkles,
      description: 'Authenticated session',
    },
  ];

  // ==============================
  // MAIN DASHBOARD
  // ==============================

  return (

    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-mark">
            <BriefcaseBusiness size={20} />
          </div>

          <div>
            <b>PayDesk</b>
            <small>PAYROLL WORKSPACE</small>
          </div>

        </div>

        <div className="workspace-label">
          WORKSPACE
        </div>

        <button
          className="nav active"
          onClick={() => changeTab('employees')}
          disabled={busy}
        >
          <LayoutDashboard size={17} />
          Dashboard
        </button>

        <div className="workspace-label spaced">
          MANAGEMENT
        </div>

        {ENTITIES.map((entity) => {

          const config = ENTITY_CONFIG[entity];
          const Icon = config.icon;

          return (

            <button
              key={entity}
              className={`nav ${
                tab === entity ? 'selected' : ''
              }`}
              onClick={() => changeTab(entity)}
              disabled={busy}
            >

              <Icon size={17} />

              {config.label}

            </button>
          );
        })}

        <div className="sidebar-bottom">

          <button
            className="nav"
            onClick={handleLogout}
            disabled={busy}
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main">

        {/* TOPBAR */}

        <header className="topbar">

          <div className="crumb">
            Workspace / <b>{activeConfig.label}</b>
          </div>

          <div className="top-actions">

            <span className="live">
              <i />
              Session active
            </span>

            <Bell size={17} aria-label="Notifications" />

            <div className="avatar">
              {session?.user?.email
                ?.charAt(0)
                .toUpperCase() || 'U'}
            </div>

            <button
              className="icon-btn"
              onClick={handleLogout}
              disabled={busy}
              title="Logout"
              aria-label="Logout"
            >
              <LogOut size={15} />
            </button>

          </div>

        </header>

        <div className="content">

          {/* HERO SECTION */}

          <section className="hero">

            <div>

              <p className="eyebrow">
                PAYROLL OPERATIONS
              </p>

              <h1>
                Manage <span>{activeConfig.label}</span>
              </h1>

              <p className="muted">
                Manage employee records and payroll
                operations from one workspace.
              </p>

            </div>

            <div className="hero-actions">

              <button
                className="secondary"
                onClick={refreshDashboard}
                disabled={loading || busy}
              >
                <RefreshCw size={14} />

                {loading ? 'Refreshing...' : 'Refresh'}
              </button>

              <button
                className="primary"
                onClick={openModal}
                disabled={busy || loading}
              >
                <Plus size={16} />

                Add {activeConfig.singular}
              </button>

            </div>

          </section>

          {/* STATISTICS */}

          <section className="stat-grid">

            {statistics.map((stat) => {

              const Icon = stat.icon;

              return (

                <div
                  className="stat-card"
                  key={stat.label}
                >

                  <div className="stat-top">

                    {stat.label}

                    <Icon
                      size={17}
                      className="stat-icon"
                    />

                  </div>

                  <strong>{stat.value}</strong>

                  <small>{stat.description}</small>

                </div>
              );
            })}

          </section>

          {/* DATA TABLE */}

          <section className="panel">

            <div className="panel-head">

              <div>

                <h2>{activeConfig.label}</h2>

                <p className="muted">
                  View and manage your records
                </p>

              </div>

              <div className="table-tools">

                <div className="search">

                  <Search size={15} />

                  <input
                    type="search"
                    placeholder="Search records..."
                    value={query}
                    aria-label="Search records"
                    onChange={(e) =>
                      setQuery(e.target.value)
                    }
                  />

                </div>

                <button
                  className="secondary small"
                  onClick={refreshDashboard}
                  disabled={loading || busy}
                  aria-label="Refresh records"
                >
                  <RefreshCw size={14} />
                </button>

              </div>

            </div>

            <div className="table-scroll">

              <table>

                <thead>

                  <tr>

                    {activeConfig.columns.map((column) => (

                      <th key={column}>
                        {column.replace(/_/g, ' ')}
                      </th>

                    ))}

                    <th>Actions</th>

                  </tr>

                </thead>

                <tbody>

                  {loading ? (

                    <tr>
                      <td
                        className="empty"
                        colSpan={
                          activeConfig.columns.length + 1
                        }
                      >
                        Loading records...
                      </td>
                    </tr>

                  ) : filteredRows.length === 0 ? (

                    <tr>
                      <td
                        className="empty"
                        colSpan={
                          activeConfig.columns.length + 1
                        }
                      >
                        No records found.
                      </td>
                    </tr>

                  ) : (

                    filteredRows.map((row, index) => (

                      <tr key={row.id ?? index}>

                        {activeConfig.columns.map((column) => (

                          <td key={column}>
                            {formatValue(column, row[column])}
                          </td>

                        ))}

                        <td>

                          <button
                            className="delete-btn"
                            disabled={busy || !row.id}
                            onClick={() =>
                              deleteRecord(row.id)
                            }
                          >
                            Delete
                          </button>

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

            <div className="panel-foot">

              <span>
                Showing {filteredRows.length} of{' '}
                {rows.length} retrieved records
              </span>

              <span>
                <CheckCircle2 size={13} />
                {loading ? 'Loading' : 'Ready'}
              </span>

            </div>

          </section>

          <footer>

            <span>
              © {new Date().getFullYear()} PayDesk
            </span>

            <span>
              Employee Payroll Management System
            </span>

          </footer>

        </div>

      </main>

      {/* CREATE RECORD MODAL */}

      {modal && (

        <div
          className="modal-backdrop"
          onClick={() => !busy && setModal(false)}
        >

          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-modal-title"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-head">

              <h2 id="record-modal-title">
                Add {activeConfig.singular}
              </h2>

              <button
                className="icon-btn"
                onClick={() => setModal(false)}
                disabled={busy}
                aria-label="Close dialog"
              >
                <X size={17} />
              </button>

            </div>

            <form
              className="record-form"
              onSubmit={createRecord}
            >

              {activeConfig.fields.map((field) => (

                <label key={field.name}>

                  {field.label}

                  <input
                    type={field.type}
                    name={field.name}
                    value={form[field.name] ?? ''}
                    placeholder={
                      `Enter ${field.label.toLowerCase()}`
                    }
                    min={
                      field.type === 'number'
                        ? 0
                        : undefined
                    }
                    step={
                      field.type === 'number'
                        ? '0.01'
                        : undefined
                    }
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        [field.name]: e.target.value,
                      }))
                    }
                    required
                  />

                </label>

              ))}

              <div className="modal-actions">

                <button
                  className="secondary"
                  type="button"
                  disabled={busy}
                  onClick={() => setModal(false)}
                >
                  Cancel
                </button>

                <button
                  className="primary"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? 'Saving...' : 'Save Record'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* NOTIFICATION */}

      {notice && (

        <div className="toast" role="status">
          {notice}
        </div>

      )}

    </div>

  );
}
