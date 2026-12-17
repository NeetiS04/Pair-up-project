import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="container page-wrapper">
      <div className="card" style={{ textAlign: 'center', padding: 56, maxWidth: 520, margin: '0 auto' }}>
        <span className="badge badge-purple" style={{ marginBottom: 14 }}>
          404 Error
        </span>
        <h1 style={{ fontSize: '2rem', marginBottom: 10 }}>Page Not Found</h1>
        <p style={{ color: 'var(--grey-600)', marginBottom: 24 }}>
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
