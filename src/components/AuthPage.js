import { useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function AuthPage({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", name: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const res = await api.login({ email: form.email, password: form.password });
        onLogin(res.data.token, res.data.user);
        toast.success("Welcome back!");
      } else {
        if (!form.name.trim()) {
          toast.error("Name is required");
          setLoading(false);
          return;
        }
        const res = await api.signup(form);
        onLogin(res.data.token, res.data.user);
        toast.success("Account created!");
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" data-testid="auth-page">
      {/* Left side - image */}
      <div
        className="hidden lg:flex lg:w-1/2 bg-cover bg-center relative"
        style={{
          backgroundImage: `url(https://images.unsplash.com/photo-1712698137596-15ea82027b55?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwyfHxtaW5pbWFsaXN0JTIwd2hpdGUlMjBkZXNrJTIwd29ya3NwYWNlJTIwdG9wJTIwdmlld3xlbnwwfHx8fDE3NzAzODc2NjF8MA&ixlib=rb-4.1.0&q=85)`,
        }}
      >
        <div className="absolute inset-0 bg-white/30" />
        <div className="relative z-10 flex flex-col justify-end p-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 mb-3">
            TaskFlow
          </h1>
          <p className="text-base text-slate-600 max-w-md leading-relaxed">
            Manage tasks, track payments, and meet deadlines — all in one place.
          </p>
        </div>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight mb-2">
              {isLogin ? "Welcome back" : "Create account"}
            </h2>
            <p className="text-sm text-slate-500">
              {isLogin
                ? "Enter your credentials to continue"
                : "Fill in your details to get started"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-slate-700">
                  Name
                </Label>
                <Input
                  id="name"
                  data-testid="auth-name-input"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-slate-700">
                Email
              </Label>
              <Input
                id="email"
                data-testid="auth-email-input"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-slate-700">
                Password
              </Label>
              <Input
                id="password"
                data-testid="auth-password-input"
                type="password"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
                className="h-10"
              />
            </div>
            <Button
              type="submit"
              data-testid="auth-submit-button"
              disabled={loading}
              className="w-full h-10 bg-[#171717] text-white hover:bg-[#262626] rounded-md text-sm font-medium"
            >
              {loading ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              data-testid="auth-toggle-button"
              onClick={() => {
                setIsLogin(!isLogin);
                setForm({ email: "", password: "", name: "" });
              }}
              className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
