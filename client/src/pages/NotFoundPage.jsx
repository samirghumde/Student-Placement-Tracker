import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white">
      <Compass className="h-6 w-6" />
    </div>
    <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
      Page not found
    </h1>
    <p className="mt-2 max-w-sm text-sm text-slate-500">
      The page you are looking for doesn&apos;t exist or has been moved.
    </p>
    <Link
      to="/dashboard"
      className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
    >
      <ArrowLeft className="h-4 w-4" />
      Back to Dashboard
    </Link>
  </div>
);

export default NotFoundPage;
