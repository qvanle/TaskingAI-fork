import { useEffect,ReactNode } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { findRouteByPath } from '../utils/index';
import { router_item } from '../router';
interface AuthRouterProps {
  children: ReactNode;
}
function AuthRouter({ children }: AuthRouterProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    localStorage.setItem('token', 'auth-disabled');
    if (pathname === '/' || pathname === '/auth') {
      navigate('/project');
    }
  }, [pathname, navigate]);
  const router = findRouteByPath(pathname, router_item);
  if (!router) {
    return <Navigate to="/404" />;
  }

  if (router.meta?.unwantedAuth) {
    return children;
  }
  return <>{children}</>;
}

export default AuthRouter;
