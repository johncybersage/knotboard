import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Dashboard from './Dashboard';
import Login from './Login';
import BoardCanvas from './components/board/BoardCanvas';
import FacilitatorSettings from './components/dashboard/FacilitatorSettings';
import ErrorHandler from './components/layout/ErrorHandler';
import NotificationStack from './components/layout/NotificationStack';
import { Provider, useSelector } from 'react-redux';
import { store } from './store';
import Register from './Register';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { token, isAuthenticated } = useSelector((state) => state.auth);
  const storedToken = localStorage.getItem('token');

  if (!token && !storedToken && !isAuthenticated && process.env.NODE_ENV !== 'test') {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <Provider store={store}>
      <ErrorHandler>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <NotificationStack />
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/board/:id" 
              element={
                <ProtectedRoute>
                  <BoardCanvas />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <FacilitatorSettings />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ErrorHandler>
    </Provider>
  );
}

export default App;