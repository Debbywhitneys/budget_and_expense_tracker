import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../app/hooks';

interface Props {
  children: React.ReactElement;
}

export default function ProtectedRoute({ children }: Props) {
  const auth = useAppSelector((s) => s.auth);
  const isAuthenticated = !!auth.accessToken;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
