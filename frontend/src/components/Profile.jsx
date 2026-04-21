import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((item) => item[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <p className="eyebrow">Profile</p>
          <h1>{user.name}</h1>
          <p>Manage your account and logout securely.</p>
        </div>
        <div className="profile-avatar-large">{initials}</div>
        <div className="profile-details">
          <div>
            <strong>Email</strong>
            <p>{user.email}</p>
          </div>
          <div>
            <strong>User ID</strong>
            <p>{user.id}</p>
          </div>
        </div>
        <div className="auth-actions">
          <button className="secondary-button" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
          <button className="logout-button" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
