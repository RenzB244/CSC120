// Pure client-side auth - no backend needed
import { toast } from 'sonner@2.0.3';

const DEMO_USERS = {
  'admin@tutoring.com': {
    password: 'Admin@12345',
    profile: {
      id: 'admin-id',
      email: 'admin@tutoring.com',
      name: 'Admin',
      role: 'admin' as const
    }
  },
  'tutor@demo.com': {
    password: 'Demo@123',
    profile: {
      id: 'tutor-demo-id',
      email: 'tutor@demo.com',
      name: 'Demo Tutor',
      role: 'tutor' as const,
      verificationStatus: 'approved' as const,
      subjects: ['Mathematics', 'Physics', 'Chemistry'],
      bio: 'Demo tutor account for testing purposes.'
    }
  },
  'learner@demo.com': {
    password: 'Demo@123',
    profile: {
      id: 'learner-demo-id',
      email: 'learner@demo.com',
      name: 'Demo Learner',
      role: 'learner' as const
    }
  }
};

const SESSION_STORAGE_KEY = 'tutoring_sessions';
const FEEDBACK_STORAGE_KEY = 'tutoring_feedback';

const safeParseArray = (value: string | null) => {
  try {
    return value ? JSON.parse(value) : [];
  } catch (error) {
    console.error('Failed to parse stored data:', error);
    return [];
  }
};

const getStoredSessions = () => safeParseArray(localStorage.getItem(SESSION_STORAGE_KEY));
const saveStoredSessions = (sessions: any[]) => localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessions));
const getStoredRequests = () => safeParseArray(localStorage.getItem('tutoring_requests'));

interface PaymentDetailsPayload {
  method: string;
  payerName?: string;
  payerNumber?: string;
  referenceNumber?: string;
  amount?: string;
}

interface PlatformPaymentInput {
  method: string;
  payerName: string;
  payerNumber: string;
  referenceNumber: string;
  amount: string;
}

type PlatformPaymentDetails = PlatformPaymentInput & { createdAt: string };

const generateMeetingLink = (request: any) => {
  if (request?.meetingLink) return request.meetingLink;
  const sanitizedSubject = (request?.subject || 'session')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 12);
  const suffix = request?.id?.slice(-4) || Math.random().toString(36).substring(2, 6);
  return `https://meet.google.com/${sanitizedSubject}-${suffix}`;
};

const mergeSessionsWithFallback = (primary: any[], fallback: any[]) => {
  const seen = new Set(primary.map((session) => session.id));
  return [
    ...primary,
    ...fallback.filter((session) => !seen.has(session.id)),
  ];
};

const buildDemoLearnerSessions = (currentUser: any) => [
  {
    id: 'session-demo-learner-1',
    studentId: currentUser.id,
    tutorId: 'tutor-1',
    studentName: currentUser.name,
    tutorName: 'John Smith',
    subject: 'Calculus I',
    date: '2025-12-06',
    time: '14:00',
    duration: '60 minutes',
    status: 'scheduled',
    meetingLink: 'https://meet.example.com/calc-session-1',
  },
  {
    id: 'session-demo-learner-2',
    studentId: currentUser.id,
    tutorId: 'tutor-2',
    studentName: currentUser.name,
    tutorName: 'Sarah Johnson',
    subject: 'English Literature',
    date: '2025-12-08',
    time: '16:00',
    duration: '90 minutes',
    status: 'scheduled',
    meetingLink: 'https://meet.example.com/lit-session-2',
  },
  {
    id: 'session-demo-learner-3',
    studentId: currentUser.id,
    tutorId: 'tutor-1',
    studentName: currentUser.name,
    tutorName: 'John Smith',
    subject: 'Physics',
    date: '2025-11-25',
    time: '10:00',
    duration: '60 minutes',
    status: 'completed',
    meetingLink: 'https://meet.example.com/phys-session-3',
  },
  {
    id: 'session-demo-learner-4',
    studentId: currentUser.id,
    tutorId: 'tutor-3',
    studentName: currentUser.name,
    tutorName: 'David Lee',
    subject: 'Chemistry',
    date: '2025-11-20',
    time: '13:00',
    duration: '60 minutes',
    status: 'completed',
    meetingLink: 'https://meet.example.com/chem-session-4',
  },
];

