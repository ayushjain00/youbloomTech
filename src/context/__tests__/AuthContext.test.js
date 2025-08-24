import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};

// Set up localStorage mock before tests
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true
});

// Test component to use the context
const TestComponent = () => {
  const { isAuthenticated, isLoading, login, logout } = useAuth();
  
  return (
    <div>
      <div data-testid="auth-status">
        {isAuthenticated ? 'authenticated' : 'not-authenticated'}
      </div>
      <div data-testid="loading-status">
        {isLoading ? 'loading' : 'not-loading'}
      </div>
      <button 
        data-testid="login-btn" 
        onClick={() => login('+254712345678')}
      >
        Login
      </button>
      <button 
        data-testid="logout-btn" 
        onClick={() => logout()}
      >
        Logout
      </button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
    localStorageMock.removeItem.mockClear();
    localStorageMock.clear.mockClear();
  });

  describe('AuthProvider', () => {
    test('should provide authentication context to children', () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('auth-status')).toBeInTheDocument();
      expect(screen.getByTestId('loading-status')).toBeInTheDocument();
      expect(screen.getByTestId('login-btn')).toBeInTheDocument();
      expect(screen.getByTestId('logout-btn')).toBeInTheDocument();
    });

    test('should start with loading state', () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('loading-status')).toHaveTextContent('loading');
    });

    test('should check localStorage for existing authentication on mount', () => {
      localStorageMock.getItem.mockReturnValue('mock-token');

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(localStorageMock.getItem).toHaveBeenCalledWith('authToken');
    });

    test('should set authenticated state when token exists in localStorage', () => {
      localStorageMock.getItem.mockReturnValue('mock-token');

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      // Wait for useEffect to complete
      act(() => {
        // This will trigger the useEffect
      });

      expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
      expect(screen.getByTestId('loading-status')).toHaveTextContent('not-loading');
    });

    test('should set not authenticated state when no token in localStorage', () => {
      localStorageMock.getItem.mockReturnValue(null);

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      // Wait for useEffect to complete
      act(() => {
        // This will trigger the useEffect
      });

      expect(screen.getByTestId('auth-status')).toHaveTextContent('not-authenticated');
      expect(screen.getByTestId('loading-status')).toHaveTextContent('not-loading');
    });
  });

  describe('useAuth hook', () => {
    test('should throw error when used outside of AuthProvider', () => {
      // Suppress console.error for this test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => {
        render(<TestComponent />);
      }).toThrow('useAuth must be used within an AuthProvider');

      consoleSpy.mockRestore();
    });

    test('should provide login function', () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const loginBtn = screen.getByTestId('login-btn');
      expect(loginBtn).toBeInTheDocument();
    });

    test('should provide logout function', () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const logoutBtn = screen.getByTestId('logout-btn');
      expect(logoutBtn).toBeInTheDocument();
    });
  });

  describe('login function', () => {
    test('should accept valid phone number starting with +254', () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const loginBtn = screen.getByTestId('login-btn');
      
      act(() => {
        loginBtn.click();
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith('authToken', 'mock-token');
      expect(localStorageMock.setItem).toHaveBeenCalledWith('phoneNumber', '+254712345678');
    });

    test('should reject phone number not starting with +254', () => {
      const TestComponentWithInvalidPhone = () => {
        const { login } = useAuth();
        
        const handleInvalidLogin = () => {
          const result = login('123456789');
          return result;
        };

        return (
          <button data-testid="invalid-login-btn" onClick={handleInvalidLogin}>
            Invalid Login
          </button>
        );
      };

      render(
        <AuthProvider>
          <TestComponentWithInvalidPhone />
        </AuthProvider>
      );

      const invalidLoginBtn = screen.getByTestId('invalid-login-btn');
      
      act(() => {
        const result = invalidLoginBtn.onclick();
        expect(result).toEqual({
          success: false,
          error: 'Phone number must start with +254'
        });
      });
    });

    test('should return success for valid phone number', () => {
      const TestComponentWithReturn = () => {
        const { login } = useAuth();
        
        const handleValidLogin = () => {
          const result = login('+254712345678');
          return result;
        };

        return (
          <button data-testid="valid-login-btn" onClick={handleValidLogin}>
            Valid Login
          </button>
        );
      };

      render(
        <AuthProvider>
          <TestComponentWithReturn />
        </AuthProvider>
      );

      const validLoginBtn = screen.getByTestId('valid-login-btn');
      
      act(() => {
        const result = validLoginBtn.onclick();
        expect(result).toEqual({
          success: true
        });
      });
    });
  });

  describe('logout function', () => {
    test('should clear localStorage and set authenticated to false', () => {
      // First, set up an authenticated state
      localStorageMock.getItem.mockReturnValue('mock-token');

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const logoutBtn = screen.getByTestId('logout-btn');
      
      act(() => {
        logoutBtn.click();
      });

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('authToken');
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('phoneNumber');
    });
  });

  describe('localStorage integration', () => {
    test('should persist authentication state', () => {
      localStorageMock.getItem.mockReturnValue('mock-token');

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      // Wait for useEffect to complete
      act(() => {
        // This will trigger the useEffect
      });

      expect(localStorageMock.getItem).toHaveBeenCalledWith('authToken');
      expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
    });

    test('should handle missing localStorage gracefully', () => {
      // Simulate localStorage not being available
      const originalLocalStorage = window.localStorage;
      delete window.localStorage;

      expect(() => {
        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );
      }).not.toThrow();

      // Restore localStorage
      window.localStorage = originalLocalStorage;
    });
  });
});
