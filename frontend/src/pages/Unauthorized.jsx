import { Link } from 'react-router-dom';

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50">
      <h1 className="text-2xl font-semibold text-red-600">403 — Not authorized</h1>
      <p className="text-gray-600">Your role cannot access this page.</p>
      <Link to="/" className="text-brand-700 hover:underline">Go home</Link>
    </div>
  );
}