const buildDemoTutorSessions = (currentUser: any) => [
  {
    id: 'session-demo-tutor-1',
    studentId: 'learner-1',
    tutorId: currentUser.id,
    studentName: 'Emma Wilson',
    tutorName: currentUser.name,
    subject: 'Mathematics',
    date: '2025-12-05',
    time: '15:00',
    duration: '60 minutes',
    status: 'scheduled',
    meetingLink: 'https://meet.example.com/math-session-5',
  },
  {
    id: 'session-demo-tutor-2',
    studentId: 'learner-2',
    tutorId: currentUser.id,
    studentName: 'James Martinez',
    tutorName: currentUser.name,
    subject: 'Physics',
    date: '2025-12-07',
    time: '13:00',
    duration: '90 minutes',
    status: 'scheduled',
    meetingLink: 'https://meet.example.com/phys-session-6',
  },
  {
    id: 'session-demo-tutor-3',
    studentId: 'learner-3',
    tutorId: currentUser.id,
    studentName: 'Sophia Chen',
    tutorName: currentUser.name,
    subject: 'Calculus II',
    date: '2025-12-09',
    time: '11:00',
    duration: '60 minutes',
    status: 'scheduled',
    meetingLink: 'https://meet.example.com/calc2-session-7',
  },
  {
    id: 'session-demo-tutor-4',
    studentId: 'learner-4',
    tutorId: currentUser.id,
    studentName: 'Michael Brown',
    tutorName: currentUser.name,
    subject: 'Statistics',
    date: '2025-11-28',
    time: '14:00',
    duration: '60 minutes',
    status: 'completed',
    meetingLink: 'https://meet.example.com/stats-session-8',
  },
  {
    id: 'session-demo-tutor-5',
    studentId: 'learner-1',
    tutorId: currentUser.id,
    studentName: 'Emma Wilson',
    tutorName: currentUser.name,
    subject: 'Algebra',
    date: '2025-11-22',
    time: '16:00',
    duration: '60 minutes',
    status: 'completed',
    meetingLink: 'https://meet.example.com/alg-session-9',
  },
];

const normalizeStoredSession = (session: any) => ({
  ...session,
  status: session.status || 'scheduled',
  studentName: session.studentName || 'Learner',
  tutorName: session.tutorName || 'Tutor',
});

const filterSessionsForUser = (sessions: any[], currentUser: any) => {
  if (!currentUser) return [];
  if (currentUser.role === 'learner') {
    return sessions.filter((session) => session.studentId === currentUser.id);
  }
  if (currentUser.role === 'tutor') {
    return sessions.filter((session) => session.tutorId === currentUser.id);
  }
  return sessions;
};

const patchStoredSession = (sessionId: string, updates: Record<string, any>) => {
  if (!sessionId) return false;
  const sessions = getStoredSessions();
  let didUpdate = false;

  const updatedSessions = sessions.map((session: any) => {
    if (session.id === sessionId) {
      didUpdate = true;
      return { ...session, ...updates };
    }
    return session;
  });

  if (didUpdate) {
    saveStoredSessions(updatedSessions);
  }

  return didUpdate;
};

const markSessionCompleted = (sessionId: string) => {
  patchStoredSession(sessionId, { status: 'completed' });
};

const syncSessionsFromRequests = () => {
  const requests = getStoredRequests();
  if (requests.length === 0) {
    return getStoredSessions();
  }

  const sessions = getStoredSessions();
  let changed = false;

  requests.forEach((request: any) => {
    if (!request?.studentId || !request?.tutorId) {
      return;
    }

    const existingIndex = sessions.findIndex((session: any) => session.requestId === request.id);
    const shouldHaveSession = request.status === 'accepted';

    if (shouldHaveSession) {
      const sessionPayload = {
        id: `session-${request.id}`,
        requestId: request.id,
        studentId: request.studentId,
        tutorId: request.tutorId,
        studentName: request.studentName,
        tutorName: request.tutorName || 'Assigned Tutor',
        subject: request.subject,
        date: request.date,
        time: request.time,
        status: 'scheduled',
        meetingLink: generateMeetingLink(request),
        createdAt: request.createdAt || new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        sessions[existingIndex] = { ...sessions[existingIndex], ...sessionPayload };
      } else {
        sessions.push(sessionPayload);
      }
      changed = true;
    } else if (existingIndex >= 0) {
      if (sessions[existingIndex].status !== 'cancelled') {
        sessions[existingIndex] = { ...sessions[existingIndex], status: 'cancelled' };
        changed = true;
      }
    }
  });

  if (changed) {
    saveStoredSessions(sessions);
  }

  return sessions;
};

