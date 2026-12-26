import { createBrowserRouter } from 'react-router';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Report from './pages/Report';
import MapPage from './pages/MapPage';
import Dashboard from './pages/Dashboard';
import Community from './pages/Community';
import Leaderboard from './pages/Leaderboard';
import Feedback from './pages/Feedback';
import About from './pages/About';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

const PageError = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
    <p className="text-4xl">⚠️</p>
    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Something went wrong</h2>
    <p className="text-slate-500 text-sm">This page crashed. Try refreshing the browser.</p>
    <a
      href="/"
      className="mt-2 px-4 py-2 bg-cyan-600 text-white rounded-xl text-sm font-semibold hover:bg-cyan-700 transition-colors"
    >
      Go Home
    </a>
  </div>
);

export const router = createBrowserRouter([
  {
    path: '/auth',
    errorElement: <PageError />,
    children: [
      { path: 'login', Component: LoginPage },
      { path: 'register', Component: RegisterPage },
    ],
  },
  {
    path: '/',
    Component: Layout,
    errorElement: <PageError />,
    children: [
      { index: true, Component: Home, errorElement: <PageError /> },
      {
        path: 'report',
        Component: () => (
          <ProtectedRoute>
            <Report />
          </ProtectedRoute>
        ),
        errorElement: <PageError />,
      },
      { path: 'map', Component: MapPage, errorElement: <PageError /> },
      {
        path: 'dashboard',
        Component: () => (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
        errorElement: <PageError />,
      },
      { path: 'community', Component: Community, errorElement: <PageError /> },
      { path: 'leaderboard', Component: Leaderboard, errorElement: <PageError /> },
      {
        path: 'feedback',
        Component: () => (
          <ProtectedRoute>
            <Feedback />
          </ProtectedRoute>
        ),
        errorElement: <PageError />,
      },
      { path: 'about', Component: About, errorElement: <PageError /> },
    ],
  },
]);
