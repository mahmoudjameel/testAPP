import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Star, Loader2, Shield, Eye, EyeOff } from "lucide-react";
import { setToken } from "@/lib/fetch-interceptor";
import { useLoginUser } from "@workspace/api-client-react";
import { useTheme } from "@/contexts/ThemeContext";

export default function Login() {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("admin");
  const [showPass, setShowPass] = useState(false);
  const [, setLocation] = useLocation();
  const [error, setError] = useState("");
  const { theme } = useTheme();
  
  const loginMutation = useLoginUser();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (email === "admin@example.com" && password === "admin") {
      setToken("demo_admin_token");
      setLocation("/");
      return;
    }

    try {
      const response = await loginMutation.mutateAsync({
        data: { email, password }
      });
      if (response.accessToken) {
        setToken(response.accessToken);
        setLocation("/");
      }
    } catch (err: any) {
      setError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden" dir="rtl">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent/15 blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,78,141,0.05)_0%,transparent_70%)]" />
      </div>

      {/* Card */}
      <Card className="w-full max-w-md relative z-10 glass-panel border-white/10 p-2 mx-4">
        <CardHeader className="space-y-4 text-center pb-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-xl shadow-primary/30">
            <Star className="w-8 h-8 text-white fill-white" />
          </div>
          <div>
            <CardTitle className="text-3xl font-black text-white mb-1">{theme.appName}</CardTitle>
            <p className="text-muted-foreground font-medium">بوابة الإدارة</p>
          </div>
          <div className="flex items-center justify-center gap-2 bg-white/5 rounded-full px-4 py-2 mx-auto w-fit">
            <Shield className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs text-muted-foreground">منطقة آمنة ومشفرة</span>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-5" dir="rtl">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white/90">البريد الإلكتروني</label>
              <Input 
                type="email" 
                placeholder="admin@njik.sa" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                dir="ltr"
                className="h-12 bg-black/40 border-white/10 text-left placeholder:text-right"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-white/90">كلمة المرور</label>
              <div className="relative">
                <Input 
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  dir="ltr"
                  className="h-12 bg-black/40 border-white/10 pl-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            
            {error && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full h-12 text-base font-bold mt-4 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white shadow-lg shadow-primary/30 transition-all"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "تسجيل الدخول →"}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              للتجربة: admin@example.com / admin
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
