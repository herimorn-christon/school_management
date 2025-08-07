import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Provider } from 'react-redux';
import { store } from './store';
import { RootState } from './store';
import { getCurrentUser } from './store/slices/authSlice';

// Components
import Layout from './components/layout/Layout';
import LoginForm from './components/auth/LoginForm';

// Pages
import Dashboard from './pages/Dashboard';
import AIAssistant from './pages/AIAssistant';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Courses from './pages/Courses';
import Attendance from './pages/Attendance';
import Grades from './pages/Grades';
import Fees from './pages/Fees';
import Library from './pages/Library';
import Transport from './pages/Transport';
import Communications from './pages/Communications';

// Main App Component
const AppContent: React.FC = () => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, token, user]);

  if (!token) {
    return <LoginForm />;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/students" element={<Students />} />
          <Route path="/teachers" element={<Teachers />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/grades" element={<Grades />} />
          <Route path="/fees" element={<Fees />} />
          <Route path="/library" element={<Library />} />
          <Route path="/transport" element={<Transport />} />
          <Route path="/communications" element={<Communications />} />
          
          {/* Placeholder routes for other modules */}
          <Route path="/users" element={<div className="p-6"><h1 className="text-2xl font-bold">User Management</h1><p>Coming soon...</p></div>} />
          <Route path="/timetable" element={<div className="p-6"><h1 className="text-2xl font-bold">Timetable Management</h1><p>Coming soon...</p></div>} />
          <Route path="/hostel" element={<div className="p-6"><h1 className="text-2xl font-bold">Hostel Management</h1><p>Coming soon...</p></div>} />
          <Route path="/health" element={<div className="p-6"><h1 className="text-2xl font-bold">Health & Wellness</h1><p>Coming soon...</p></div>} />
          <Route path="/events" element={<div className="p-6"><h1 className="text-2xl font-bold">Events & Activities</h1><p>Coming soon...</p></div>} />
          <Route path="/documents" element={<div className="p-6"><h1 className="text-2xl font-bold">Document Management</h1><p>Coming soon...</p></div>} />
          <Route path="/accounting" element={<div className="p-6"><h1 className="text-2xl font-bold">Accounting</h1><p>Coming soon...</p></div>} />
          <Route path="/lms" element={<div className="p-6"><h1 className="text-2xl font-bold">Learning Management System</h1><p>Coming soon...</p></div>} />
          <Route path="/security" element={<div className="p-6"><h1 className="text-2xl font-bold">Security & Settings</h1><p>Coming soon...</p></div>} />
          <Route path="/reports" element={<div className="p-6"><h1 className="text-2xl font-bold">Reports & Analytics</h1><p>Coming soon...</p></div>} />
          <Route path="/multi-school" element={<div className="p-6"><h1 className="text-2xl font-bold">Multi-School Management</h1><p>Coming soon...</p></div>} />
          <Route path="/settings" element={<div className="p-6"><h1 className="text-2xl font-bold">System Settings</h1><p>Coming soon...</p></div>} />
        </Route>
      </Routes>
    </Router>
  );
};

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;