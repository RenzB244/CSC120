import { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { View, UserRole, UserProfile } from '../App';
import { Star } from 'lucide-react';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Card } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { feedbackAPI, sessionsAPI, tutorsAPI } from '../utils/auth';
import { toast } from 'sonner@2.0.3';

interface FeedbackProps {
  onNavigate: (view: View) => void;
  userRole: UserRole;
  userProfile: UserProfile | null;
}

interface FeedbackItem {
  id: string;
  studentName: string;
  rating: number;
  review: string;
  createdAt: string;
}

interface Session {
  id: string;
  tutorId: string;
  tutorName: string;
  subject: string;
  date: string;
}

export function Feedback({ onNavigate, userRole, userProfile }: FeedbackProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [review, setReview] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [selectedTutorId, setSelectedTutorId] = useState('');
  const [sessions, setSessions] = useState<Session[]>([]);
  const [recentFeedback, setRecentFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  const isLearner = userRole === 'learner';

  useEffect(() => {
    if (isLearner) {
      fetchSessions();
    } else {
      fetchTutorFeedback();
    }
  }, []);

  const fetchSessions = async () => {
    try {
      const { sessions: sessionData } = await sessionsAPI.getAll();
      // Only show completed sessions
      const completedSessions = sessionData.filter((s: Session) => s.tutorId);
      setSessions(completedSessions);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const fetchTutorFeedback = async () => {
    if (!userProfile?.id) return;
    
    try {
      const { feedback } = await feedbackAPI.getForTutor(userProfile.id);
      setRecentFeedback(feedback);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      toast.error('Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  const handleSessionChange = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setSelectedTutorId(session.tutorId);
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    
    if (!review.trim()) {
      toast.error('Please write a review');
      return;
    }

    if (!selectedSessionId || !selectedTutorId) {
      toast.error('Please select a session');
      return;
    }

    try {
      await feedbackAPI.submit(selectedTutorId, selectedSessionId, rating, review);
      toast.success('Feedback submitted successfully!');
      
      // Reset form
      setRating(0);
      setReview('');
      setSelectedSessionId('');
      setSelectedTutorId('');
      
      // Refresh sessions list
      fetchSessions();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback');
    }
  };

  const formatDate = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar 
        currentView="feedback" 
        onNavigate={onNavigate}
        icon={<Star className="w-8 h-8 text-blue-500" />}
      />
      
      <div className="flex-1 ml-64 bg-background p-8 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-white mb-8">Feedback</h1>
          
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-400">Loading...</p>
            </div>
          ) : (
            <>
              {isLearner ? (
                <>
                  {/* Submit Feedback Form */}
                  <Card className="bg-[#1a1a1a] border-gray-800 p-8 mb-8">
                    <h2 className="text-white text-center mb-6">Rate Your Tutoring Session</h2>
                    
                    {sessions.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-400 mb-4">No sessions available for feedback</p>
                        <Button 
                          onClick={() => onNavigate('schedule')}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          View Schedule
                        </Button>
                      </div>
                    ) : (
                      <>
                        {/* Session Selection */}
                        <div className="mb-6">
                          <Label htmlFor="session" className="text-gray-400 mb-2 block">Select Session</Label>
                          <Select value={selectedSessionId} onValueChange={handleSessionChange}>
                            <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white">
                              <SelectValue placeholder="Choose a session to rate" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1a1a1a] border-gray-800">
                              {sessions.map((session) => (
                                <SelectItem key={session.id} value={session.id} className="text-white">
                                  {session.subject} with {session.tutorName} - {session.date}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Rating Stars */}
                        <div className="flex justify-center gap-2 mb-8">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => setRating(star)}
                              onMouseEnter={() => setHoveredRating(star)}
                              onMouseLeave={() => setHoveredRating(0)}
                              className="transition-transform hover:scale-110"
                              type="button"
                            >
                              <Star
                                className={`w-10 h-10 ${
                                  star <= (hoveredRating || rating)
                                    ? 'fill-blue-500 text-blue-500'
                                    : 'text-gray-600'
                                }`}
                              />
                            </button>
                          ))}
                        </div>

                        {/* Review Text */}
                        <div className="mb-6">
                          <p className="text-gray-400 text-center mb-4">Leave a review</p>
                          <Textarea
                            placeholder="Share your experience..."
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            className="w-full bg-[#0a0a0a] border-gray-800 text-white min-h-32 resize-none"
                          />
                        </div>

                        {/* Submit Button */}
                        <Button 
                          onClick={handleSubmit}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-lg"
                          disabled={rating === 0 || !review.trim() || !selectedSessionId}
                        >
                          Submit Feedback
                        </Button>
                      </>
                    )}
                  </Card>
                </>
              ) : (
                /* Tutor View - Show Received Feedback */
                <div>
                  <h2 className="text-white mb-4">Your Received Feedback</h2>
                  
                  {recentFeedback.length === 0 ? (
                    <Card className="bg-[#1a1a1a] border-gray-800 p-12 text-center">
                      <Star className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">No feedback yet</p>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {recentFeedback.map((fb) => (
                        <Card key={fb.id} className="bg-[#1a1a1a] border-gray-800 p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-white">{fb.studentName}</h3>
                              <div className="flex gap-1 mt-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-4 h-4 ${
                                      star <= fb.rating
                                        ? 'fill-blue-500 text-blue-500'
                                        : 'text-gray-600'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <span className="text-gray-500 text-sm">{formatDate(fb.createdAt)}</span>
                          </div>
                          <p className="text-gray-400 text-sm">
                            {fb.review}
                          </p>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}