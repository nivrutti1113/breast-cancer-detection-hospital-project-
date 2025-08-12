import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from './components/LoginForm';
import TrustSignals from './components/TrustSignals';
import MobileLoginView from './components/MobileLoginView';

const Login = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already authenticated
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (isAuthenticated === 'true') {
      navigate('/dashboard');
    }
  }, [navigate]);

  return (
    <>
      {/* Mobile View */}
      <div className="lg:hidden">
        <MobileLoginView />
      </div>
      {/* Desktop & Tablet View */}
      <div className="hidden lg:block min-h-screen bg-background">
        <div className="flex min-h-screen">
          {/* Left Side - Login Form */}
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="w-full max-w-md">
              <LoginForm />
            </div>
          </div>

          {/* Right Side - Trust Signals & Benefits */}
          <div className="flex-1 bg-muted/30 p-8 flex items-center">
            <div className="w-full max-w-lg mx-auto">
              <div className="mb-8">
                <h2 className="text-3xl font-heading font-bold text-foreground mb-4">
                  Advanced AI Diagnostics for Healthcare Professionals
                </h2>
                <p className="text-lg text-muted-foreground">
                  Join thousands of medical professionals using our FDA-approved AI platform 
                  for accurate breast cancer detection and analysis.
                </p>
              </div>
              
              <TrustSignals />
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border p-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <p className="text-sm text-muted-foreground">
                © {new Date()?.getFullYear()} BreastCancer AI. All rights reserved.
              </p>
              <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                <span>Privacy Policy</span>
                <span>•</span>
                <span>Terms of Service</span>
                <span>•</span>
                <span>HIPAA Compliance</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <span className="text-xs text-muted-foreground">System Status: Operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;