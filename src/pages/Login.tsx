import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { AlertCircle, Loader2, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Login() {
  const { isAuthenticated, isLoading, isConfigured, login, error } = useAuth();
  const navigate = useNavigate();

  // Auto-redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Show loading during initial auth check
  if (isLoading) {
    return (
      <div className="login-background flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin-slow text-primary" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="login-background flex min-h-screen items-center justify-center p-4">
      <div className="login-card w-full max-w-md animate-fade-in">
        {/* Header with brand lockup */}
        <div className="border-b border-border px-8 py-6">
          <div className="brand-lockup">
            <div className="brand-icon">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="brand-text">Company Portal</span>
          </div>
        </div>

        {/* Main content */}
        <div className="px-8 py-10">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-foreground">Welcome</h1>
            <p className="mt-2 text-muted-foreground">
              Sign in with your corporate account to continue.
            </p>
          </div>

          {/* Configuration error state */}
          {!isConfigured && (
            <div className="mb-6 flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div>
                <p className="text-sm font-medium text-destructive">
                  SSO configuration is not set
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Contact your administrator to configure single sign-on.
                </p>
              </div>
            </div>
          )}

          {/* Auth error state */}
          {error && isConfigured && (
            <div className="mb-6 flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div>
                <p className="text-sm font-medium text-destructive">
                  Authentication Error
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{error}</p>
              </div>
            </div>
          )}

          {/* Sign in button */}
          <Button
            onClick={login}
            disabled={!isConfigured}
            className="w-full py-6 text-base font-medium transition-all hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            size="lg"
          >
            Sign in with Okta
          </Button>

          {/* Help text */}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Having trouble?{' '}
            <button
              type="button"
              className="font-medium text-primary underline-offset-4 hover:underline focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              Contact IT Support
            </button>
          </p>
        </div>

        {/* Footer */}
        <div className="border-t border-border px-8 py-4">
          <p className="text-center text-xs text-muted-foreground">
            Protected by enterprise single sign-on
          </p>
        </div>
      </div>
    </div>
  );
}
