import { Lock, User, Eye, EyeOff } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { assetPath } from '@/lib/utils';
import { useDispatch } from 'react-redux';
import { setCredentials } from '@/redux/features/auth/authSlice';
import { setKey } from '@/utils/localStorage';
import { toast } from 'sonner';

interface LoginScreenProps {
  onLoginSubmit: () => void;
  onForgotCredentials: () => void;
  userId: string;
  setUserId: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  showPassword: boolean;
  setShowPassword: (value: boolean) => void;
  rememberMe: boolean;
  setRememberMe: (value: boolean) => void;
}

export default function LoginScreen({ onLoginSubmit, onForgotCredentials, userId, setUserId, password, setPassword, showPassword, setShowPassword }: LoginScreenProps) {
  const dispatch = useDispatch();

  const resolveDemoRole = (identifier: string) => {
    const normalized = identifier.toLowerCase();

    if (normalized.includes('super')) {
      return { id: 'ROLE-SUPER-ADMIN', role_name: 'Super Admin', name: 'Super Admin' };
    }

    if (normalized.includes('branch')) {
      return { id: 'ROLE-BRANCH-USER', role_name: 'Branch User', name: 'Branch User' };
    }

    return { id: 'ROLE-ADMIN', role_name: 'Admin', name: 'Admin' };
  };

  // ── Dummy bypass: accept ANY credentials ──────────────────────────────────
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !password) {
      toast.error('Please enter your User ID and Password');
      return;
    }

    const role = resolveDemoRole(userId);

    dispatch(setCredentials({
      user: {
        id: 'dummy-user-001',
        first_name: userId.split('@')[0] || userId,
        last_name: '',
        name: userId,
        email: userId.includes('@') ? userId : `${userId}@bom.co.in`,
        user_type: 'admin',
        pf_no: userId,
        mobile_no: '9999999999',
        is_active: true,
        role: [role],
      },
    }));

    onLoginSubmit();
  };

  const handleForgotPassword = () => {
    if (!userId) {
      toast.error('Please enter your Email or PF Number first');
      return;
    }

    setKey('otp_reference_id', `STATIC-${Date.now()}`);
    toast.success('Demo reset token generated');
    onForgotCredentials();
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Logo and Header */}
          <div className=" text-center">
            <img
              src={assetPath('/images/iFLoW.png')}
              alt="iFLOW"
              className="w-[240px] h-[60px] object-contain mx-auto mb-2"
            />
          </div>

          {/* Login Form Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User ID Field */}
              <div className='mb-4'>
                <label htmlFor="userId" className="block text-gray-700 mb-">
                  User ID
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    id="userId"
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className="pl-10 h-12 rounded-xl border-gray-300 focus:border-[#1B4E9B] focus:ring-[#1B4E9B]"
                    placeholder="Enter your User ID"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className='mb-4'>
                <label htmlFor="password" className="block text-gray-700 mb-">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 h-12 rounded-xl border-gray-300 focus:border-[#1B4E9B] focus:ring-[#1B4E9B]"
                    placeholder="Enter your Password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Forgot Password */}
              <div className="flex items-center justify-end">
                <a
                  href="#"
                  className="text-[#00ADEF] hover:text-[#1B4E9B] transition-colors"
                  onClick={(e) => {
                    e.preventDefault();
                    handleForgotPassword();
                  }}
                >
                  Generate Password?
                </a>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                className="w-full h-12 rounded-xl text-white hover:bg-[#1B4E9B] bg-[#00ADEF]"
              >
                <Lock className="w-5 h-5 mr-2" />
                Login Securely
              </Button>
            </form>
          </div>

          <img
            src={assetPath('/images/loantap.svg')}
            alt="LoanTap"
            className="w-full h-[1rem] mb-2 mt-2"
          />
        </div>
      </div>

      {/* Right Panel - Illustration */}
      <div
        className="hidden lg:flex flex-1 items-center justify-center p-8"
        style={{ backgroundColor: '#0089CF' }}
      >
        <div className="max-w-lg align-center">
          <img
            src={assetPath('/loaders/login.gif')}
            alt="Security Illustration"
            className="w-[300px] h-[300px] object-center mx-auto"
          />
          <div className="text-center mt-8 text-white">
            <h2 className="mb-3">
              Secure Co-Lending Experience
            </h2>
            <p className="text-blue-100">
              Multi-layer authentication ensures your account remains protected at all times.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
