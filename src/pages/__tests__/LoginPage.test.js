import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import LoginPage from '../LoginPage';

// Mock react-router-dom
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Wrapper component to provide context
const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {component}
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('LoginPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
  });

  test('renders login form with all elements', () => {
    renderWithProviders(<LoginPage />);
    
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByLabelText('Phone Number:')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByText('For demo: use +254712345678')).toBeInTheDocument();
  });

  test('phone number input accepts user input', () => {
    renderWithProviders(<LoginPage />);
    
    const phoneInput = screen.getByLabelText('Phone Number:');
    fireEvent.change(phoneInput, { target: { value: '+254712345678' } });
    
    expect(phoneInput.value).toBe('+254712345678');
  });

  test('form submission with valid phone number', async () => {
    renderWithProviders(<LoginPage />);
    
    const phoneInput = screen.getByLabelText('Phone Number:');
    const submitButton = screen.getByRole('button', { name: 'Login' });
    
    fireEvent.change(phoneInput, { target: { value: '+254712345678' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/');
    });
  });

  test('form submission with invalid phone number shows error', async () => {
    renderWithProviders(<LoginPage />);
    
    const phoneInput = screen.getByLabelText('Phone Number:');
    const submitButton = screen.getByRole('button', { name: 'Login' });
    
    fireEvent.change(phoneInput, { target: { value: '123456789' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Phone number must start with +254')).toBeInTheDocument();
    });
  });

  test('form submission with phone number too short shows error', async () => {
    renderWithProviders(<LoginPage />);
    
    const phoneInput = screen.getByLabelText('Phone Number:');
    const submitButton = screen.getByRole('button', { name: 'Login' });
    
    fireEvent.change(phoneInput, { target: { value: '+254123' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Phone number must be at least 13 characters')).toBeInTheDocument();
    });
  });

  test('form submission with wrong phone number shows error', async () => {
    renderWithProviders(<LoginPage />);
    
    const phoneInput = screen.getByLabelText('Phone Number:');
    const submitButton = screen.getByRole('button', { name: 'Login' });
    
    fireEvent.change(phoneInput, { target: { value: '+254999999999' } });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Invalid phone number. Use +254712345678 for demo.')).toBeInTheDocument();
    });
  });

  test('phone input has correct attributes', () => {
    renderWithProviders(<LoginPage />);
    
    const phoneInput = screen.getByLabelText('Phone Number:');
    
    expect(phoneInput).toHaveAttribute('type', 'tel');
    expect(phoneInput).toHaveAttribute('placeholder', '+254712345678');
    expect(phoneInput).toBeRequired();
  });

  test('form has proper accessibility labels', () => {
    renderWithProviders(<LoginPage />);
    
    expect(screen.getByRole('form')).toBeInTheDocument();
    expect(screen.getByLabelText('Phone Number:')).toBeInTheDocument();
  });
});
