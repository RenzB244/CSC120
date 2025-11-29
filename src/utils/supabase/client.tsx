// Pure client-side implementation - no Supabase connection needed

// Demo users for testing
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
      verificationStatus: 'approved' as const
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

export function clearAllAuthData() {
  localStorage.removeItem('demo_user');
  localStorage.removeItem('current_user');
}

// Auth API
export const authAPI = {
  signUp: async (
    email: string,
    password: string,
    name: string,
    role: 'tutor' | 'learner',
    credentials?: string,
    platformPayment?: any
  ) => {
    const demoUser = {
      id: `demo-${Date.now()}`,
      email,
      name,
      role,
      verificationStatus: role === 'tutor' ? 'pending' as const : undefined,
      credentials,
      platformPayment: platformPayment
        ? {
            ...platformPayment,
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          }
        : undefined,
    };
    
    localStorage.setItem(`demo_user_${email}`, JSON.stringify({ password, profile: demoUser }));
    return { user: demoUser };
  },

  signIn: async (email: string, password: string) => {
    clearAllAuthData();
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Check demo users first
    const demoUser = DEMO_USERS[email as keyof typeof DEMO_USERS];
    if (demoUser && demoUser.password === password) {
      localStorage.setItem('demo_user', JSON.stringify(demoUser.profile));
      return {
        session: { access_token: 'demo-token' },
        user: demoUser.profile
      };
    }
    
    // Check if user signed up locally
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

// Mock data for all other APIs
export const tutorsAPI = {
  getAll: async () => {
    return {
      tutors: [
        {
          id: 'tutor-1',
          name: 'John Smith',
          email: 'john@example.com',
          subjects: ['Mathematics', 'Physics'],
          bio: 'Experienced math and physics tutor',
          rating: 4.8,
          reviewCount: 24
        },
        {
          id: 'tutor-2',
          name: 'Sarah Johnson',
          email: 'sarah@example.com',
          subjects: ['English', 'History'],
          bio: 'Passionate about literature and history',
          rating: 4.9,
          reviewCount: 31
        }
      ]
    };
  },

  updateProfile: async (subjects: string[], bio: string) => {
    return { success: true };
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
    paymentDetails?: any
  ) => {
    return { success: true, requestId: `req-${Date.now()}`, paymentDetails };
  },

  getAll: async () => {
    return { requests: [] };
  },

  updateStatus: async (requestId: string, status: 'accepted' | 'declined') => {
    return { success: true };
  },
};

export const sessionsAPI = {
  getAll: async () => {
    return { sessions: [] };
  },
};

export const messagesAPI = {
  send: async (recipientId: string, content: string) => {
    return { success: true };
  },

  getConversation: async (userId: string) => {
    return { messages: [] };
  },

  getConversations: async () => {
    return { conversations: [] };
  },
};

export const feedbackAPI = {
  submit: async (tutorId: string, sessionId: string, rating: number, review: string) => {
    return { success: true };
  },

  getForTutor: async (tutorId: string) => {
    return { feedback: [] };
  },
};

export const adminAPI = {
  getAllUsers: async () => {
    return {
      users: [
        {
          id: 'tutor-1',
          name: 'John Smith',
          email: 'john@example.com',
          role: 'tutor',
          verificationStatus: 'approved',
          created_at: '2024-01-15'
        },
        {
          id: 'learner-1',
          name: 'Emily Brown',
          email: 'emily@example.com',
          role: 'learner',
          created_at: '2024-02-20'
        }
      ]
    };
  },

  deleteUser: async (userId: string) => {
    return { success: true };
  },

  updateUserRole: async (userId: string, role: string) => {
    return { success: true };
  },

  verifyTutor: async (userId: string, status: 'approved' | 'rejected') => {
    return { success: true };
  },

  getPendingTutors: async () => {
    return {
      tutors: [
        {
          id: 'tutor-pending-1',
          name: 'Mike Wilson',
          email: 'mike@example.com',
          credentials: 'Bachelor of Education, 5 years experience',
          created_at: '2024-11-20'
        }
      ]
    };
  },

  getAllSessions: async () => {
    return {
      sessions: [
        {
          id: 'session-1',
          tutorName: 'John Smith',
          learnerName: 'Emily Brown',
          subject: 'Mathematics',
          date: '2024-11-25',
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
          learnerName: 'Emily Brown',
          subject: 'Physics',
          date: '2024-11-28',
          time: '15:00',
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
          learnerName: 'Emily Brown',
          rating: 5,
          review: 'Excellent tutor!',
          date: '2024-11-20'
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
        totalAdmins: 1,
        totalSessions: 89,
        totalRequests: 23,
        averageRating: 4.7
      }
    };
  },
};
