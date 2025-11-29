import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { FileText, Check, X, Plus, Shield, Download, Sparkles, ChevronLeft, Star, Users, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { View, UserRole, UserProfile } from '../App';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { requestsAPI, tutorsAPI, adminAPI } from '../utils/auth';
import { toast } from 'sonner@2.0.3';

interface RequestsProps {
  onNavigate: (view: View) => void;
  onLogout: () => void;
  userRole: UserRole;
  userProfile: UserProfile | null;
}

interface Request {
  id: string;
  studentId: string;
  tutorId: string;
  studentName?: string;
  tutorName?: string;
  subject: string;
  level: string;
  date: string;
  time: string;
  message: string;
  status: string;
  paymentMode?: string;
  paymentDetails?: {
    method: string;
    payerName?: string;
    payerNumber?: string;
    referenceNumber?: string;
    amount?: string;
  };
}

interface Tutor {
  id: string;
  name: string;
  subjects: string[];
  bio?: string;
  rating?: number;
  reviewCount?: number;
  expertise?: string[];
  availability?: string;
  matchScore?: number;
  matchReasons?: string[];
}

interface PendingTutor {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  credentials?: string;
  verificationStatus?: string;
}

const GCASH_RECEIVER_NAME = 'Peer Tutor Platform';
const GCASH_RECEIVER_NUMBER = '0917 123 4567';
const DEFAULT_PLATFORM_FEE = '250';

export function Requests({ onNavigate, onLogout, userRole, userProfile }: RequestsProps) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [pendingTutors, setPendingTutors] = useState<PendingTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isBrowseDialogOpen, setIsBrowseDialogOpen] = useState(false);
  
  // New request form
  const [selectedTutorId, setSelectedTutorId] = useState('');
  const [subject, setSubject] = useState('');
  const [level, setLevel] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [message, setMessage] = useState('');
  const paymentMode = 'gcash';
  const [gcashName, setGcashName] = useState('');
  const [gcashNumber, setGcashNumber] = useState('');
  const [gcashReference, setGcashReference] = useState('');
  const [gcashAmount, setGcashAmount] = useState(DEFAULT_PLATFORM_FEE);
  
  // AI recommendation state
  const [step, setStep] = useState<'form' | 'recommendations' | 'all-tutors'>('form');
  const [recommendations, setRecommendations] = useState<Tutor[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [allTutors, setAllTutors] = useState<Tutor[]>([]);
  
  // Browse all tutors state
  const [selectedBrowseTutor, setSelectedBrowseTutor] = useState<Tutor | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');

  const isTutor = userRole === 'tutor';
  const isAdmin = userRole === 'admin';

  useEffect(() => {
    if (isAdmin) {
      fetchPendingTutors();
    } else {
      fetchRequests();
      if (!isTutor) {
        fetchTutors();
      }
    }
  }, [isAdmin]);

  const fetchPendingTutors = async () => {
    try {
      const { tutors: tutorData } = await adminAPI.getPendingTutors();
      setPendingTutors(tutorData);
    } catch (error) {
      console.error('Error fetching pending tutors:', error);
      toast.error('Failed to load pending applications');
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const { requests: requestData } = await requestsAPI.getAll();
      setRequests(requestData);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchTutors = async () => {
    try {
      const { tutors: tutorData } = await tutorsAPI.getAll();
      setTutors(tutorData);
    } catch (error) {
      console.error('Error fetching tutors:', error);
    }
  };

  const buildPaymentDetails = () => ({
    method: paymentMode,
    payerName: gcashName.trim(),
    payerNumber: gcashNumber.trim(),
    referenceNumber: gcashReference.trim(),
    amount: gcashAmount.trim() || DEFAULT_PLATFORM_FEE,
  });

  const ensureValidPaymentDetails = () => {
    if (!gcashName.trim() || !gcashNumber.trim() || !gcashReference.trim()) {
      toast.error('Please complete the GCash payment information before submitting.');
      return null;
    }
    return buildPaymentDetails();
  };

  const renderGcashFields = () => (
    <div className="bg-[#050505] border border-blue-500/30 rounded-xl p-4 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <p className="text-white font-medium">GCash Platform Fee</p>
          <p className="text-sm text-gray-400">
            Pay via GCash to secure your booking. This fee goes to the platform maintenance.
          </p>
        </div>
        <div className="text-2xl font-semibold text-blue-400">
          ₱{gcashAmount || DEFAULT_PLATFORM_FEE}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-gray-400">Full Name on GCash</Label>
          <Input
            value={gcashName}
            onChange={(e) => setGcashName(e.target.value)}
            placeholder="Juan Dela Cruz"
            className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
            required
          />
        </div>
        <div>
          <Label className="text-gray-400">GCash Mobile Number</Label>
          <Input
            value={gcashNumber}
            onChange={(e) => setGcashNumber(e.target.value)}
            placeholder="09XX XXX XXXX"
            className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
            inputMode="numeric"
            required
          />
        </div>
        <div>
          <Label className="text-gray-400">GCash Reference Number</Label>
          <Input
            value={gcashReference}
            onChange={(e) => setGcashReference(e.target.value)}
            placeholder="e.g., 1A2B3C4D5E"
            className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
            required
          />
        </div>
        <div>
          <Label className="text-gray-400">Amount Paid (₱)</Label>
          <Input
            type="number"
            min="1"
            value={gcashAmount}
            onChange={(e) => setGcashAmount(e.target.value)}
            className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
          />
        </div>
      </div>

      <div className="text-xs text-blue-200 bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
        Send payment to <span className="font-semibold text-white">{GCASH_RECEIVER_NAME}</span> via GCash
        (<span className="font-mono text-white">{GCASH_RECEIVER_NUMBER}</span>). Keep the reference number handy; tutors
        and admins can verify it before confirming the session.
      </div>
    </div>
  );

  const handleVerifyTutor = async (userId: string, status: 'approved' | 'rejected') => {
    try {
      await adminAPI.verifyTutor(userId, status);
      toast.success(`Tutor ${status === 'approved' ? 'approved' : 'rejected'} successfully`);
      fetchPendingTutors();
    } catch (error) {
      console.error('Error verifying tutor:', error);
      toast.error('Failed to verify tutor');
    }
  };

  const handleUpdateStatus = async (requestId: string, status: 'accepted' | 'declined') => {
    try {
      await requestsAPI.updateStatus(requestId, status);
      toast.success(`Request ${status}`);
      fetchRequests();
    } catch (error) {
      console.error('Error updating request:', error);
      toast.error('Failed to update request');
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const paymentDetails = ensureValidPaymentDetails();
    if (!paymentDetails) return;

    try {
      await requestsAPI.create(selectedTutorId, subject, level, date, time, message, paymentMode, paymentDetails);
      toast.success('Request sent successfully!');
      setIsDialogOpen(false);
      
      // Reset form
      resetForm();
      
      fetchRequests();
    } catch (error) {
      console.error('Error creating request:', error);
      toast.error('Failed to send request');
    }
  };

  const resetForm = () => {
    setSelectedTutorId('');
    setSubject('');
    setLevel('');
    setDate('');
    setTime('');
    setMessage('');
    setGcashName('');
    setGcashNumber('');
    setGcashReference('');
    setGcashAmount(DEFAULT_PLATFORM_FEE);
    setStep('form');
    setRecommendations([]);
    setAiAnalysis('');
    setAllTutors([]);
  };

  const handleGetRecommendations = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Get AI recommendations
      const { recommendations: recs, aiAnalysis: analysis } = await tutorsAPI.getRecommendations(subject, level, message);
      setRecommendations(recs);
      setAiAnalysis(analysis);
      
      // Also get all tutors for the subject
      const { tutors: allTutorsData } = await tutorsAPI.getAll();
      const filtered = allTutorsData.filter(t => 
        t.subjects.some(s => s.toLowerCase().includes(subject.toLowerCase()) || subject.toLowerCase().includes(s.toLowerCase()))
      );
      setAllTutors(filtered);
      
      setStep('recommendations');
    } catch (error) {
      console.error('Error getting recommendations:', error);
      toast.error('Failed to get recommendations');
    }
  };

  const handleSelectTutor = async (tutorId: string) => {
    const paymentDetails = ensureValidPaymentDetails();
    if (!paymentDetails) return;

    try {
      await requestsAPI.create(tutorId, subject, level, date, time, message, paymentMode, paymentDetails);
      toast.success('Request sent successfully!');
      setIsDialogOpen(false);
      resetForm();
      fetchRequests();
    } catch (error) {
      console.error('Error creating request:', error);
      toast.error('Failed to send request');
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  // Admin view - Pending Applications
  if (isAdmin) {
    return (
      <div className="flex min-h-screen">
        <Sidebar 
          currentView="requests" 
          onNavigate={onNavigate}
          onLogout={onLogout}
          icon={<Shield className="w-8 h-8 text-blue-500" />}
        />
        
        <div className="flex-1 ml-64 bg-background p-8 overflow-y-auto h-screen">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-foreground mb-2">Pending Applications</h1>
                <p className="text-muted-foreground text-sm">Review and approve tutor applications</p>
              </div>
            </div>
            
            {loading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading applications...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingTutors.length === 0 ? (
                  <Card className="bg-card border-border p-12 text-center">
                    <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">No pending applications</p>
                    <p className="text-muted-foreground text-sm">All tutor applications have been reviewed</p>
                  </Card>
                ) : (
                  pendingTutors.map((tutor) => (
                    <Card key={tutor.id} className="bg-card border-border p-6">
                      <div className="flex items-start gap-6">
                        <Avatar className="w-16 h-16">
                          <AvatarFallback className="bg-blue-600 text-white text-xl">
                            {getInitials(tutor.name)}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="text-foreground mb-1">{tutor.name}</h3>
                              <p className="text-muted-foreground text-sm mb-1">{tutor.email}</p>
                              <p className="text-muted-foreground text-xs">
                                Applied: {new Date(tutor.createdAt).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'long', 
                                  day: 'numeric' 
                                })}
                              </p>
                            </div>
                          </div>
                          
                          {tutor.credentials && (
                            <div className="bg-muted border border-border rounded-lg p-4 mb-4">
                              <div className="flex items-center justify-between mb-3">
                                <p className="text-foreground text-sm flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-blue-500" />
                                  Submitted Credentials
                                </p>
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
                                    className="w-full h-96 border border-border rounded bg-white"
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
                                <p className="text-muted-foreground text-sm">{tutor.credentials}</p>
                              )}
                            </div>
                          )}
                          
                          <div className="flex gap-3">
                            <Button
                              onClick={() => handleVerifyTutor(tutor.id, 'approved')}
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              <Check className="w-4 h-4 mr-2" />
                              Approve Application
                            </Button>
                            <Button
                              onClick={() => handleVerifyTutor(tutor.id, 'rejected')}
                              variant="outline"
                              className="bg-transparent border-red-600 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <X className="w-4 h-4 mr-2" />
                              Reject Application
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Regular view for tutors and learners
  return (
    <div className="flex min-h-screen">
      <Sidebar 
        currentView="requests" 
        onNavigate={onNavigate}
        icon={<FileText className="w-8 h-8 text-blue-500" />}
      />
      
      <div className="flex-1 ml-64 bg-background p-8 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-white">
              {isTutor ? 'Tutoring Requests' : 'My Requests'}
            </h1>
            
            {!isTutor && (
              <div className="flex gap-3">
                {/* AI Recommendation Dialog */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                      <Sparkles className="w-4 h-4 mr-2" />
                      AI Recommendation
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#1a1a1a] border-gray-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-white">
                        {step === 'form' && 'Request a Tutoring Session'}
                        {step === 'recommendations' && 'AI Recommended Tutors'}
                        {step === 'all-tutors' && `All ${subject} Tutors`}
                      </DialogTitle>
                      {step === 'form' && (
                        <p className="text-sm text-gray-400 mt-2">Our AI will analyze your request and recommend the best tutors for your needs</p>
                      )}
                    </DialogHeader>
                    
                    {/* Step 1: Form */}
                    {step === 'form' && (
                      <form onSubmit={handleGetRecommendations} className="space-y-4">
                        <div>
                          <Label htmlFor="subject" className="text-gray-400">Subject</Label>
                          <Input
                            id="subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
                            placeholder="e.g., Calculus, Organic Chemistry, British Literature"
                            required
                          />
                        </div>

                        <div>
                          <Label htmlFor="level" className="text-gray-400">Level</Label>
                          <Select value={level} onValueChange={setLevel} required>
                            <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white mt-1">
                              <SelectValue placeholder="Choose level" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1a1a1a] border-gray-800">
                              <SelectItem value="Undergraduate" className="text-white">Undergraduate</SelectItem>
                              <SelectItem value="Graduate" className="text-white">Graduate</SelectItem>
                              <SelectItem value="Postgraduate" className="text-white">Postgraduate</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="date" className="text-gray-400">Date</Label>
                            <Input
                              id="date"
                              type="date"
                              value={date}
                              onChange={(e) => setDate(e.target.value)}
                              className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="time" className="text-gray-400">Time</Label>
                            <Input
                              id="time"
                              type="time"
                              value={time}
                              onChange={(e) => setTime(e.target.value)}
                              className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="message" className="text-gray-400">Describe Your Needs</Label>
                          <Textarea
                            id="message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
                            placeholder="Tell us what topics you need help with, your learning goals, and any specific challenges you're facing..."
                            rows={4}
                            required
                          />
                        </div>

                        {renderGcashFields()}

                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                          <Sparkles className="w-4 h-4 mr-2" />
                          Get AI Recommendations
                        </Button>
                      </form>
                    )}
                    
                    {/* Step 2: AI Recommendations */}
                    {step === 'recommendations' && (
                      <div className="space-y-4">
                        <div className="flex items-start gap-2 bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                          <Sparkles className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-blue-200">{aiAnalysis}</p>
                        </div>
                        
                        <div className="space-y-3">
                          {recommendations.map((tutor, index) => (
                            <Card key={tutor.id} className="bg-[#0a0a0a] border-gray-800 p-4 hover:border-blue-500/50 transition-colors">
                              <div className="flex items-start gap-4">
                                <Avatar className="w-14 h-14">
                                  <AvatarFallback className="bg-blue-600 text-white">
                                    {getInitials(tutor.name)}
                                  </AvatarFallback>
                                </Avatar>
                                
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2 mb-2">
                                    <div>
                                      <h3 className="text-white flex items-center gap-2">
                                        {tutor.name}
                                        {index === 0 && <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded">Best Match</span>}
                                      </h3>
                                      <div className="flex items-center gap-2 mt-1">
                                        <div className="flex items-center gap-1">
                                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                          <span className="text-sm text-gray-400">{tutor.rating}</span>
                                        </div>
                                        <span className="text-xs text-gray-500">•</span>
                                        <span className="text-sm text-gray-400">{tutor.reviewCount} reviews</span>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <p className="text-sm text-gray-400 mb-2">{tutor.bio}</p>
                                  
                                  {tutor.matchReasons && tutor.matchReasons.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mb-3">
                                      {tutor.matchReasons.map((reason, i) => (
                                        <span key={i} className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">
                                          ✓ {reason}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  
                                  <Button
                                    onClick={() => handleSelectTutor(tutor.id)}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                                  >
                                    Select {tutor.name}
                                  </Button>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                        
                        <div className="flex gap-2 pt-2">
                          <Button
                            onClick={() => setStep('all-tutors')}
                            variant="outline"
                            className="flex-1 bg-transparent border-gray-700 text-white hover:bg-gray-800"
                          >
                            <Users className="w-4 h-4 mr-2" />
                            See All {subject} Tutors
                          </Button>
                          <Button
                            onClick={() => setStep('form')}
                            variant="outline"
                            className="bg-transparent border-gray-700 text-white hover:bg-gray-800"
                          >
                            <ChevronLeft className="w-4 h-4 mr-2" />
                            Back
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    {/* Step 3: All Tutors */}
                    {step === 'all-tutors' && (
                      <div className="space-y-4">
                        <p className="text-sm text-gray-400">
                          Showing all tutors available for {subject}
                        </p>
                        
                        <div className="space-y-3">
                          {allTutors.length === 0 ? (
                            <p className="text-center text-gray-500 py-8">No tutors found for this subject</p>
                          ) : (
                            allTutors.map((tutor) => (
                              <Card key={tutor.id} className="bg-[#0a0a0a] border-gray-800 p-4 hover:border-blue-500/50 transition-colors">
                                <div className="flex items-start gap-4">
                                  <Avatar className="w-14 h-14">
                                    <AvatarFallback className="bg-blue-600 text-white">
                                      {getInitials(tutor.name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                      <div>
                                        <h3 className="text-white">{tutor.name}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                          <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                            <span className="text-sm text-gray-400">{tutor.rating}</span>
                                          </div>
                                          <span className="text-xs text-gray-500">•</span>
                                          <span className="text-sm text-gray-400">{tutor.reviewCount} reviews</span>
                                        </div>
                                      </div>
                                    </div>
                                    
                                    <p className="text-sm text-gray-400 mb-2">{tutor.bio}</p>
                                    
                                    <div className="flex flex-wrap gap-1 mb-3">
                                      {tutor.expertise?.slice(0, 3).map((exp, i) => (
                                        <span key={i} className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                                          {exp}
                                        </span>
                                      ))}
                                    </div>
                                    
                                    <Button
                                      onClick={() => handleSelectTutor(tutor.id)}
                                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                                    >
                                      Select {tutor.name}
                                    </Button>
                                  </div>
                                </div>
                              </Card>
                            ))
                          )}
                        </div>
                        
                        <Button
                          onClick={() => setStep('recommendations')}
                          variant="outline"
                          className="w-full bg-transparent border-gray-700 text-white hover:bg-gray-800"
                        >
                          <ChevronLeft className="w-4 h-4 mr-2" />
                          Back to Recommendations
                        </Button>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
                
                {/* Browse All Tutors Dialog */}
                <Dialog open={isBrowseDialogOpen} onOpenChange={(open) => {
                  setIsBrowseDialogOpen(open);
                  if (!open) {
                    setSelectedBrowseTutor(null);
                    setSearchQuery('');
                    setSubjectFilter('all');
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="bg-transparent border-blue-600 text-blue-500 hover:bg-blue-600/10">
                      <Users className="w-4 h-4 mr-2" />
                      Browse All Tutors
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#1a1a1a] border-gray-800 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-white">
                        {selectedBrowseTutor ? `Request Session with ${selectedBrowseTutor.name}` : 'Browse All Tutors'}
                      </DialogTitle>
                      {!selectedBrowseTutor && (
                        <p className="text-sm text-gray-400 mt-2">Explore all available tutors and request a session directly</p>
                      )}
                    </DialogHeader>
                    
                    {!selectedBrowseTutor ? (
                      <div className="space-y-4">
                        {/* Search and Filter */}
                        <div className="flex gap-3">
                          <div className="flex-1 relative">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                            <Input
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              className="bg-[#0a0a0a] border-gray-800 text-white pl-10"
                              placeholder="Search by name or subject..."
                            />
                          </div>
                          <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                            <SelectTrigger className="w-48 bg-[#0a0a0a] border-gray-800 text-white">
                              <SelectValue placeholder="Filter by subject" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1a1a1a] border-gray-800">
                              <SelectItem value="all" className="text-white">All Subjects</SelectItem>
                              <SelectItem value="Mathematics" className="text-white">Mathematics</SelectItem>
                              <SelectItem value="Physics" className="text-white">Physics</SelectItem>
                              <SelectItem value="Chemistry" className="text-white">Chemistry</SelectItem>
                              <SelectItem value="Biology" className="text-white">Biology</SelectItem>
                              <SelectItem value="Computer Science" className="text-white">Computer Science</SelectItem>
                              <SelectItem value="Economics" className="text-white">Economics</SelectItem>
                              <SelectItem value="Literature" className="text-white">Literature</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        {/* Tutors Grid */}
                        <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                          {tutors
                            .filter(tutor => {
                              const matchesSearch = searchQuery === '' || 
                                tutor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                tutor.subjects.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
                              const matchesSubject = subjectFilter === 'all' || tutor.subjects.includes(subjectFilter);
                              return matchesSearch && matchesSubject;
                            })
                            .map((tutor) => (
                              <Card key={tutor.id} className="bg-[#0a0a0a] border-gray-800 p-4 hover:border-blue-500/50 transition-colors cursor-pointer">
                                <div className="flex items-start gap-4">
                                  <Avatar className="w-16 h-16">
                                    <AvatarFallback className="bg-blue-600 text-white">
                                      {getInitials(tutor.name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                      <div>
                                        <h3 className="text-white">{tutor.name}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                          <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                            <span className="text-sm text-gray-400">{tutor.rating || 4.5}</span>
                                          </div>
                                          <span className="text-xs text-gray-500">•</span>
                                          <span className="text-sm text-gray-400">{tutor.reviewCount || 0} reviews</span>
                                        </div>
                                      </div>
                                    </div>
                                    
                                    <p className="text-sm text-gray-400 mb-2 line-clamp-2">{tutor.bio || 'Experienced tutor'}</p>
                                    
                                    <div className="flex flex-wrap gap-1 mb-3">
                                      {tutor.subjects.slice(0, 4).map((subj, i) => (
                                        <span key={i} className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                                          {subj}
                                        </span>
                                      ))}
                                      {tutor.subjects.length > 4 && (
                                        <span className="text-xs text-gray-500">+{tutor.subjects.length - 4} more</span>
                                      )}
                                    </div>
                                    
                                    <Button
                                      onClick={() => setSelectedBrowseTutor(tutor)}
                                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                                    >
                                      Request Session
                                    </Button>
                                  </div>
                                </div>
                              </Card>
                            ))
                          }
                        </div>
                      </div>
                    ) : (
                      /* Request Form for Selected Tutor */
                      <form onSubmit={async (e) => {
                        e.preventDefault();
                        const paymentDetails = ensureValidPaymentDetails();
                        if (!paymentDetails) return;

                        try {
                          await requestsAPI.create(
                            selectedBrowseTutor.id,
                            subject,
                            level,
                            date,
                            time,
                            message,
                            paymentMode,
                            paymentDetails
                          );
                          toast.success(`Request sent to ${selectedBrowseTutor.name} successfully!`);
                          setIsBrowseDialogOpen(false);
                          setSelectedBrowseTutor(null);
                          setSubject('');
                          setLevel('');
                          setDate('');
                          setTime('');
                          setMessage('');
                          setGcashName('');
                          setGcashNumber('');
                          setGcashReference('');
                          setGcashAmount(DEFAULT_PLATFORM_FEE);
                          fetchRequests();
                        } catch (error) {
                          console.error('Error creating request:', error);
                          toast.error('Failed to send request');
                        }
                      }} className="space-y-4">
                        {/* Selected Tutor Info */}
                        <Card className="bg-[#0a0a0a] border-blue-500/30 p-4">
                          <div className="flex items-start gap-4">
                            <Avatar className="w-14 h-14">
                              <AvatarFallback className="bg-blue-600 text-white">
                                {getInitials(selectedBrowseTutor.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h3 className="text-white">{selectedBrowseTutor.name}</h3>
                              <div className="flex items-center gap-2 mt-1">
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                  <span className="text-sm text-gray-400">{selectedBrowseTutor.rating || 4.5}</span>
                                </div>
                                <span className="text-xs text-gray-500">•</span>
                                <span className="text-sm text-gray-400">{selectedBrowseTutor.reviewCount || 0} reviews</span>
                              </div>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {selectedBrowseTutor.subjects.slice(0, 3).map((subj, i) => (
                                  <span key={i} className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                                    {subj}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </Card>
                        
                        <div>
                          <Label htmlFor="browse-subject" className="text-gray-400">Subject</Label>
                          <Select value={subject} onValueChange={setSubject} required>
                            <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white mt-1">
                              <SelectValue placeholder="Choose subject" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1a1a1a] border-gray-800">
                              {selectedBrowseTutor.subjects.map((subj) => (
                                <SelectItem key={subj} value={subj} className="text-white">{subj}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="browse-level" className="text-gray-400">Level</Label>
                          <Select value={level} onValueChange={setLevel} required>
                            <SelectTrigger className="bg-[#0a0a0a] border-gray-800 text-white mt-1">
                              <SelectValue placeholder="Choose level" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#1a1a1a] border-gray-800">
                              <SelectItem value="Undergraduate" className="text-white">Undergraduate</SelectItem>
                              <SelectItem value="Graduate" className="text-white">Graduate</SelectItem>
                              <SelectItem value="Postgraduate" className="text-white">Postgraduate</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="browse-date" className="text-gray-400">Date</Label>
                            <Input
                              id="browse-date"
                              type="date"
                              value={date}
                              onChange={(e) => setDate(e.target.value)}
                              className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="browse-time" className="text-gray-400">Time</Label>
                            <Input
                              id="browse-time"
                              type="time"
                              value={time}
                              onChange={(e) => setTime(e.target.value)}
                              className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="browse-message" className="text-gray-400">Message</Label>
                          <Textarea
                            id="browse-message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="bg-[#0a0a0a] border-gray-800 text-white mt-1"
                            placeholder="Describe what you need help with..."
                            rows={3}
                            required
                          />
                        </div>

                        {renderGcashFields()}

                        <div className="flex gap-2 pt-2">
                          <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                            Send Request
                          </Button>
                          <Button
                            type="button"
                            onClick={() => setSelectedBrowseTutor(null)}
                            variant="outline"
                            className="bg-transparent border-gray-700 text-white hover:bg-gray-800"
                          >
                            <ChevronLeft className="w-4 h-4 mr-2" />
                            Back
                          </Button>
                        </div>
                      </form>
                    )}
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </div>
          
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-400">Loading requests...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.length === 0 ? (
                <Card className="bg-[#1a1a1a] border-gray-800 p-12 text-center">
                  <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 mb-4">No requests at the moment</p>
                  {!isTutor && (
                    <Button 
                      onClick={() => setIsDialogOpen(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Create Your First Request
                    </Button>
                  )}
                </Card>
              ) : (
                requests.map((request) => (
                  <Card key={request.id} className="bg-[#1a1a1a] border-gray-800 p-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-blue-600 text-white">
                          {getInitials(isTutor ? request.studentName || 'U' : request.tutorName || 'U')}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-white">
                              {isTutor ? request.studentName : request.tutorName}
                            </h3>
                            <p className="text-gray-400 text-sm">
                              {request.subject} • {request.level}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-gray-400 text-sm">{request.date}</p>
                            <p className="text-gray-500 text-sm">{request.time}</p>
                          </div>
                        </div>
                        
                        <p className="text-gray-300 text-sm mb-4">
                          "{request.message}"
                        </p>

                        {request.paymentDetails?.method === 'gcash' && (
                          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 text-sm text-blue-100 mb-4">
                            <div className="flex flex-wrap gap-4">
                              <div>
                                <p className="text-xs text-blue-200 uppercase tracking-wide">GCash Reference</p>
                                <p className="font-semibold text-white">{request.paymentDetails.referenceNumber}</p>
                              </div>
                              <div>
                                <p className="text-xs text-blue-200 uppercase tracking-wide">Paid By</p>
                                <p className="font-semibold text-white">{request.paymentDetails.payerName}</p>
                              </div>
                              <div>
                                <p className="text-xs text-blue-200 uppercase tracking-wide">Amount</p>
                                <p className="font-semibold text-white">₱{request.paymentDetails.amount || DEFAULT_PLATFORM_FEE}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs ${
                              request.status === 'accepted'
                                ? 'bg-green-500/20 text-green-400'
                                : request.status === 'declined'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-yellow-500/20 text-yellow-400'
                            }`}
                          >
                            {request.status}
                          </span>

                          {isTutor && request.status === 'pending' && (
                            <div className="flex gap-2 ml-auto">
                              <Button 
                                onClick={() => handleUpdateStatus(request.id, 'accepted')}
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Accept
                              </Button>
                              <Button 
                                onClick={() => handleUpdateStatus(request.id, 'declined')}
                                variant="outline"
                                className="bg-transparent border-gray-700 text-white hover:bg-gray-800"
                              >
                                <X className="w-4 h-4 mr-1" />
                                Decline
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}