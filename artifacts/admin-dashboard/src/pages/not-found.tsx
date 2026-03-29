import { Link } from "wouter";
import { AlertCircle, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background" dir="rtl">
      <div className="text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto">
          <AlertCircle className="w-10 h-10 text-rose-400" />
        </div>
        <div>
          <h1 className="text-6xl font-black text-white mb-2">404</h1>
          <p className="text-xl font-bold text-muted-foreground">الصفحة غير موجودة</p>
        </div>
        <Link href="/" className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-white font-bold px-6 py-3 rounded-xl transition-colors">
          <ArrowRight className="w-4 h-4" />
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}
