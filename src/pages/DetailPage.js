import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';

const DetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserData();
  }, [id]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [userData, userPosts] = await Promise.all([
        apiService.getUserById(id),
        apiService.getUserPosts(id)
      ]);
      
      setUser(userData);
      setPosts(userPosts);
    } catch (err) {
      setError('Failed to fetch user data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToMain = () => {
    navigate('/');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>;
  }

  if (error || !user) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: 'red', marginBottom: '20px' }}>
          {error || 'User not found'}
        </div>
        <button
          onClick={handleBackToMain}
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none',
            borderRadius: '4px'
          }}
        >
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ 
        backgroundColor: '#333', 
        color: 'white', 
        padding: '15px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2>User Details - {user.name}</h2>
        <button 
          onClick={handleLogout}
          style={{ 
            padding: '8px 16px', 
            backgroundColor: '#dc3545', 
            color: 'white', 
            border: 'none',
            borderRadius: '4px'
          }}
        >
          Logout
        </button>
      </div>

      <div style={{ padding: '20px' }}>
        <button
          onClick={handleBackToMain}
          style={{ 
            marginBottom: '20px',
            padding: '10px 20px', 
            backgroundColor: '#6c757d', 
            color: 'white', 
            border: 'none',
            borderRadius: '4px'
          }}
        >
          ← Back to Users
        </button>

        <div style={{ 
          border: '1px solid #ddd', 
          borderRadius: '8px', 
          padding: '20px',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '100px',
                height: '100px',
                backgroundColor: '#007bff',
                color: 'white',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '36px',
                margin: '0 auto 15px auto'
              }}>
                {user.name.charAt(0)}
              </div>
              <h1 style={{ margin: '0 0 10px 0' }}>{user.name}</h1>
              <span style={{ 
                padding: '5px 10px', 
                backgroundColor: '#007bff', 
                color: 'white',
                borderRadius: '20px',
                fontSize: '14px'
              }}>
                ID: {user.id}
              </span>
            </div>

            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <p><strong>Email:</strong> {user.email}</p>
                  <p><strong>Phone:</strong> {user.phone}</p>
                  <p><strong>Website:</strong> {user.website}</p>
                  <p><strong>Company:</strong> {user.company.name}</p>
                </div>
                <div>
                  <p><strong>Username:</strong> {user.username}</p>
                  <p><strong>City:</strong> {user.address.city}</p>
                  <p><strong>Company Catchphrase:</strong> {user.company.catchPhrase}</p>
                </div>
              </div>

              <div style={{ marginTop: '20px' }}>
                <h3>Address</h3>
                <p>{user.address.street}, {user.address.suite}</p>
                <p>{user.address.city}, {user.address.zipcode}</p>
                <p>Coordinates: {user.address.geo.lat}, {user.address.geo.lng}</p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ 
          border: '1px solid #ddd', 
          borderRadius: '8px', 
          padding: '20px'
        }}>
          <h2>User Posts ({posts.length})</h2>
          {posts.length > 0 ? (
            <div>
              {posts.map((post) => (
                <div 
                  key={post.id}
                  style={{ 
                    border: '1px solid #eee', 
                    borderRadius: '4px', 
                    padding: '15px',
                    marginBottom: '15px'
                  }}
                >
                  <h3 style={{ margin: '0 0 10px 0' }}>{post.title}</h3>
                  <p style={{ margin: '0 0 10px 0', color: '#666' }}>{post.body}</p>
                  <span style={{ 
                    padding: '3px 8px', 
                    backgroundColor: '#6c757d', 
                    color: 'white',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}>
                    Post ID: {post.id}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#666', textAlign: 'center' }}>
              No posts found for this user.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetailPage;