const getDemoFeedbackForTutor = (tutorId: string) => {
  const demoFeedback: Record<string, any[]> = {
    'tutor-1': [
      {
        id: 'feedback-demo-1',
        tutorId,
        studentName: 'Emily Brown',
        rating: 5,
        review: 'Dr. Smith explained calculus concepts clearly and patiently.',
        createdAt: '2025-11-20T10:00:00Z',
      },
    ],
    'tutor-2': [
      {
        id: 'feedback-demo-2',
        tutorId,
        studentName: 'Liam Martinez',
        rating: 4,
        review: 'Great insights on literature analysis. Would book again.',
        createdAt: '2025-11-21T14:30:00Z',
      },
    ],
  };

  return demoFeedback[tutorId] || [];
};

const mergeFeedbackLists = (primary: any[], fallback: any[]) => {
  const seen = new Set(primary.map((item) => item.id));
  return [
    ...primary,
    ...fallback.filter((item) => !seen.has(item.id)),
  ];
};

const upsertSessionFromRequest = (request: any) => {
  if (!request?.studentId || !request?.tutorId) {
    return null;
  }

  const sessions = getStoredSessions();
  const sessionPayload = {
    id: `session-${request.id}`,
    requestId: request.id,
    studentId: request.studentId,
    tutorId: request.tutorId,
    studentName: request.studentName,
    tutorName: request.tutorName || 'Assigned Tutor',
    subject: request.subject,
    date: request.date,
    time: request.time,
    status: 'scheduled',
    meetingLink: generateMeetingLink(request),
    createdAt: new Date().toISOString()
  };

  const existingIndex = sessions.findIndex((session: any) => session.requestId === request.id);
  if (existingIndex >= 0) {
    sessions[existingIndex] = { ...sessions[existingIndex], ...sessionPayload };
  } else {
    sessions.push(sessionPayload);
  }

  saveStoredSessions(sessions);
  return sessionPayload;
};

const updateSessionStatusFromRequest = (requestId: string, status: 'accepted' | 'declined') => {
  const sessions = getStoredSessions();
  const statusValue = status === 'accepted' ? 'scheduled' : 'cancelled';
  let didUpdate = false;

  const updatedSessions = sessions.map((session: any) => {
    if (session.requestId === requestId) {
      didUpdate = true;
      return { ...session, status: statusValue };
    }
    return session;
  });

  if (didUpdate) {
    saveStoredSessions(updatedSessions);
  }
};

const getStoredFeedback = () => safeParseArray(localStorage.getItem(FEEDBACK_STORAGE_KEY));
const saveStoredFeedback = (feedback: any[]) => localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(feedback));

// Get current user from localStorage
const getCurrentUser = () => {
  const demoUser = localStorage.getItem('demo_user');
  if (demoUser) {
    return JSON.parse(demoUser);
  }
  return null;
};

export function clearAllAuthData() {
  localStorage.removeItem('demo_user');
}

export const authAPI = {
  signUp: async (
    email: string,
    password: string,
    name: string,
    role: 'tutor' | 'learner',
    credentials?: string,
    platformPayment?: PlatformPaymentInput
  ) => {
    const platformPaymentRecord = platformPayment
      ? {
          ...platformPayment,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        }
      : undefined;

    const demoUser = {
      id: `demo-${Date.now()}`,
      email,
      name,
      role,
      verificationStatus: role === 'tutor' ? 'pending' as const : undefined,
      credentials,
      subjects: role === 'tutor' ? ['General Tutoring'] : undefined,
      bio: role === 'tutor' ? 'Experienced tutor ready to help students succeed.' : undefined,
      createdAt: new Date().toISOString().split('T')[0], // Add creation date
      platformPayment: platformPaymentRecord,
    };
    
    localStorage.setItem(`demo_user_${email}`, JSON.stringify({ password, profile: demoUser }));
    return { user: demoUser };
  },

  signIn: async (email: string, password: string) => {
    clearAllAuthData();
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const demoUser = DEMO_USERS[email as keyof typeof DEMO_USERS];
    if (demoUser && demoUser.password === password) {
      localStorage.setItem('demo_user', JSON.stringify(demoUser.profile));
      return {
        session: { access_token: 'demo-token' },
        user: demoUser.profile
      };
    }
    
    const localUser = localStorage.getItem(`demo_user_${email}`);
    if (localUser) {
      const userData = JSON.parse(localUser);
      if (userData.password === password) {
        localStorage.setItem('demo_user', JSON.stringify(userData.profile));
        return {
          session: { access_token: 'demo-token' },
          user: userData.profile
        };
      }
    }
    
    throw new Error('Invalid email or password');
  },

  signOut: async () => {
    localStorage.removeItem('demo_user');
  },

  getSession: async () => {
    const demoUser = localStorage.getItem('demo_user');
    if (demoUser) {
      return { access_token: 'demo-token' };
    }
    return null;
  },

  getProfile: async () => {
    const demoUser = localStorage.getItem('demo_user');
    if (demoUser) {
      return { profile: JSON.parse(demoUser) };
    }
    throw new Error('Not authenticated');
  },
};

