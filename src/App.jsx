import { useEffect } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
// import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, useNavigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import { Toaster } from "@/components/ui/sonner"

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
    <Layout currentPageName={currentPageName}>{children}</Layout>
    : <>{children}</>;

const AuthenticatedApp = () => {
    const { isAuthenticated, isLoadingAuth } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (!isLoadingAuth && !isAuthenticated && !['/login', '/register'].includes(location.pathname)) {
            navigate('/login');
        } else if (!isLoadingAuth && isAuthenticated && ['/login', '/register'].includes(location.pathname)) {
            navigate('/');
        }
    }, [isAuthenticated, isLoadingAuth, location.pathname, navigate]);

    // Show loading spinner while checking auth
    if (isLoadingAuth) {
        return (
            <div className="fixed inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
            </div>
        );
    }

    // Render the main app
    return (
        <Routes>
            {/* Authentication routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Main app routes */}
            <Route path="/" element={
                <LayoutWrapper currentPageName={mainPageKey}>
                    <MainPage />
                </LayoutWrapper>
            } />
            {Object.entries(Pages).map(([path, Page]) => (
                <Route
                    key={path}
                    path={`/${path}`}
                    element={
                        <LayoutWrapper currentPageName={path}>
                            <Page />
                        </LayoutWrapper>
                    }
                />
            ))}
            <Route path="*" element={<PageNotFound />} />
        </Routes>
    );
};


function App() {

    return (
        <AuthProvider>
            <QueryClientProvider client={queryClientInstance}>
                <Router>
                    {/* <NavigationTracker /> */}
                    <AuthenticatedApp />
                </Router>
                <Toaster />
            </QueryClientProvider>
        </AuthProvider>
    )
}

export default App
