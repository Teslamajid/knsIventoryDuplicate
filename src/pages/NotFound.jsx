import { Link } from 'react-router-dom';
import '../styles/Auth.css';

export default function NotFound() {
  return (
    <div className="auth-body">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '4rem', marginBottom: 0, color: '#ea4335' }}>404</h1>
        <h2 style={{ marginBottom: 12, color: '#333' }}>Page Not Found</h2>
        <p className="subtitle">The page you are looking for does not exist or has been moved.</p>
        <Link to="/" className="auth-btn" style={{ display: 'inline-block', textDecoration: 'none', maxWidth: 200, margin: '0 auto' }}>
          Go Home
        </Link>
      </div>
    </div>
  );
}
