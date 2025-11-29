import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Calendar } from './ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { sessionsAPI } from '../utils/auth';
import { toast } from 'sonner@2.0.3';

interface ScheduleProps {
  onNavigate: (view: View) => void;
  onLogout: () => void;
  userRole: UserRole;
  userProfile: UserProfile | null;
}

interface Session {
  id: string;
  studentId: string;
  tutorId: string;
  studentName?: string;
  tutorName?: string;
  subject: string;
  date: string;
  time: string;
  status: string;
  meetingLink?: string;
}

type View = 'home' | 'requests' | 'sessions' | 'schedule' | 'messages' | 'profile';
type UserRole = 'learner' | 'tutor' | 'admin';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function Schedule({ onNavigate, onLogout, userRole, userProfile }: ScheduleProps) {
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
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const filteredSessions = sessions
    .filter(s => s.status === 'scheduled' && (!date || new Date(s.date).toDateString() === date.toDateString()))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleJoinSession = (session: Session) => {
    if (session.meetingLink) {
      window.open(session.meetingLink, '_blank', 'noopener,noreferrer');
      return;
    }
    toast.error('No meeting link available yet. Please contact your tutor.');
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar 
        currentView="schedule" 
        onNavigate={onNavigate}
        icon={<CalendarIcon className="w-8 h-8 text-blue-500" />}
      />
      
      <div className="flex-1 ml-64 bg-background p-8 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-foreground mb-8">Schedule</h1>
          
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading schedule...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Calendar */}
              <Card className="bg-card border-border p-6 w-fit">
                <h2 className="text-foreground mb-4">Calendar</h2>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="bg-card text-foreground rounded-lg"
                />
              </Card>

              {/* Scheduled Sessions */}
              <div>
                <h2 className="text-foreground mb-4">
                  {date ? `Sessions on ${date.toLocaleDateString()}` : 'All Sessions'}
                </h2>
                <div className="space-y-3">
                  {filteredSessions.length === 0 ? (
                    <Card className="bg-card border-border p-8 text-center">
                      <p className="text-muted-foreground">No sessions scheduled</p>
                    </Card>
                  ) : (
                    filteredSessions.map((session) => (
                      <Card key={session.id} className="bg-card border-border p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-foreground">{session.subject}</h3>
                            <p className="text-gray-400 text-sm mt-1">
                              {userRole === 'tutor' 
                                ? `with ${session.studentName}` 
                                : `with ${session.tutorName}`
                              }
                            </p>
                          </div>
                          <span className="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400">
                            {session.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-gray-400 text-sm mb-4">
                          <span>{formatDate(session.date)}</span>
                          <span>•</span>
                          <span>{session.time}</span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="flex-1 bg-transparent border-gray-700 text-white hover:bg-gray-800"
                          >
                            Reschedule
                          </Button>
                          <Button
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                            type="button"
                            onClick={() => handleJoinSession(session)}
                          >
                            Join Session
                          </Button>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}