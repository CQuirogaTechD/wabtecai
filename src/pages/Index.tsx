import { Navigate } from 'react-router-dom';

/**
 * Index page redirects to the login page.
 * This ensures the root route always shows the login UI.
 */
const Index = () => {
  return <Navigate to="/" replace />;
};

export default Index;

