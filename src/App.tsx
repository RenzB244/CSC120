import { useState, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { TutorDashboard } from './components/TutorDashboard';
import { LearnerDashboard } from './components/LearnerDashboard';
import { Messages } from './components/Messages';
import { Feedback } from './components/Feedback';
import { Schedule } from './components/Schedule';
import { Requests } from './components/Requests';
import { AdminDashboard } from './components/AdminDashboard';
import { authAPI, clearAllAuthData } from './utils/auth';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import { ThemeProvider } from './utils/theme';

export type UserRole = 'tutor' | 'learner' | 'admin' | null;
export type View = 'welcome' | 'home' | 'requests' | 'schedule' | 'messages' | 'feedback' | 'users' | 'analytics';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  verificationStatus?: 'pending' | 'approved' | 'rejected';
  credentials?: string;
  subjects?: string[];
  bio?: string;
  platformPayment?: {
    method: string;
    payerName: string;
    payerNumber: string;
    referenceNumber: string;
    amount: string;
    createdAt: string;
    expiresAt: string;
  };
}

export default function App() {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [currentView, setCurrentView] = useState<View>('welcome');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const session = await authAPI.getSession();
      if (session) {
        try {
          const { profile } = await authAPI.getProfile();
          setUserProfile(profile);
          setUserRole(profile.role);
          setCurrentView('home');
        } catch (profileError: any) {
          console.error('Profile fetch error:', profileError);
          // If session expired or invalid, clear everything and show login
          if (profileError.message?.includes('Session expired') || profileError.message?.includes('Unauthorized')) {
            clearAllAuthData();
            toast.error('Your session has expired. Please log in again.');
          }
        }
      }
    } catch (error) {
      console.error('Session check error:', error);
      // Don't show error toast on initial load, just clear any bad data
      clearAllAuthData();
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (profile: UserProfile) => {
    setUserProfile(profile);
    setUserRole(profile.role);
    setCurrentView('home');
  };

  const handleLogout = async () => {
    try {
      await authAPI.signOut();
      clearAllAuthData();
      setUserProfile(null);
      setUserRole(null);
      setCurrentView('welcome');
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout on client side even if server call fails
      clearAllAuthData();
      setUserProfile(null);
      setUserRole(null);
      setCurrentView('welcome');
    }
  };

  const handleNavigate = (view: View) => {
    // Restrict navigation for pending tutors
    if (userProfile?.role === 'tutor' && userProfile?.verificationStatus === 'pending') {
      if (view !== 'home') {
        toast.error('Your account is awaiting admin approval. You will have access to all features once approved.');
        return;
      }
    }
    
    setCurrentView(view);
  };

  if (loading) {
    return (
      <ThemeProvider>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-foreground">Loading...</div>
        </div>
        <Toaster />
      </ThemeProvider>
    );
  }

  if (currentView === 'welcome') {
    return (
      <ThemeProvider>
        <WelcomeScreen onLogin={handleLogin} />
        <Toaster />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background">
        {currentView === 'home' && userRole === 'tutor' && (
          <TutorDashboard
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            userProfile={userProfile}
            onProfileUpdate={(profile) => setUserProfile(profile)}
          />
        )}
        {currentView === 'home' && userRole === 'learner' && (
          <LearnerDashboard onNavigate={handleNavigate} onLogout={handleLogout} userProfile={userProfile} />
        )}
        {currentView === 'home' && userRole === 'admin' && (
          <AdminDashboard onNavigate={handleNavigate} onLogout={handleLogout} userProfile={userProfile} />
        )}
        {currentView === 'requests' && (
          <Requests onNavigate={handleNavigate} onLogout={handleLogout} userRole={userRole} userProfile={userProfile} />
        )}
        {currentView === 'schedule' && (
          <Schedule onNavigate={handleNavigate} onLogout={handleLogout} userRole={userRole} userProfile={userProfile} />
        )}
        {currentView === 'messages' && (
          <Messages onNavigate={handleNavigate} onLogout={handleLogout} userRole={userRole} userProfile={userProfile} />
        )}
        {currentView === 'feedback' && (
          <Feedback onNavigate={handleNavigate} onLogout={handleLogout} userRole={userRole} userProfile={userProfile} />
        )}
      </div>
      <Toaster />
    </ThemeProvider>
  );
}