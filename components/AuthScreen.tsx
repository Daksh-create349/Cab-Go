import React, { useState, useEffect } from 'react';
import { Button } from './UI/Button';
import { IconMail, IconLock, IconUser, IconGoogle, IconApple } from './Icons';

interface AuthScreenProps {
  onComplete: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onComplete }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Entrance animation
    const t = setTimeout(() => setShow(true), 100);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
      setLoading(false);
      onComplete();
    }, 1200);
  };

  const InputField = ({ icon: Icon, type, placeholder }: { icon: any, type: string, placeholder: string }) => (
    <div className="relative group mb-4">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors">
        <Icon className="w-5 h-5" />
      </div>
      <input 
        type={type} 
        placeholder={placeholder}
        required
        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3.5 pl-10 pr-4 outline-none focus:border-black focus:ring-1 focus:ring-black/10 transition-all font-medium text-gray-800" 
      />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-yellow-400 to-orange-500 z-50 flex items-center justify-center p-6 overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
      </div>

      {/* Card */}
      <div 
        className={`w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 relative overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${show ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-20 opacity-0 scale-95'}`}
      >
        
        {/* Toggle Header */}
        <div className="flex mb-8 relative bg-gray-100 p-1 rounded-xl">
           <div 
             className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-lg shadow-sm transition-transform duration-300 ease-in-out ${isSignUp ? 'translate-x-[100%] ml-1' : 'translate-x-0'}`} 
           />
           <button 
             type="button"
             onClick={() => setIsSignUp(false)}
             className={`flex-1 relative z-10 py-2.5 text-sm font-bold transition-colors ${!isSignUp ? 'text-black' : 'text-gray-500'}`}
           >
             Sign In
           </button>
           <button 
             type="button"
             onClick={() => setIsSignUp(true)}
             className={`flex-1 relative z-10 py-2.5 text-sm font-bold transition-colors ${isSignUp ? 'text-black' : 'text-gray-500'}`}
           >
             Sign Up
           </button>
        </div>

        {/* Sliding Forms Container */}
        <div className="relative overflow-hidden" style={{ minHeight: '320px' }}>
            <div 
              className="flex transition-transform duration-500 ease-in-out" 
              style={{ transform: `translateX(${isSignUp ? '-50%' : '0'})`, width: '200%' }}
            >
              
              {/* Sign In Form */}
              <div className="w-1/2 px-1">
                 <div className="text-center mb-6">
                    <h2 className="text-2xl font-black text-gray-900">Welcome Back</h2>
                    <p className="text-gray-500 text-sm mt-1">Enter your details to continue</p>
                 </div>
                 
                 <form onSubmit={handleSubmit}>
                    <InputField icon={IconMail} type="email" placeholder="Email Address" />
                    <InputField icon={IconLock} type="password" placeholder="Password" />
                    <div className="text-right mb-6">
                        <a href="#" className="text-xs font-bold text-gray-500 hover:text-black">Forgot Password?</a>
                    </div>
                    <Button fullWidth disabled={loading}>
                       {loading ? 'Signing In...' : 'Sign In'}
                    </Button>
                 </form>
              </div>

              {/* Sign Up Form */}
              <div className="w-1/2 px-1">
                 <div className="text-center mb-6">
                    <h2 className="text-2xl font-black text-gray-900">Create Account</h2>
                    <p className="text-gray-500 text-sm mt-1">Join us for a better ride</p>
                 </div>
                 
                 <form onSubmit={handleSubmit}>
                    <InputField icon={IconUser} type="text" placeholder="Full Name" />
                    <InputField icon={IconMail} type="email" placeholder="Email Address" />
                    <InputField icon={IconLock} type="password" placeholder="Password" />
                    <div className="mb-6"></div>
                    <Button fullWidth disabled={loading}>
                       {loading ? 'Creating Account...' : 'Sign Up'}
                    </Button>
                 </form>
              </div>

            </div>
        </div>

        {/* Divider */}
        <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400 font-medium">Or continue with</span></div>
        </div>

        {/* Social Login */}
        <div className="flex gap-3">
            <button type="button" className="flex-1 border border-gray-200 rounded-xl py-2.5 flex items-center justify-center hover:bg-gray-50 transition-colors">
                <IconGoogle className="w-5 h-5" />
            </button>
            <button type="button" className="flex-1 border border-gray-200 rounded-xl py-2.5 flex items-center justify-center hover:bg-gray-50 transition-colors">
                <IconApple className="w-5 h-5" />
            </button>
        </div>

      </div>
    </div>
  );
};