export const tutorsAPI = {
  getAll: async () => {
    const allTutors: any[] = [];
    
    // Add hardcoded demo tutors
    const demoTutors = [
      {
        id: 'tutor-1',
        name: 'Dr. John Smith',
        email: 'john@example.com',
        subjects: ['Mathematics', 'Calculus', 'Linear Algebra', 'Statistics'],
        bio: 'PhD in Mathematics with 8+ years of experience. Specializes in calculus and linear algebra for undergraduate and graduate students.',
        rating: 4.9,
        reviewCount: 127,
        expertise: ['Calculus I & II', 'Multivariable Calculus', 'Linear Algebra', 'Differential Equations', 'Statistics'],
        availability: 'Weekdays 2-8 PM, Weekends flexible'
      },
      {
        id: 'tutor-2',
        name: 'Prof. Sarah Johnson',
        email: 'sarah@example.com',
        subjects: ['English', 'Literature', 'Writing', 'Literary Analysis'],
        bio: 'English Literature Professor with expertise in British and American literature. Passionate about helping students develop critical analysis skills.',
        rating: 4.8,
        reviewCount: 94,
        expertise: ['British Literature', 'American Literature', 'Poetry Analysis', 'Essay Writing', 'Research Papers'],
        availability: 'Mon-Fri 10 AM - 6 PM'
      },
      {
        id: 'tutor-3',
        name: 'Dr. David Lee',
        email: 'david@example.com',
        subjects: ['Chemistry', 'Organic Chemistry', 'Biochemistry', 'General Chemistry'],
        bio: 'Chemistry PhD specializing in organic chemistry. 6+ years helping students master complex chemical concepts and lab techniques.',
        rating: 4.9,
        reviewCount: 103,
        expertise: ['Organic Chemistry', 'Reaction Mechanisms', 'Stereochemistry', 'Biochemistry', 'Lab Techniques'],
        availability: 'Tue-Sat 12-9 PM'
      },
      {
        id: 'tutor-4',
        name: 'Dr. Emily Chen',
        email: 'emily@example.com',
        subjects: ['Physics', 'Classical Mechanics', 'Quantum Physics', 'Electromagnetism'],
        bio: 'Physics researcher with expertise in classical and modern physics. Makes complex concepts accessible through real-world applications.',
        rating: 4.7,
        reviewCount: 81,
        expertise: ['Classical Mechanics', 'Lagrangian Mechanics', 'Quantum Mechanics', 'Electromagnetism', 'Thermodynamics'],
        availability: 'Mon-Thu 1-7 PM'
      },
      {
        id: 'tutor-5',
        name: 'Prof. Michael Torres',
        email: 'michael@example.com',
        subjects: ['Computer Science', 'Programming', 'Algorithms', 'Data Structures'],
        bio: 'Software engineer turned educator with 10+ years in industry. Specializes in algorithms, data structures, and practical programming.',
        rating: 4.9,
        reviewCount: 156,
        expertise: ['Python', 'Java', 'C++', 'Algorithms', 'Data Structures', 'Object-Oriented Programming'],
        availability: 'Flexible schedule'
      }
    ];
    
    allTutors.push(...demoTutors);
    
    // Get approved tutors from localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('demo_user_')) {
        try {
          const userData = JSON.parse(localStorage.getItem(key) || '{}');
          if (userData.profile?.role === 'tutor' && userData.profile?.verificationStatus === 'approved') {
            allTutors.push({
              id: userData.profile.id,
              name: userData.profile.name,
              email: userData.profile.email,
              subjects: userData.profile.subjects || ['General Tutoring'],
              bio: userData.profile.bio || 'Experienced tutor ready to help students succeed.',
              rating: userData.profile.rating || 0,
              reviewCount: userData.profile.reviewCount || 0,
              expertise: userData.profile.expertise || userData.profile.subjects || ['General Tutoring'],
              availability: userData.profile.availability || 'Contact for availability'
            });
          }
        } catch (e) {
          console.error('Error parsing tutor data:', e);
        }
      }
    }
    
    // Also add the demo tutor account
    const demoTutorUser = DEMO_USERS['tutor@demo.com'];
    if (demoTutorUser && demoTutorUser.profile.verificationStatus === 'approved') {
      const existingTutor = allTutors.find(t => t.id === demoTutorUser.profile.id);
      if (!existingTutor) {
        allTutors.push({
          id: demoTutorUser.profile.id,
          name: demoTutorUser.profile.name,
          email: demoTutorUser.profile.email,
          subjects: ['Mathematics', 'Physics', 'Chemistry'],
          bio: 'Demo tutor account for testing purposes.',
          rating: 4.5,
          reviewCount: 42,
          expertise: ['Mathematics', 'Physics', 'Chemistry'],
          availability: 'Flexible schedule'
        });
      }
    }
    
    return { tutors: allTutors };
  },

  // AI-powered tutor recommendation
  getRecommendations: async (subject: string, level: string, message: string) => {
    const { tutors } = await tutorsAPI.getAll();
    
    // Simulate AI analysis with intelligent keyword matching
    const subjectLower = subject.toLowerCase();
    const messageLower = message.toLowerCase();
    
    // Score each tutor based on relevance
    const scoredTutors = tutors.map(tutor => {
      let score = 0;
      
      // Check subject match
      const matchedSubjects = tutor.subjects.filter(s => 
        subjectLower.includes(s.toLowerCase()) || s.toLowerCase().includes(subjectLower)
      );
      score += matchedSubjects.length * 30;
      
      // Check expertise match
      const matchedExpertise = tutor.expertise.filter(e => 
        messageLower.includes(e.toLowerCase()) || subjectLower.includes(e.toLowerCase())
      );
      score += matchedExpertise.length * 20;
      
      // Boost score based on rating
      score += tutor.rating * 5;
      
      // Boost score based on review count (experience indicator)
      score += Math.min(tutor.reviewCount / 10, 10);
      
      return {
        ...tutor,
        matchScore: score,
        matchReasons: [
          ...matchedSubjects.map(s => `Expert in ${s}`),
          ...matchedExpertise.map(e => `Specializes in ${e}`),
          tutor.rating >= 4.8 ? 'Highly rated by students' : null,
          tutor.reviewCount > 100 ? 'Extensive teaching experience' : null
        ].filter(Boolean)
      };
    });
    
    // Sort by match score and return top 3
    const recommendations = scoredTutors
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 3);
    
    return {
      recommendations,
      aiAnalysis: `Based on your request for ${subject} at ${level} level, I've analyzed ${tutors.length} available tutors and found ${recommendations.length} excellent matches for your needs.`
    };
  },

  updateProfile: async (subjects: string[], bio: string) => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Not authenticated');
    }
    if (currentUser.role !== 'tutor') {
      throw new Error('Only tutors can update profiles');
    }

    const sanitizedSubjects = subjects
      .map(subject => subject.trim())
      .filter(Boolean);

    const updatedSubjects = sanitizedSubjects.length > 0 ? sanitizedSubjects : ['General Tutoring'];
    const updatedBio = bio?.trim() || 'Experienced tutor ready to help students succeed.';

    const updatedProfile = {
      ...currentUser,
      subjects: updatedSubjects,
      bio: updatedBio
    };

    localStorage.setItem('demo_user', JSON.stringify(updatedProfile));

    if (updatedProfile.email) {
      const storageKey = `demo_user_${updatedProfile.email}`;
      const storedData = localStorage.getItem(storageKey);
      if (storedData) {
        const parsed = JSON.parse(storedData);
        localStorage.setItem(storageKey, JSON.stringify({ ...parsed, profile: updatedProfile }));
      } else {
        const fallbackPassword = DEMO_USERS[updatedProfile.email as keyof typeof DEMO_USERS]?.password || '';
        if (fallbackPassword) {
          localStorage.setItem(storageKey, JSON.stringify({ password: fallbackPassword, profile: updatedProfile }));
        }
      }

      const demoUser = DEMO_USERS[updatedProfile.email as keyof typeof DEMO_USERS];
      if (demoUser) {
        demoUser.profile = {
          ...demoUser.profile,
          subjects: updatedSubjects,
          bio: updatedBio
        };
      }
    }

    return { profile: updatedProfile };
  },
};

