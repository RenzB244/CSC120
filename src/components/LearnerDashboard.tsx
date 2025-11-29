import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Calendar } from './ui/calendar';
import { Card } from './ui/card';
import { Home, ChevronRight } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { sessionsAPI } from '../utils/auth';
import { toast } from 'sonner@2.0.3';

interface LearnerDashboardProps {
  onNavigate: (view: View) => void;
  onLogout: () => void;
  userProfile: UserProfile | null;
}

interface Session {
  id: string;
  subject: string;
  tutorName: string;
  date: string;
  time: string;
  status: string;
}

type View = 'home' | 'requests' | 'sessions' | 'schedule' | 'messages' | 'profile';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function LearnerDashboard({ onNavigate, onLogout, userProfile }: LearnerDashboardProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const { sessions: sessionData } = await sessionsAPI.getAll();
      setSessions(sessionData);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const upcomingSessions = sessions
    .filter(s => s.status === 'scheduled')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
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
            <h1 className="text-foreground">Learner Dashboard</h1>
            <div className="text-right">
              <p className="text-muted-foreground text-sm">Welcome back,</p>
              <p className="text-foreground">{userProfile?.name}</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading your sessions...</p>
            </div>
          ) : (
            <>
              {/* Upcoming Sessions */}
              <div className="mb-8">
                <h2 className="text-foreground mb-4">Upcoming Sessions</h2>
                {upcomingSessions.length === 0 ? (
                  <Card className="bg-card border-border p-8 text-center">
                    <p className="text-muted-foreground mb-4">No upcoming sessions scheduled</p>
                    <Button 
                      onClick={() => onNavigate('requests')}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Request a Session
                    </Button>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {upcomingSessions.map((session) => (
                      <Card key={session.id} className="bg-card border-border p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="text-foreground">{session.subject}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-muted-foreground text-sm">with {session.tutorName}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-muted-foreground text-sm">{session.date}</span>
                              <span className="text-muted-foreground">•</span>
                              <span className="text-muted-foreground text-sm">{session.time}</span>
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-muted-foreground" />
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Calendar Preview */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-foreground">Schedule</h2>
                  <Button
                    variant="outline"
                    onClick={() => onNavigate('schedule')}
                  >
                    View Full Schedule
                  </Button>
                </div>
                
                <Card className="bg-card border-border p-6">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="bg-card rounded-lg"
                  />
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="mt-8 grid grid-cols-2 gap-4">
                <Card 
                  onClick={() => onNavigate('requests')}
                  className="bg-card border-border p-6 cursor-pointer hover:bg-accent transition-colors"
                >
                  <h3 className="text-foreground mb-2">Find a Tutor</h3>
                  <p className="text-muted-foreground text-sm">Browse and request tutors</p>
                </Card>
                <Card 
                  onClick={() => onNavigate('messages')}
                  className="bg-card border-border p-6 cursor-pointer hover:bg-accent transition-colors"
                >
                  <h3 className="text-foreground mb-2">Messages</h3>
                  <p className="text-muted-foreground text-sm">Chat with your tutors</p>
                </Card>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}