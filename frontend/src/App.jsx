import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import { LoadingPage } from './components/common/UI.jsx';

const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'));
const ExploreGigsPage = lazy(() => import('./pages/ExploreGigsPage.jsx'));
const GigDetailPage = lazy(() => import('./pages/GigDetailPage.jsx'));
const ManageGigPage = lazy(() => import('./pages/ManageGigPage.jsx'));
const ExploreJobsPage = lazy(() => import('./pages/ExploreJobsPage.jsx'));
const JobDetailPage = lazy(() => import('./pages/JobDetailPage.jsx'));
const PostJobPage = lazy(() => import('./pages/PostJobPage.jsx'));
const OrdersDashboardPage = lazy(() => import('./pages/OrdersDashboardPage.jsx'));
const OrderWorkspacePage = lazy(() => import('./pages/OrderWorkspacePage.jsx'));
const FreelancerProfilePage = lazy(() => import('./pages/FreelancerProfilePage.jsx'));
const ProfileSettingsPage = lazy(() => import('./pages/ProfileSettingsPage.jsx'));

function NotFound() {
  return <main className="page-shell py-28 text-center"><p className="eyebrow">404 · page not found</p><h1 className="display-font mt-3 text-4xl font-extrabold">This page took a different path.</h1><p className="mt-3 text-muted">Let’s get you back to something good.</p><Link className="btn btn-primary mt-6" to="/">Back home</Link></main>;
}

function App() {
  return <>
    <Navbar />
    <Suspense fallback={<LoadingPage />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/gigs" element={<ExploreGigsPage />} />
        <Route path="/gigs/:id" element={<GigDetailPage />} />
        <Route path="/gigs/new" element={<ProtectedRoute role="FREELANCER"><ManageGigPage /></ProtectedRoute>} />
        <Route path="/gigs/:id/edit" element={<ProtectedRoute role="FREELANCER"><ManageGigPage /></ProtectedRoute>} />
        <Route path="/jobs" element={<ExploreJobsPage />} />
        <Route path="/jobs/:id" element={<JobDetailPage />} />
        <Route path="/jobs/new" element={<ProtectedRoute role="CLIENT"><PostJobPage /></ProtectedRoute>} />
        <Route path="/jobs/:id/edit" element={<ProtectedRoute role="CLIENT"><PostJobPage /></ProtectedRoute>} />
        <Route path="/my-jobs" element={<ProtectedRoute role="CLIENT"><ExploreJobsPage mine /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrdersDashboardPage /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute><OrderWorkspacePage /></ProtectedRoute>} />
        <Route path="/freelancers/:id" element={<FreelancerProfilePage />} />
        <Route path="/profile" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
    <Footer />
  </>;
}

export default App;
