import { Home, FileText, Calendar, MessageSquare, Star, LogOut, Sun, Moon } from 'lucide-react';
import { View } from '../App';
import { Button } from './ui/button';
import { useTheme } from '../utils/theme';

interface SidebarProps {
  currentView: View;
  onNavigate: (view: View) => void;
  onLogout?: () => void;
  icon?: React.ReactNode;
}

export function Sidebar({ currentView, onNavigate, onLogout, icon }: SidebarProps) {
  const { theme, toggleTheme } = useTheme();
  
  const menuItems = [
    { id: 'home' as View, label: 'Home', icon: Home },
    { id: 'requests' as View, label: 'Requests', icon: FileText },
    { id: 'schedule' as View, label: 'Schedule', icon: Calendar },
    { id: 'messages' as View, label: 'Messages', icon: MessageSquare },
    { id: 'feedback' as View, label: 'Feedback', icon: Star },
  ];

  return (
    <div className="fixed left-0 top-0 w-64 h-screen bg-card border-r border-border flex flex-col overflow-hidden">
      <div className="p-6 flex items-center justify-between flex-shrink-0">
        {icon || <Home className="w-8 h-8 text-blue-500" />}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-muted hover:bg-accent transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-foreground" />
          ) : (
            <Moon className="w-5 h-5 text-foreground" />
          )}
        </button>
      </div>
      
      <nav className="space-y-2 flex-1 overflow-y-auto px-6 py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-accent text-accent-foreground' 
                  : 'text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {onLogout && (
        <div className="p-6 pt-4 border-t border-border flex-shrink-0">
          <Button
            onClick={onLogout}
            variant="outline"
            className="w-full flex items-center gap-3"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </Button>
        </div>
      )}
    </div>
  );
}