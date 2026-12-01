import './App.css'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import AdminDashboard from '@/pages/AdminDashboard';
import Login from '@/pages/Login';
import MaintenancePage from '@/pages/MaintenancePage';
import { base44 } from '@/api/base44Client';
import { parseMaintenanceConfig } from '@/lib/maintenance';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const MAINTENANCE_BYPASS_PATHS = new Set([
  'login',
  'dashboard',
  'admin',
  'admindashboard',
  'checkin',
  'qrscanner',
  'usermanagement',
  'orderlist',
  'maintenance-preview',
]);

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AuthenticatedApp = () => {
  const { isLoadingAuth } = useAuth();
  const location = useLocation();

  const { data: settings = [] } = useQuery({
    queryKey: ['settings'],
    queryFn: () => base44.entities.Settings.list(),
    staleTime: 30 * 1000,
  });

  const maintenanceConfig = parseMaintenanceConfig(settings);
  const firstSegment = (location.pathname.split('/').filter(Boolean)[0] || '').toLowerCase();
  const isBypassRoute = MAINTENANCE_BYPASS_PATHS.has(firstSegment);

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (firstSegment === 'maintenance-preview') {
    return <MaintenancePage config={maintenanceConfig} />;
  }

  if (maintenanceConfig.enabled && !isBypassRoute) {
    return <MaintenancePage config={maintenanceConfig} />;
  }

  return (
    <LayoutWrapper currentPageName={mainPageKey}>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/maintenance-preview" element={<MaintenancePage config={maintenanceConfig} />} />
        {Object.entries(Pages).map(([path, Page]) => (
          <Route key={path} path={`/${path}`} element={<Page />} />
        ))}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </LayoutWrapper>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
