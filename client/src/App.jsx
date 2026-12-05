import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Pricing from './pages/Pricing';
import Checkout from './pages/Checkout';
import Tools from './pages/Tools';
import Profile from './pages/Profile';
import Team from './pages/Team';
import Contacts from './pages/Contacts';
import UnsubscribeList from './pages/UnsubscribeList';
import Templates from './pages/Templates';
import Payments from './pages/Payments';
import MessageReports from './pages/MessageReports';
import ContactDownloadReports from './pages/ContactDownloadReports';
import ContactVerifyReports from './pages/ContactVerifyReports';
import Settings from './pages/Settings';
import BulkUpload from './pages/BulkUpload';
import Support from './pages/Support';
import Guideline from './pages/Guideline';
import FeatureDetail from './pages/FeatureDetail';
import BulkSenderTool from './pages/BulkSenderTool';
import DirectMessageTool from './pages/DirectMessageTool';
import ContactSaverTool from './pages/ContactSaverTool';
import QuickReplyTool from './pages/QuickReplyTool';
import ToolDetail from './pages/ToolDetail';
import Partner from './pages/Partner';
import FAQs from './pages/FAQs';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import AdminPayments from './pages/admin/AdminPayments';
import AdminMessages from './pages/admin/AdminMessages';
import AdminAudit from './pages/admin/AdminAudit';
import ChatWidget from './components/ChatWidget';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/tools" element={<Tools />} />
          <Route
            path="/checkout"
            element={
              <PrivateRoute>
                <Checkout />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/team"
            element={
              <PrivateRoute>
                <Team />
              </PrivateRoute>
            }
          />
          <Route
            path="/contacts"
            element={
              <PrivateRoute>
                <Contacts />
              </PrivateRoute>
            }
          />
          <Route
            path="/unsubscribe"
            element={
              <PrivateRoute>
                <UnsubscribeList />
              </PrivateRoute>
            }
          />
          <Route
            path="/templates"
            element={
              <PrivateRoute>
                <Templates />
              </PrivateRoute>
            }
          />
          <Route
            path="/payments"
            element={
              <PrivateRoute>
                <Payments />
              </PrivateRoute>
            }
          />
          <Route
            path="/reports/message-delivery"
            element={
              <PrivateRoute>
                <MessageReports />
              </PrivateRoute>
            }
          />
          <Route
            path="/reports/contact-download"
            element={
              <PrivateRoute>
                <ContactDownloadReports />
              </PrivateRoute>
            }
          />
          <Route
            path="/reports/contact-verify"
            element={
              <PrivateRoute>
                <ContactVerifyReports />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            }
          />
          <Route
            path="/bulk-upload"
            element={
              <PrivateRoute>
                <BulkUpload />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route path="/features/:featureId" element={<FeatureDetail />} />
          <Route path="/tools/bulk-sender" element={<BulkSenderTool />} />
          <Route path="/tools/direct-message" element={<DirectMessageTool />} />
          <Route path="/tools/contact-saver" element={<ContactSaverTool />} />
          <Route path="/tools/quick-reply" element={<QuickReplyTool />} />
          <Route path="/tools/:toolId" element={<ToolDetail />} />
          <Route path="/partner" element={<Partner />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route
            path="/support"
            element={
              <PrivateRoute>
                <Support />
              </PrivateRoute>
            }
          />
          <Route
            path="/guidelines"
            element={
              <PrivateRoute>
                <Guideline />
              </PrivateRoute>
            }
          />

          {/* Admin Routes */}
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="audit" element={<AdminAudit />} />
          </Route>
        </Routes>
        <ChatWidget />
      </Router>
    </AuthProvider>
  );
}

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return (user && user.role === 'admin') ? children : <Navigate to="/admin-login" />;
};

export default App;