export const requestsAPI = {
  create: async (
    tutorId: string,
    subject: string,
    level: string,
    date: string,
    time: string,
    message: string,
    paymentMode: string,
    paymentDetails?: PaymentDetailsPayload
  ) => {
    const currentUser = getCurrentUser();
    if (!currentUser) throw new Error('Not authenticated');
    
    const requestId = `req-${Date.now()}`;
    
    // Get tutor info
    const { tutors } = await tutorsAPI.getAll();
    const tutor = tutors.find(t => t.id === tutorId);
    
    const request = {
      id: requestId,
      studentId: currentUser.id,
      tutorId,
      studentName: currentUser.name,
      tutorName: tutor?.name || 'Unknown Tutor',
      subject,
      level,
      date,
      time,
      message,
      paymentMode,
      paymentDetails,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    
    // Store in localStorage
    const existingRequests = JSON.parse(localStorage.getItem('tutoring_requests') || '[]');
    existingRequests.push(request);
    localStorage.setItem('tutoring_requests', JSON.stringify(existingRequests));
    
    // Create a mirrored session so schedules & feedback can reference it
    upsertSessionFromRequest(request);
    
    return { success: true, requestId };
  },

  getAll: async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) return { requests: [] };
    
    // Get all requests from localStorage
    const allRequests = JSON.parse(localStorage.getItem('tutoring_requests') || '[]');
    
    // Filter based on user role
    if (currentUser.role === 'learner') {
      // Show requests created by this learner
      return {
        requests: allRequests.filter((req: any) => req.studentId === currentUser.id)
      };
    }
    
    if (currentUser.role === 'tutor') {
      // Show requests sent to this tutor
      return {
        requests: allRequests.filter((req: any) => req.tutorId === currentUser.id)
      };
    }
    
    return { requests: [] };
  },

  updateStatus: async (requestId: string, status: 'accepted' | 'declined') => {
    const allRequests = JSON.parse(localStorage.getItem('tutoring_requests') || '[]');
    const updatedRequests = allRequests.map((req: any) => {
      if (req.id === requestId) {
        return { ...req, status };
      }
      return req;
    });
    localStorage.setItem('tutoring_requests', JSON.stringify(updatedRequests));
    
    updateSessionStatusFromRequest(requestId, status);
    
    // If accepted, create a conversation entry
    if (status === 'accepted') {
      const request = allRequests.find((req: any) => req.id === requestId);
      if (request) {
        const conversations = JSON.parse(localStorage.getItem('tutoring_conversations') || '[]');
        
        // Check if conversation already exists
        const convExists = conversations.some((conv: any) => 
          (conv.userId1 === request.studentId && conv.userId2 === request.tutorId) ||
          (conv.userId1 === request.tutorId && conv.userId2 === request.studentId)
        );
        
        if (!convExists) {
          conversations.push({
            id: `conv-${Date.now()}`,
            userId1: request.studentId,
            userId2: request.tutorId,
            user1Name: request.studentName,
            user2Name: request.tutorName,
            createdAt: new Date().toISOString()
          });
          localStorage.setItem('tutoring_conversations', JSON.stringify(conversations));
        }
      }
    }
    
    return { success: true };
  },
};

