import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { MessageSquare, Send } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { messagesAPI } from '../utils/auth';
import { toast } from 'sonner@2.0.3';

interface MessagesProps {
  onNavigate: (view: View) => void;
  onLogout: () => void;
  userRole: UserRole;
  userProfile: UserProfile | null;
}

interface Conversation {
  partnerId: string;
  partnerName: string;
  lastMessage: {
    content: string;
    createdAt: string;
  };
}

interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

type View = 'home' | 'requests' | 'sessions' | 'schedule' | 'messages' | 'profile';
type UserRole = 'learner' | 'tutor' | 'admin';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

export function Messages({ onNavigate, onLogout, userRole, userProfile }: MessagesProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.partnerId);
    }
  }, [selectedConversation]);

  const fetchConversations = async () => {
    try {
      const { conversations: convData } = await messagesAPI.getConversations();
      setConversations(convData);
      if (convData.length > 0) {
        setSelectedConversation(convData[0]);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId: string) => {
    try {
      const { messages: msgData } = await messagesAPI.getConversation(userId);
      setMessages(msgData);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim() || !selectedConversation) return;

    try {
      await messagesAPI.send(selectedConversation.partnerId, message);
      setMessage('');
      fetchMessages(selectedConversation.partnerId);
      fetchConversations();
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const getRelativeTime = (dateStr: string) => {
    const now = new Date();
    const msgDate = new Date(dateStr);
    const diffMs = now.getTime() - msgDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    return `${Math.floor(diffHours / 24)}d`;
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar 
        currentView="messages" 
        onNavigate={onNavigate}
        onLogout={onLogout}
        icon={<MessageSquare className="w-8 h-8 text-blue-500" />}
      />
      
      <div className="flex-1 ml-64 bg-background flex h-screen overflow-hidden">
        {/* Conversations List */}
        <div className="w-80 bg-card border-r border-border p-6 overflow-y-auto">
          <h2 className="text-foreground mb-6">Messages</h2>
          
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-400">Loading...</p>
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-sm">No conversations yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conv) => (
                <button
                  key={conv.partnerId}
                  onClick={() => setSelectedConversation(conv)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    selectedConversation?.partnerId === conv.partnerId
                      ? 'bg-gray-800'
                      : 'hover:bg-gray-800/50'
                  }`}
                >
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-blue-600 text-white">
                      {getInitials(conv.partnerName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 text-left overflow-hidden">
                    <p className="text-white truncate">{conv.partnerName}</p>
                    <p className="text-gray-500 text-xs truncate">
                      {conv.lastMessage.content}
                    </p>
                  </div>
                  <span className="text-gray-500 text-xs">
                    {getRelativeTime(conv.lastMessage.createdAt)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat Area */}
        {selectedConversation ? (
          <div className="flex-1 flex flex-col">
            {/* Chat Header */}
            <div className="bg-[#1a1a1a] border-b border-gray-800 p-6">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-blue-600 text-white">
                    {getInitials(selectedConversation.partnerName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-white">{selectedConversation.partnerName}</h3>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="max-w-3xl mx-auto space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-400">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isSent = msg.senderId === userProfile?.id;
                    return (
                      <div key={msg.id} className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
                        <Card className={`p-4 max-w-md ${
                          isSent 
                            ? 'bg-blue-600 border-blue-600' 
                            : 'bg-gray-800 border-gray-700'
                        }`}>
                          <p className="text-white">{msg.content}</p>
                          <span className={`text-xs mt-2 block ${
                            isSent ? 'text-blue-200' : 'text-gray-500'
                          }`}>
                            {formatTime(msg.createdAt)}
                          </span>
                        </Card>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Message Input */}
            <div className="bg-[#1a1a1a] border-t border-gray-800 p-6">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <Input
                  type="text"
                  placeholder="Type a message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="flex-1 bg-[#0a0a0a] border-gray-800 text-white"
                />
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  <Send className="w-5 h-5" />
                </Button>
              </form>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}