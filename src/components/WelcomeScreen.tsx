import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { authAPI } from '../utils/auth';
import { UserProfile } from '../App';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';
import { Upload } from 'lucide-react';

interface WelcomeScreenProps {
  onLogin: (profile: UserProfile) => void;
}

export function WelcomeScreen({ onLogin }: WelcomeScreenProps) {
  const [isLoading, setIsLoading] = useState(false);
  
  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Signup state
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupRole, setSignupRole] = useState<'tutor' | 'learner'>('learner');
  const [credentialFile, setCredentialFile] = useState<File | null>(null);
  const MIN_PLATFORM_FEE = 50;
  const PLATFORM_FEE_AMOUNT = MIN_PLATFORM_FEE.toString();
  const PLATFORM_GCASH_NUMBER = '0917 123 4567';
  const PLATFORM_GCASH_NAME = 'Peer Tutor Platform';
  const [platformPayerName, setPlatformPayerName] = useState('');
  const [platformPayerNumber, setPlatformPayerNumber] = useState('');
  const [platformReference, setPlatformReference] = useState('');
  const [platformAmount, setPlatformAmount] = useState(PLATFORM_FEE_AMOUNT);

  useEffect(() => {
    if (!platformPayerName) {
      setPlatformPayerName(signupName);
    }
  }, [signupName]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        toast.error('Please upload a valid file (JPG, PNG, or PDF)');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setCredentialFile(file);
    }
  };

  const getPlatformPaymentDetails = () => {
    if (!platformPayerName.trim() || !platformPayerNumber.trim() || !platformReference.trim()) {
      toast.error('Please complete the GCash platform payment details.');
      return null;
    }

    const parsedAmount = Number(platformAmount);
    if (Number.isNaN(parsedAmount) || parsedAmount < MIN_PLATFORM_FEE) {
      toast.error(`Platform payment must be at least ₱${MIN_PLATFORM_FEE}.`);
      return null;
    }

    return {
      method: 'gcash',
      payerName: platformPayerName.trim(),
      payerNumber: platformPayerNumber.trim(),
      referenceNumber: platformReference.trim(),
      amount: parsedAmount.toString(),
    };
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Try to login (will work for admin with hard-coded credentials or regular users)
      const result = await authAPI.signIn(loginEmail, loginPassword);
      const { profile } = await authAPI.getProfile();
      onLogin(profile);
      toast.success('Logged in successfully!');
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Validate credentials for tutors
      if (signupRole === 'tutor' && !credentialFile) {
        toast.error('Please upload your credentials/qualifications');
        setIsLoading(false);
        return;
      }

      // Convert file to base64 if it exists
      let credentialsData = undefined;
      if (signupRole === 'tutor' && credentialFile) {
        const reader = new FileReader();
        credentialsData = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(credentialFile);
        });
      }

      const platformPayment = getPlatformPaymentDetails();
      if (!platformPayment) {
        setIsLoading(false);
        return;
      }

      await authAPI.signUp(
        signupEmail,
        signupPassword,
        signupName,
        signupRole,
        credentialsData,
        platformPayment
      );
      await authAPI.signIn(signupEmail, signupPassword);
      const { profile } = await authAPI.getProfile();
      onLogin(profile);
      
      if (signupRole === 'tutor') {
        toast.success('Account created! Your credentials are being reviewed by admin.');
      } else {
        toast.success('Account created successfully!');
      }

      setPlatformPayerName('');
      setPlatformPayerNumber('');
      setPlatformReference('');
      setPlatformAmount(PLATFORM_FEE_AMOUNT);
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error(error.message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="bg-card border-border rounded-3xl p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <h1 className="text-foreground mb-2">Peer-to-Peer Tutoring</h1>
          <p className="text-muted-foreground">Connect with peers to learn and grow</p>
        </div>

        <div className="flex justify-center my-6">
          <ImageWithFallback 
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=200&h=200&fit=crop" 
            alt="Learning illustration" 
            className="w-32 h-32 object-cover rounded-full"
          />
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted">
            <TabsTrigger value="login" className="data-[state=active]:bg-background">
              Login
            </TabsTrigger>
            <TabsTrigger value="signup" className="data-[state=active]:bg-background">
              Sign Up
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="login-email" className="text-muted-foreground">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="bg-background border-border text-foreground mt-1"
                  placeholder="your@email.com"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="login-password" className="text-muted-foreground">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="bg-background border-border text-foreground mt-1"
                  placeholder="••••••••"
                  required
                />
              </div>

              <Button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-lg mt-6"
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <Label htmlFor="signup-name" className="text-muted-foreground">Full Name</Label>
                <Input
                  id="signup-name"
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  className="bg-background border-border text-foreground mt-1"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <Label htmlFor="signup-email" className="text-muted-foreground">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="bg-background border-border text-foreground mt-1"
                  placeholder="your@email.com"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="signup-password" className="text-muted-foreground">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="bg-background border-border text-foreground mt-1"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div>
                <Label className="text-muted-foreground mb-2 block">I want to be a...</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSignupRole('learner')}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      signupRole === 'learner'
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-transparent border-border text-muted-foreground hover:border-foreground/50'
                    }`}
                  >
                    Learner
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignupRole('tutor')}
                    className={`px-4 py-3 rounded-lg border transition-colors ${
                      signupRole === 'tutor'
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-transparent border-border text-muted-foreground hover:border-foreground/50'
                    }`}
                  >
                    Tutor
                  </button>
                </div>
              </div>

              {signupRole === 'tutor' && (
                <div>
                  <Label htmlFor="credentials" className="text-muted-foreground">Credentials/Qualifications</Label>
                  <Input
                    id="credentials"
                    type="file"
                    onChange={handleFileChange}
                    className="bg-background border-border text-foreground mt-1"
                    placeholder="Enter your credentials/qualifications"
                    required
                  />
                  {credentialFile && (
                    <div className="mt-2 text-muted-foreground text-sm">
                      <div className="flex items-start gap-2">
                        <Upload className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span className="break-words break-all min-w-0 flex-1">{credentialFile.name}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-4 space-y-4">
                <div>
                  <p className="text-foreground font-semibold">Platform Access Fee (GCash)</p>
                  <p className="text-sm text-muted-foreground">
                    This minimum ₱{MIN_PLATFORM_FEE} payment keeps the website running. It is separate from learner-to-tutor session payments and provides 30 days of platform access.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label className="text-muted-foreground text-sm">GCash Account Name</Label>
                    <Input
                      value={platformPayerName}
                      onChange={(e) => setPlatformPayerName(e.target.value)}
                      placeholder="Juan Dela Cruz"
                      className="bg-background border-border text-foreground mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-sm">GCash Mobile Number</Label>
                    <Input
                      value={platformPayerNumber}
                      onChange={(e) => setPlatformPayerNumber(e.target.value)}
                      placeholder="09XX XXX XXXX"
                      inputMode="numeric"
                      className="bg-background border-border text-foreground mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-sm">Reference Number</Label>
                    <Input
                      value={platformReference}
                      onChange={(e) => setPlatformReference(e.target.value)}
                      placeholder="GCash transaction code"
                      className="bg-background border-border text-foreground mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-sm">Amount Paid (₱)</Label>
                    <Input
                      type="number"
                      min="1"
                      value={platformAmount}
                      onChange={(e) => setPlatformAmount(e.target.value)}
                      className="bg-background border-border text-foreground mt-1"
                    />
                  </div>
                </div>

                <div className="text-xs text-blue-100 bg-blue-500/20 rounded-lg p-3">
                  Send ₱{platformAmount || PLATFORM_FEE_AMOUNT} to{' '}
                  <span className="font-semibold text-white">{PLATFORM_GCASH_NAME}</span> via GCash (
                  <span className="font-mono text-white">{PLATFORM_GCASH_NUMBER}</span>). Keep your reference number for admin verification.
                </div>
              </div>

              <Button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-lg mt-6"
              >
                {isLoading ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}