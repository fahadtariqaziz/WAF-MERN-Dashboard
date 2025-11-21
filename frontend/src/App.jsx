import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import UsersPage from './components/UsersPage';
import AttacksPage from './components/AttacksPage';
import FirewallPage from './components/FirewallPage';
import LogsPage from './components/LogsPage';
import UserDashboard from './components/UserDashboard';
import Sidenav from './components/Sidenav';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const MainApp = () => {
  const { user } = useAuth();

  // Regular users get a different dashboard
  if (user && user.role === 'user') {
    return <UserDashboard />;
  }

  // Admins and Moderators get full dashboard
  return (
    <main className='w-full min-h-screen flex bg-gray-50 dark:bg-gray-900'>
      <Sidenav />
      <div className='flex-1 py-5'>
        <Routes>
          <Route path='/' element={<Dashboard />} />
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/users' element={<UsersPage />} />
          <Route path='/attacks' element={<AttacksPage />} />
          <Route path='/firewall' element={<FirewallPage />} />
          <Route path='/logs' element={<LogsPage />} />
        </Routes>
      </div>
      <footer className='fixed bottom-0 left-1 text-emerald-950 dark:text-emerald-200 text-sm p-2'>
        <p>made by Hempushp Chauhan</p>
      </footer>
    </main>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastContainer
          position='top-right'
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme='colored'
        />
        <Routes>
          {/* Public Routes */}
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />

          {/* Protected Routes - Any authenticated user */}
          <Route
            path='/*'
            element={
              <ProtectedRoute>
                <MainApp />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
