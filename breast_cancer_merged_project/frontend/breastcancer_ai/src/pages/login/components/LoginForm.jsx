import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Checkbox } from '../../../components/ui/Checkbox';
import Icon from '../../../components/AppIcon';

const LoginForm = () => {
  const navigate = useNavigate();
  const { signIn, loading, error, clearError } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e?.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear errors when user starts typing
    if (errors?.[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (error) {
      clearError();
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData?.email) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/?.test(formData?.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData?.password) {
      newErrors.password = 'Password is required';
    } else if (formData?.password?.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!validateForm()) return;
    
    try {
      await signIn(formData.email, formData.password);
      navigate('/dashboard');
    } catch (error) {
      // Error is handled by AuthContext
      console.log('Sign in failed:', error?.message);
    }
  };

  const handleForgotPassword = () => {
    // TODO: Implement forgot password functionality
    alert('Password reset functionality will be implemented with Supabase. Please contact your administrator for now.');
  };

  const fillMockCredentials = (userType) => {
    const mockCredentials = {
      radiologist: { email: 'dr.sarah@hospital.com', password: 'Radiology123!' },
      doctor: { email: 'dr.michael@clinic.com', password: 'Doctor456!' },
      admin: { email: 'admin@medcenter.com', password: 'Admin789!' }
    };
    
    const creds = mockCredentials[userType];
    if (creds) {
      setFormData(prev => ({
        ...prev,
        email: creds.email,
        password: creds.password
      }));
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-card border border-border rounded-lg p-8 medical-shadow-lg">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <Icon name="Brain" size={32} color="white" />
          </div>
          <h1 className="text-2xl font-heading font-semibold text-foreground mb-2">
            BreastCancer AI
          </h1>
          <p className="text-sm text-muted-foreground">
            Medical Diagnostic Platform
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* General Error */}
          {error && (
            <div className="p-4 bg-error/10 border border-error/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <Icon name="AlertCircle" size={20} className="text-error mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-error mb-1">Authentication Failed</p>
                  <p className="text-sm text-error/80">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Email Input */}
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="Enter your professional email"
            value={formData?.email}
            onChange={handleInputChange}
            error={errors?.email}
            required
            className="w-full"
          />

          {/* Password Input */}
          <div className="relative">
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={formData?.password}
              onChange={handleInputChange}
              error={errors?.password}
              required
              className="w-full pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-muted-foreground hover:text-foreground medical-hover"
            >
              <Icon name={showPassword ? "EyeOff" : "Eye"} size={20} />
            </button>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between">
            <Checkbox
              label="Remember me"
              name="rememberMe"
              checked={formData?.rememberMe}
              onChange={handleInputChange}
            />
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-sm text-primary hover:text-primary/80 medical-hover"
            >
              Forgot password?
            </button>
          </div>

          {/* Sign In Button */}
          <Button
            type="submit"
            variant="default"
            size="lg"
            loading={loading}
            fullWidth
            iconName="LogIn"
            iconPosition="right"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        {/* Mock Credentials Helper */}
        <div className="mt-8 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground text-center mb-4">
            Demo Credentials (Click to auto-fill)
          </p>
          <div className="flex justify-center space-x-4">
            <button
              type="button"
              onClick={() => fillMockCredentials('radiologist')}
              className="text-center hover:bg-accent/10 p-2 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-1">
                <Icon name="Stethoscope" size={16} className="text-accent" />
              </div>
              <span className="text-xs text-muted-foreground">Radiologist</span>
            </button>
            <button
              type="button"
              onClick={() => fillMockCredentials('doctor')}
              className="text-center hover:bg-success/10 p-2 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-1">
                <Icon name="UserCheck" size={16} className="text-success" />
              </div>
              <span className="text-xs text-muted-foreground">Doctor</span>
            </button>
            <button
              type="button"
              onClick={() => fillMockCredentials('admin')}
              className="text-center hover:bg-warning/10 p-2 rounded-lg transition-colors"
            >
              <div className="w-8 h-8 bg-warning/10 rounded-full flex items-center justify-center mx-auto mb-1">
                <Icon name="Shield" size={16} className="text-warning" />
              </div>
              <span className="text-xs text-muted-foreground">Admin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;