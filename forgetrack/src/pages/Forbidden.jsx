import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

export default function Forbidden() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-full bg-danger-bg flex items-center justify-center text-danger-fg mb-6">
        <AlertTriangle size={32} />
      </div>
      <h1 className="text-display-md mb-4">Access Denied</h1>
      <p className="text-body-lg text-secondary max-w-md mx-auto mb-8">
        You don't have permission to access this page. If you believe this is a mistake, contact your administrator.
      </p>
      <Link to="/" className="btn-primary">
        Return to Home
      </Link>
    </div>
  );
}
