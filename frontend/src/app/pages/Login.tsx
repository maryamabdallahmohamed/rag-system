import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Sun, Moon } from "lucide-react";
import { ThemeProvider, useTheme } from "@/app/contexts/ThemeContext";

function LoginContent() {
  const { theme, toggleTheme } = useTheme();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${theme === 'dark' ? 'bg-[#0a0a0f]' : 'bg-gray-50'}`}>
      {/* Theme Toggle Button - Top Right */}
      <div className="absolute top-6 right-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className={theme === 'dark'
            ? 'text-gray-400 hover:text-white hover:bg-gray-800 focus-visible:ring-2 focus-visible:ring-purple-500'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-purple-500'}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </Button>
      </div>

      <div className="w-full max-w-md">
        {/* Header with Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img src="/fahim.jpeg" alt="Fahim" className="w-20 h-20 rounded-full" />
            <h1 className={`text-4xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Fahim</h1>
          </div>
        </div>

        {/* Login Form */}
        <div className={`rounded-xl p-8 border ${theme === 'dark' ? 'bg-[#1a1a24] border-gray-800' : 'bg-white border-gray-200'}`}>
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Username Field */}
            <div>
              <Label htmlFor="username" className="text-purple-500 flex items-center gap-2 mb-2">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className={`w-full focus:border-purple-500 focus:ring-purple-500 ${theme === 'dark'
                    ? 'bg-[#0a0a0f] border-gray-700 text-white placeholder:text-gray-500'
                    : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400'
                  }`}
                aria-required="true"
                autoComplete="username"
              />
            </div>

            {/* Password Field */}
            <div>
              <Label htmlFor="password" className="text-purple-500 flex items-center gap-2 mb-2">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`w-full focus:border-purple-500 focus:ring-purple-500 ${theme === 'dark'
                    ? 'bg-[#0a0a0f] border-gray-700 text-white placeholder:text-gray-500'
                    : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400'
                  }`}
                aria-required="true"
                autoComplete="current-password"
              />
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              className={`w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg font-semibold focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 ${theme === 'dark' ? 'focus:ring-offset-[#0a0a0f]' : 'focus:ring-offset-white'
                }`}
            >
              LOGIN
            </Button>
          </form>

          {/* Helper Links */}
          <div className="mt-6 flex justify-between text-sm">
            <button
              type="button"
              className="text-purple-400 hover:text-purple-300 focus:outline-none focus:underline"
              aria-label="Forgot password"
            >
              Forgot Password?
            </button>
            <button
              type="button"
              className="text-purple-400 hover:text-purple-300 focus:outline-none focus:underline"
              aria-label="Register for a new account"
            >
              Register Now
            </button>
          </div>
        </div>

        {/* Accessibility Settings Link */}
        <div className="mt-6 text-center">
          <button
            type="button"
            className="text-gray-400 hover:text-gray-300 text-sm focus:outline-none focus:underline"
            aria-label="Open accessibility settings"
          >
            Accessibility Settings
          </button>
        </div>

        {/* Footer */}
        <footer className={`mt-8 text-center text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-600'}`}>
          <p>© 2024 Fahim Educational AI Platform. Designed for Egyptian Students.</p>
          <button
            type="button"
            className={`mt-2 focus:outline-none focus:underline ${theme === 'dark' ? 'hover:text-gray-400' : 'hover:text-gray-500'}`}
            aria-label="Contact support"
          >
            Need Help? Contact Support
          </button>
        </footer>
      </div>
    </div>
  );
}

export function Login() {
  return (
    <ThemeProvider>
      <LoginContent />
    </ThemeProvider>
  );
}
