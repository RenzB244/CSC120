import { useState, useEffect, FormEvent } from 'react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Home, Search, ChevronRight } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { tutorsAPI } from '../utils/auth';
import { toast } from 'sonner@2.0.3';

interface TutorDashboardProps {
  onNavigate: (view: View) => void;
  onLogout: () => void;
  userProfile: UserProfile | null;
  onProfileUpdate: (profile: UserProfile) => void;
}

interface Tutor {
  id: string;
  name: string;
  subjects: string[];
  rating: number;
  totalSessions: number;
}

type View = 'home' | 'requests' | 'sessions' | 'schedule' | 'messages' | 'profile';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  verificationStatus?: string;
  credentials?: string;
  subjects?: string[];
  bio?: string;
}

export function TutorDashboard({ onNavigate, onLogout, userProfile, onProfileUpdate }: TutorDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [subjectsInput, setSubjectsInput] = useState('');
  const [bioInput, setBioInput] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    fetchTutors();
  }, []);

  useEffect(() => {
    if (userProfile?.role === 'tutor') {
      setSubjectsInput(userProfile.subjects?.join(', ') || '');
      setBioInput(userProfile.bio || '');
    }
  }, [userProfile]);

  const fetchTutors = async () => {
    try {
      const { tutors: tutorData } = await tutorsAPI.getAll();
      setTutors(tutorData);
    } catch (error) {
      console.error('Error fetching tutors:', error);
      toast.error('Failed to load tutors');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!userProfile || userProfile.role !== 'tutor') {
      toast.error('Only tutor accounts can update profiles');
      return;
    }

    setIsSavingProfile(true);

    try {
      const parsedSubjects = subjectsInput
        .split(',')
        .map(subject => subject.trim())
        .filter(Boolean);

      const { profile } = await tutorsAPI.updateProfile(parsedSubjects, bioInput.trim());
      onProfileUpdate(profile);
      toast.success('Tutor profile updated');
    } catch (error) {
      console.error('Error updating tutor profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleResetProfileForm = () => {
    setSubjectsInput(userProfile?.subjects?.join(', ') || '');
    setBioInput(userProfile?.bio || '');
  };

  // Check if tutor is pending verification
  if (userProfile?.role === 'tutor' && userProfile.verificationStatus === 'pending') {
    return (
      <div className="flex min-h-screen">
        <Sidebar 
          currentView="home" 
          onNavigate={onNavigate}
          onLogout={onLogout}
          icon={<Home className="w-8 h-8 text-blue-500" />}
        />
        
        <div className="flex-1 ml-64 bg-background p-10 flex items-center justify-center h-screen overflow-y-auto">
          <Card className="bg-card border-border p-8 max-w-md text-center">
            <div className="mb-4">
              <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-foreground mb-2">Waiting for Admin Approval</h2>
              <p className="text-muted-foreground mb-4">
                Your tutor account is currently under review. An admin will verify your credentials shortly.
              </p>
              <div className="bg-muted border border-border rounded-lg p-4 mb-4">
                <p className="text-muted-foreground text-sm mb-1">Submitted Credentials:</p>
                <p className="text-foreground text-xs font-mono break-all bg-background/50 rounded-md p-3 max-h-32 overflow-y-auto">
                  {userProfile.credentials}
                </p>
              </div>
              <p className="text-muted-foreground text-sm">
                You will be notified once your account has been approved. Thank you for your patience!
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Check if tutor was rejected
  if (userProfile?.role === 'tutor' && userProfile.verificationStatus === 'rejected') {
    return (
      <div className="flex min-h-screen">
        <Sidebar 
          currentView="home" 
          onNavigate={onNavigate}
          onLogout={onLogout}
          icon={<Home className="w-8 h-8 text-blue-500" />}
        />
        
        <div className="flex-1 bg-background p-10 flex items-center justify-center">
          <Card className="bg-card border-border p-8 max-w-md text-center">
            <div className="mb-4">
              <div className="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-foreground mb-2">Application Not Approved</h2>
              <p className="text-muted-foreground mb-4">
                Unfortunately, your tutor application was not approved at this time. Please contact an administrator for more information.
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const filteredTutors = tutors.filter(tutor =>
    tutor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tutor.subjects.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const topTutors = filteredTutors
    .filter(t => t.rating > 0)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);

  return (
    <div className="flex min-h-screen">
      <Sidebar 
        currentView="home" 
        onNavigate={onNavigate}
        onLogout={onLogout}
        icon={<Home className="w-8 h-8 text-blue-500" />}
      />
      
      <div className="flex-1 ml-64 bg-background p-8 overflow-y-auto h-screen">
        <div className="max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-foreground">Tutor Dashboard</h1>
            <div className="text-right">
              <p className="text-muted-foreground text-sm">Welcome back,</p>
              <p className="text-foreground">{userProfile?.name}</p>
            </div>
          </div>

          {userProfile?.role === 'tutor' && (
            <Card className="bg-card border-border p-6 mb-8">
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <h2 className="text-foreground">Public Tutor Profile</h2>
                  <p className="text-muted-foreground text-sm">
                    Let learners know what you teach and your background.
                  </p>
                </div>

                <div>
                  <label className="text-sm text-muted-foreground block mb-2">
                    Subjects Offered (comma separated)
                  </label>
                  <Input
                    value={subjectsInput}
                    onChange={(e) => setSubjectsInput(e.target.value)}
                    placeholder="e.g. Calculus, Linear Algebra, Statistics"
                    className="bg-background border-border text-foreground"
                  />
                </div>

                <div>
                  <label className="text-sm text-muted-foreground block mb-2">Tutor Bio</label>
                  <Textarea
                    value={bioInput}
                    onChange={(e) => setBioInput(e.target.value)}
                    placeholder="Share your experience, certifications, and approach."
                    className="bg-background border-border text-foreground min-h-[140px]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Button type="button" variant="outline" onClick={handleResetProfileForm} disabled={isSavingProfile}>
                    Reset
                  </Button>
                  <Button type="submit" disabled={isSavingProfile}>
                    {isSavingProfile ? 'Saving...' : 'Save changes'}
                  </Button>
                </div>
              </form>
            </Card>
          )}
          
          {/* Search Bar */}
          <div className="relative mb-8">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              type="text"
              placeholder="Search for tutors or subjects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-card border-border text-foreground pl-10 py-6 rounded-lg"
            />
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading tutors...</p>
            </div>
          ) : (
            <>
              {/* Top Rated Tutors */}
              {topTutors.length > 0 && (
                <div className="mb-8">
                  <h2 className="text-foreground mb-4">Top Rated Tutors</h2>
                  <div className="space-y-3">
                    {topTutors.map((tutor) => (
                      <Card key={tutor.id} className="bg-card border-border p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="text-foreground">{tutor.name}</h3>
                            <div className="flex items-center gap-4 mt-2">
                              <div className="flex items-center gap-2">
                                <span className="text-yellow-500 text-sm">
                                  {'★'.repeat(Math.round(tutor.rating))}
                                  {'☆'.repeat(5 - Math.round(tutor.rating))}
                                </span>
                                <span className="text-muted-foreground text-sm">{tutor.rating.toFixed(1)}</span>
                              </div>
                              <span className="text-muted-foreground text-sm">•</span>
                              <span className="text-muted-foreground text-sm">{tutor.totalSessions} sessions</span>
                            </div>
                            {tutor.subjects.length > 0 && (
                              <div className="flex gap-2 mt-2">
                                {tutor.subjects.slice(0, 3).map((subject, idx) => (
                                  <span key={idx} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                                    {subject}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* All Tutors */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-foreground">All Tutors</h2>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-sm">{filteredTutors.length} Tutors</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {filteredTutors.length === 0 ? (
                    <Card className="bg-card border-border p-8 text-center">
                      <p className="text-muted-foreground">No tutors found</p>
                    </Card>
                  ) : (
                    filteredTutors.map((tutor) => (
                      <Card key={tutor.id} className="bg-card border-border p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="text-foreground">{tutor.name}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              {tutor.subjects.length > 0 && (
                                <span className="text-muted-foreground text-sm">
                                  {tutor.subjects.join(', ')}
                                </span>
                              )}
                            </div>
                          </div>
                          {tutor.rating > 0 && (
                            <div className="flex items-center gap-2">
                              <span className="text-yellow-500 text-sm">★</span>
                              <span className="text-muted-foreground text-sm">{tutor.rating.toFixed(1)}</span>
                            </div>
                          )}
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}