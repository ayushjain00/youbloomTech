import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!phoneNumber.startsWith('+254')) {
      setError('Phone number must start with +254');
      return;
    }

    if (phoneNumber.length < 13) {
      setError('Phone number must be at least 13 characters');
      return;
    }

    if (phoneNumber === '+254712345678') {
      login(phoneNumber);
      navigate('/');
    } else {
      setError('Invalid phone number. Use +254712345678 for demo.');
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <h1>Login</h1>
      <form onSubmit={handleSubmit} role="form">
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="phoneNumber">Phone Number:</label>
          <input
            type="tel"
            id="phoneNumber"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="+254712345678"
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>
        
        {error && (
          <div style={{ color: 'red', marginBottom: '15px' }}>
            {error}
          </div>
        )}
        
        <button 
          type="submit"
          style={{ 
            width: '100%', 
            padding: '10px', 
            backgroundColor: '#007bff', 
            color: 'white', 
            border: 'none',
            borderRadius: '4px'
          }}
        >
          Login
        </button>
      </form>
      
      <p style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        For demo: use +254712345678
      </p>
    </div>
  );
};

export default LoginPage;
