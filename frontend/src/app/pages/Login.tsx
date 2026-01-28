import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Volume2, GraduationCap } from "lucide-react";

export function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header with Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <img src="/fahim.jpeg" alt="Fahim" className="w-20 h-20 rounded-full" />
            <h1 className="text-4xl font-bold text-white mb-2">Fahim</h1>
          </div>
        </div>

        {/* Login Form */}
        <div className="bg-[#1a1a24] rounded-xl p-8 border border-gray-800">
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Username Field */}
            <div>
              <Label htmlFor="username" className="text-purple-400 flex items-center gap-2 mb-2">
                Username
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="w-full bg-[#0a0a0f] border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500"
                aria-required="true"
                autoComplete="username"
              />
            </div>

            {/* Password Field */}
            <div>
              <Label htmlFor="password" className="text-purple-400 flex items-center gap-2 mb-2">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#0a0a0f] border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500"
                aria-required="true"
                autoComplete="current-password"
              />
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg font-semibold focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-[#0a0a0f]"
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
        <footer className="mt-8 text-center text-sm text-gray-500">
          <p>© 2024 Fahim Educational AI Platform. Designed for Egyptian Students.</p>
          <button
            type="button"
            className="mt-2 hover:text-gray-400 focus:outline-none focus:underline"
            aria-label="Contact support"
          >
            Need Help? Contact Support
          </button>
        </footer>
      </div>
    </div>
  );
}