export const sessionsAPI = {
  getAll: async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      return { sessions: [] };
    }

    const storedSessions = syncSessionsFromRequests().map(normalizeStoredSession);
    const filteredStored = filterSessionsForUser(storedSessions, currentUser);
    const includeFallback = filteredStored.length === 0 && currentUser.role !== 'admin';

    let fallbackSessions: any[] = [];
    if (currentUser.role === 'learner') {
      fallbackSessions = buildDemoLearnerSessions(currentUser);
    } else if (currentUser.role === 'tutor') {
      fallbackSessions = buildDemoTutorSessions(currentUser);
    }

    const effectiveSessions = currentUser.role === 'admin'
      ? storedSessions
      : includeFallback
        ? mergeSessionsWithFallback(filteredStored, fallbackSessions)
        : filteredStored;

    const sortedSessions = effectiveSessions.sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    return { sessions: sortedSessions };
  },
};

export const messagesAPI = {
  send: async (recipientId: string, content: string) => {
    const currentUser = getCurrentUser();
    if (!currentUser) throw new Error('Not authenticated');
    
    const message = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      recipientId,
      content,
      createdAt: new Date().toISOString(),
      read: false
    };
    
    // Store message in localStorage
    const messages = JSON.parse(localStorage.getItem('tutoring_messages') || '[]');
    messages.push(message);
    localStorage.setItem('tutoring_messages', JSON.stringify(messages));
    
    return { success: true };
  },

  getConversation: async (userId: string) => {
    const currentUser = getCurrentUser();
    if (!currentUser) return { messages: [] };
    
    // Get all messages from localStorage
    const allMessages = JSON.parse(localStorage.getItem('tutoring_messages') || '[]');
    
    // Filter messages between current user and the specified user
    const conversationMessages = allMessages.filter((msg: any) => 
      (msg.senderId === currentUser.id && msg.recipientId === userId) ||
      (msg.senderId === userId && msg.recipientId === currentUser.id)
    );
    
    // Sort by creation date
    conversationMessages.sort((a: any, b: any) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    
    return { messages: conversationMessages };
  },

  getConversations: async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) return { conversations: [] };
    
    // Get conversations from localStorage
    const storedConversations = JSON.parse(localStorage.getItem('tutoring_conversations') || '[]');
    const allMessages = JSON.parse(localStorage.getItem('tutoring_messages') || '[]');
    
    // Build conversation list
    const conversations = storedConversations
      .filter((conv: any) => 
        conv.userId1 === currentUser.id || conv.userId2 === currentUser.id
      )
      .map((conv: any) => {
        const partnerId = conv.userId1 === currentUser.id ? conv.userId2 : conv.userId1;
        const partnerName = conv.userId1 === currentUser.id ? conv.user2Name : conv.user1Name;
        
        // Get last message in this conversation
        const conversationMessages = allMessages.filter((msg: any) => 
          (msg.senderId === currentUser.id && msg.recipientId === partnerId) ||
          (msg.senderId === partnerId && msg.recipientId === currentUser.id)
        );
        
        conversationMessages.sort((a: any, b: any) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        
        const lastMessage = conversationMessages[0] || {
          content: 'Start chatting!',
          createdAt: conv.createdAt
        };
        
        return {
          partnerId,
          partnerName,
          lastMessage: {
            content: lastMessage.content,
            createdAt: lastMessage.createdAt
          }
        };
      });
    
    // Sort by last message time
    conversations.sort((a: any, b: any) => 
      new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
    
    return { conversations };
  },
};

