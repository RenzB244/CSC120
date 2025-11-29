import { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { adminAPI } from '../utils/auth';
import { toast } from 'sonner@2.0.3';
import { Shield, Users, Calendar, FileText, Star, Download } from 'lucide-react';
import { View, UserProfile } from '../App';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';

interface AdminDashboardProps {
  onNavigate: (view: View) => void;
  onLogout: () => void;
  userProfile: UserProfile | null;
}

interface Stats {
  totalUsers: number;
  totalTutors: number;
  totalLearners: number;
  totalSessions: number;
  scheduledSessions: number;
  completedSessions: number;
  totalRequests: number;
  pendingRequests: number;
  acceptedRequests: number;
  totalFeedback: number;
  averageRating: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  credentials?: string;
  verificationStatus?: string;
}

interface Session {
  id: string;
  studentName: string;
  tutorName: string;
  subject: string;
  date: string;
  time: string;
  status: string;
}

interface Request {
  id: string;
  studentName: string;
  tutorName: string;
  subject: string;
  date: string;
  status: string;
}

interface Feedback {
  id: string;
  studentName: string;
  tutorName: string;
  rating: number;
  review: string;
  createdAt: string;
}

export function AdminDashboard({ onNavigate, onLogout, userProfile }: AdminDashboardProps) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [pendingTutors, setPendingTutors] = useState<User[]>([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [statsData, usersData, sessionsData, requestsData, feedbackData, pendingTutorsData] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAllUsers(),
        adminAPI.getAllSessions(),
        adminAPI.getAllRequests(),
        adminAPI.getAllFeedback(),
        adminAPI.getPendingTutors(),
      ]);

      setStats(statsData.stats);
      setUsers(usersData.users);
      setSessions(sessionsData.sessions);
      setRequests(requestsData.requests);
      setFeedback(feedbackData.feedback);
      setPendingTutors(pendingTutorsData.tutors);
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await adminAPI.deleteUser(userId);
      toast.success('User deleted successfully');
      fetchAllData();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  const handleUpdateUserRole = async (userId: string, newRole: string) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      toast.success('User role updated successfully');
      fetchAllData();
    } catch (error) {
      console.error('Error updating user role:', error);
      toast.error('Failed to update user role');
    }
  };

  const handleVerifyTutor = async (userId: string, status: 'approved' | 'rejected') => {
    try {
      await adminAPI.verifyTutor(userId, status);
      toast.success(`Tutor ${status === 'approved' ? 'approved' : 'rejected'} successfully`);
      fetchAllData();
    } catch (error) {
      console.error('Error verifying tutor:', error);
      toast.error('Failed to verify tutor');
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar 
        currentView="home" 
        onNavigate={onNavigate}
        onLogout={onLogout}
        icon={<Shield className="w-8 h-8 text-blue-500" />}
      />
      
      <div className="flex-1 ml-64 bg-background p-8 overflow-y-auto h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-foreground mb-2">Admin Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {userProfile?.name}</p>
            </div>
            <Badge className="bg-blue-600 text-white px-4 py-2">
              <Shield className="w-4 h-4 mr-2" />
              Administrator
            </Badge>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading dashboard...</p>
            </div>
          ) : (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="bg-card border-border p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Users className="w-8 h-8 text-blue-500" />
                    <span className="text-muted-foreground text-sm">Total</span>
                  </div>
                  <p className="text-3xl text-foreground mb-1">{stats?.totalUsers || 0}</p>
                  <p className="text-muted-foreground text-sm">Users</p>
                  <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
                    <span>{stats?.totalTutors || 0} Tutors</span>
                    <span>{stats?.totalLearners || 0} Learners</span>
                  </div>
                </Card>

                <Card className="bg-card border-border p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Calendar className="w-8 h-8 text-green-500" />
                    <span className="text-muted-foreground text-sm">Active</span>
                  </div>
                  <p className="text-3xl text-foreground mb-1">{stats?.scheduledSessions || 0}</p>
                  <p className="text-muted-foreground text-sm">Scheduled Sessions</p>
                  <p className="text-xs text-muted-foreground mt-3">
                    {stats?.totalSessions || 0} total sessions
                  </p>
                </Card>

                <Card className="bg-card border-border p-6">
                  <div className="flex items-center justify-between mb-2">
                    <FileText className="w-8 h-8 text-yellow-500" />
                    <span className="text-muted-foreground text-sm">Pending</span>
                  </div>
                  <p className="text-3xl text-foreground mb-1">{stats?.pendingRequests || 0}</p>
                  <p className="text-muted-foreground text-sm">Requests</p>
                  <p className="text-xs text-muted-foreground mt-3">
                    {stats?.totalRequests || 0} total requests
                  </p>
                </Card>

                <Card className="bg-card border-border p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Star className="w-8 h-8 text-purple-500" />
                    <span className="text-muted-foreground text-sm">Avg Rating</span>
                  </div>
                  <p className="text-3xl text-foreground mb-1">{stats?.averageRating || '0.0'}</p>
                  <p className="text-muted-foreground text-sm">Platform Rating</p>
                  <p className="text-xs text-muted-foreground mt-3">
                    {stats?.totalFeedback || 0} reviews
                  </p>
                </Card>
              </div>

              {/* Pending Tutor Verifications */}
              {pendingTutors.length > 0 && (
                <Card className="bg-card border-border p-6 mb-8">
                  <h2 className="text-foreground mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-500" />
                    Pending Tutor Verifications ({pendingTutors.length})
                  </h2>
                  <div className="space-y-4">
                    {pendingTutors.map((tutor) => (
                      <div key={tutor.id} className="bg-background border border-border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-foreground mb-1">{tutor.name}</h3>
                            <p className="text-muted-foreground text-sm mb-3">{tutor.email}</p>
                            {tutor.credentials && (
                              <div className="bg-muted border border-border rounded p-3 mb-4">
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-muted-foreground text-sm">Credentials:</p>
                                  {tutor.credentials.startsWith('data:') && (
                                    <a 
                                      href={tutor.credentials} 
                                      download={`${tutor.name}-credentials${tutor.credentials.includes('application/pdf') ? '.pdf' : '.jpg'}`}
                                      className="text-blue-500 hover:text-blue-400 text-sm flex items-center gap-1"
                                    >
                                      <Download className="w-4 h-4" />
                                      Download
                                    </a>
                                  )}
                                </div>
                                {tutor.credentials.startsWith('data:') ? (
                                  tutor.credentials.includes('application/pdf') ? (
                                    <iframe 
                                      src={tutor.credentials} 
                                      className="w-full h-64 border border-border rounded bg-white"
                                      title="Credential PDF"
                                    />
                                  ) : (
                                    <img 
                                      src={tutor.credentials} 
                                      alt="Tutor credentials" 
                                      className="max-w-full h-auto rounded border border-border"
                                    />
                                  )
                                ) : (
                                  <p className="text-foreground text-sm">{tutor.credentials}</p>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2 ml-4">
                            <Button
                              onClick={() => handleVerifyTutor(tutor.id, 'approved')}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              Approve
                            </Button>
                            <Button
                              onClick={() => handleVerifyTutor(tutor.id, 'rejected')}
                              variant="outline"
                              className="bg-transparent border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Data Tables */}
              <Tabs defaultValue="users" className="w-full">
                <TabsList className="bg-muted border-border mb-6">
                  <TabsTrigger value="users" className="data-[state=active]:bg-background">
                    Users ({users.length})
                  </TabsTrigger>
                  <TabsTrigger value="sessions" className="data-[state=active]:bg-background">
                    Sessions ({sessions.length})
                  </TabsTrigger>
                  <TabsTrigger value="applications" className="data-[state=active]:bg-background">
                    Pending Applications ({pendingTutors.length})
                  </TabsTrigger>
                  <TabsTrigger value="feedback" className="data-[state=active]:bg-background">
                    Feedback ({feedback.length})
                  </TabsTrigger>
                </TabsList>

                {/* Users Table */}
                <TabsContent value="users">
                  <Card className="bg-card border-border">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border">
                          <TableHead className="text-muted-foreground">Name</TableHead>
                          <TableHead className="text-muted-foreground">Email</TableHead>
                          <TableHead className="text-muted-foreground">Role</TableHead>
                          <TableHead className="text-muted-foreground">Joined</TableHead>
                          <TableHead className="text-muted-foreground">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users.map((user) => (
                          <TableRow key={user.id} className="border-border">
                            <TableCell className="text-foreground">{user.name}</TableCell>
                            <TableCell className="text-muted-foreground">{user.email}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="border-border text-foreground">
                                {user.role}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    className="bg-transparent border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                  >
                                    Delete
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="bg-card border-border text-foreground">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete User</AlertDialogTitle>
                                    <AlertDialogDescription className="text-muted-foreground">
                                      Are you sure you want to delete {user.name}? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel className="bg-transparent border-border text-foreground hover:bg-muted">
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => handleDeleteUser(user.id)}
                                      className="bg-red-600 hover:bg-red-700"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Card>
                </TabsContent>

                {/* Sessions Table */}
                <TabsContent value="sessions">
                  <Card className="bg-card border-border">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border">
                          <TableHead className="text-muted-foreground">Student</TableHead>
                          <TableHead className="text-muted-foreground">Tutor</TableHead>
                          <TableHead className="text-muted-foreground">Subject</TableHead>
                          <TableHead className="text-muted-foreground">Date</TableHead>
                          <TableHead className="text-muted-foreground">Time</TableHead>
                          <TableHead className="text-muted-foreground">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {sessions.map((session) => (
                          <TableRow key={session.id} className="border-border">
                            <TableCell className="text-foreground">{session.studentName}</TableCell>
                            <TableCell className="text-foreground">{session.tutorName}</TableCell>
                            <TableCell className="text-muted-foreground">{session.subject}</TableCell>
                            <TableCell className="text-muted-foreground">{session.date}</TableCell>
                            <TableCell className="text-muted-foreground">{session.time}</TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={`border-border ${
                                  session.status === 'scheduled' 
                                    ? 'text-green-600 dark:text-green-400' 
                                    : 'text-muted-foreground'
                                }`}
                              >
                                {session.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Card>
                </TabsContent>

                {/* Pending Applications Table */}
                <TabsContent value="applications">
                  <Card className="bg-card border-border">
                    {pendingTutors.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-muted-foreground">No pending applications</p>
                      </div>
                    ) : (
                      <div className="p-6 space-y-4">
                        {pendingTutors.map((tutor) => (
                          <div key={tutor.id} className="bg-background border border-border rounded-lg p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h3 className="text-foreground mb-1">{tutor.name}</h3>
                                <p className="text-muted-foreground text-sm mb-3">{tutor.email}</p>
                                <p className="text-xs text-muted-foreground mb-3">
                                  Applied: {new Date(tutor.createdAt).toLocaleDateString()}
                                </p>
                                {tutor.credentials && (
                                  <div className="bg-muted border border-border rounded p-3 mb-4">
                                    <div className="flex items-center justify-between mb-2">
                                      <p className="text-muted-foreground text-sm">Credentials:</p>
                                      {tutor.credentials.startsWith('data:') && (
                                        <a 
                                          href={tutor.credentials} 
                                          download={`${tutor.name}-credentials${tutor.credentials.includes('application/pdf') ? '.pdf' : '.jpg'}`}
                                          className="text-blue-500 hover:text-blue-400 text-sm flex items-center gap-1"
                                        >
                                          <Download className="w-4 h-4" />
                                          Download
                                        </a>
                                      )}
                                    </div>
                                    {tutor.credentials.startsWith('data:') ? (
                                      tutor.credentials.includes('application/pdf') ? (
                                        <iframe 
                                          src={tutor.credentials} 
                                          className="w-full h-64 border border-border rounded bg-white"
                                          title="Credential PDF"
                                        />
                                      ) : (
                                        <img 
                                          src={tutor.credentials} 
                                          alt="Tutor credentials" 
                                          className="max-w-full h-auto rounded border border-border"
                                        />
                                      )
                                    ) : (
                                      <p className="text-foreground text-sm">{tutor.credentials}</p>
                                    )}
                                  </div>
                                )}
                              </div>
                              <div className="flex gap-2 ml-4">
                                <Button
                                  onClick={() => handleVerifyTutor(tutor.id, 'approved')}
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                >
                                  Approve
                                </Button>
                                <Button
                                  onClick={() => handleVerifyTutor(tutor.id, 'rejected')}
                                  variant="outline"
                                  className="bg-transparent border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                  Reject
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </TabsContent>

                {/* Feedback Table */}
                <TabsContent value="feedback">
                  <Card className="bg-card border-border">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border">
                          <TableHead className="text-muted-foreground">Student</TableHead>
                          <TableHead className="text-muted-foreground">Tutor</TableHead>
                          <TableHead className="text-muted-foreground">Rating</TableHead>
                          <TableHead className="text-muted-foreground">Review</TableHead>
                          <TableHead className="text-muted-foreground">Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {feedback.map((item) => (
                          <TableRow key={item.id} className="border-border">
                            <TableCell className="text-foreground">{item.studentName}</TableCell>
                            <TableCell className="text-foreground">{item.tutorName}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                                <span className="text-foreground">{item.rating}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground max-w-md truncate">
                              {item.review}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Card>
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