export const feedbackAPI = {
  submit: async (tutorId: string, sessionId: string, rating: number, review: string) => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      throw new Error('Not authenticated');
    }

    const feedbackEntry = {
      id: `feedback-${Date.now()}`,
      tutorId,
      sessionId,
      studentId: currentUser.id,
      studentName: currentUser.name,
      rating,
      review,
      createdAt: new Date().toISOString(),
    };

    const feedback = getStoredFeedback();
    feedback.push(feedbackEntry);
    saveStoredFeedback(feedback);

    markSessionCompleted(sessionId);

    return { success: true, feedback: feedbackEntry };
  },

  getForTutor: async (tutorId: string) => {
    const storedFeedback = getStoredFeedback().filter((fb: any) => fb.tutorId === tutorId);
    const fallback = getDemoFeedbackForTutor(tutorId);
    const includeFallback = storedFeedback.length === 0;

    const combined = includeFallback
      ? mergeFeedbackLists(storedFeedback, fallback)
      : storedFeedback;

    combined.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return { feedback: combined };
  },
};

export const adminAPI = {
  getAllUsers: async () => {
    // Get all users from localStorage
    const allUsers: any[] = [];
    
    // Add demo users
    Object.entries(DEMO_USERS).forEach(([email, data]) => {
      if (data.profile.role !== 'admin') {
        allUsers.push({
          id: data.profile.id,
          name: data.profile.name,
          email: data.profile.email,
          role: data.profile.role,
          verificationStatus: data.profile.verificationStatus,
          createdAt: '2025-01-15'
        });
      }
    });
    
    // Get users from localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('demo_user_')) {
        try {
          const userData = JSON.parse(localStorage.getItem(key) || '{}');
          if (userData.profile && userData.profile.role !== 'admin') {
            allUsers.push({
              id: userData.profile.id,
              name: userData.profile.name,
              email: userData.profile.email,
              role: userData.profile.role,
              verificationStatus: userData.profile.verificationStatus,
              createdAt: userData.profile.createdAt || '2025-11-27'
            });
          }
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }
    }
    
    return { users: allUsers };
  },

  deleteUser: async (userId: string) => {
    // Find and delete user from localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('demo_user_')) {
        try {
          const userData = JSON.parse(localStorage.getItem(key) || '{}');
          if (userData.profile?.id === userId) {
            localStorage.removeItem(key);
            toast.success('User deleted successfully');
            return { success: true };
          }
        } catch (e) {
          console.error('Error deleting user:', e);
        }
      }
    }
    return { success: true };
  },

  updateUserRole: async (userId: string, role: string) => {
    // Find and update user role in localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('demo_user_')) {
        try {
          const userData = JSON.parse(localStorage.getItem(key) || '{}');
          if (userData.profile?.id === userId) {
            userData.profile.role = role;
            localStorage.setItem(key, JSON.stringify(userData));
            return { success: true };
          }
        } catch (e) {
          console.error('Error updating user role:', e);
        }
      }
    }
    return { success: true };
  },

  verifyTutor: async (userId: string, status: 'approved' | 'rejected') => {
    // Find and update tutor verification status in localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('demo_user_')) {
        try {
          const userData = JSON.parse(localStorage.getItem(key) || '{}');
          if (userData.profile?.id === userId) {
            userData.profile.verificationStatus = status;
            localStorage.setItem(key, JSON.stringify(userData));
            
            // If the user is currently logged in, update their session too
            const currentUser = getCurrentUser();
            if (currentUser?.id === userId) {
              localStorage.setItem('demo_user', JSON.stringify(userData.profile));
            }
            
            return { success: true };
          }
        } catch (e) {
          console.error('Error verifying tutor:', e);
        }
      }
    }
    return { success: true };
  },

  getPendingTutors: async () => {
    const pendingTutors: any[] = [];
    
    // Get all users from localStorage with pending status
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('demo_user_')) {
        try {
          const userData = JSON.parse(localStorage.getItem(key) || '{}');
          if (userData.profile?.role === 'tutor' && userData.profile?.verificationStatus === 'pending') {
            pendingTutors.push({
              id: userData.profile.id,
              name: userData.profile.name,
              email: userData.profile.email,
              credentials: userData.profile.credentials,
              createdAt: userData.profile.createdAt || '2025-11-27'
            });
          }
        } catch (e) {
          console.error('Error parsing tutor data:', e);
        }
      }
    }
    
    return { tutors: pendingTutors };
  },

  getAllSessions: async () => {
    return {
      sessions: [
        {
          id: 'session-1',
          tutorName: 'John Smith',
          studentName: 'Emily Brown',
          subject: 'Mathematics',
          date: '2025-11-25',
          time: '14:00',
          status: 'scheduled'
        }
      ]
    };
  },

  getAllRequests: async () => {
    return {
      requests: [
        {
          id: 'req-1',
          tutorName: 'John Smith',
          studentName: 'Emily Brown',
          subject: 'Physics',
          date: '2025-11-28',
          status: 'pending'
        }
      ]
    };
  },

  getAllFeedback: async () => {
    return {
      feedback: [
        {
          id: 'fb-1',
          tutorName: 'John Smith',
          studentName: 'Emily Brown',
          rating: 5,
          review: 'Excellent tutor!',
          createdAt: '2025-11-20'
        }
      ]
    };
  },

  getStats: async () => {
    return {
      stats: {
        totalUsers: 156,
        totalTutors: 48,
        totalLearners: 107,
        totalSessions: 89,
        scheduledSessions: 23,
        completedSessions: 66,
        totalRequests: 45,
        pendingRequests: 12,
        acceptedRequests: 28,
        totalFeedback: 82,
        averageRating: '4.7'
      }
    };
  },
};