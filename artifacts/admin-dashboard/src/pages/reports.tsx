import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flag, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  spam: "سبام",
  harassment: "تحرش",
  inappropriate: "محتوى غير لائق",
  scam: "احتيال",
};

const MOCK_REPORTS = [
  { id: "rep1", reporter: "أحمد الكريم", reported: "ناصر العلي", reason: "إرسال محتوى مسيء وصور غير لائقة", type: "inappropriate", status: "pending", createdAt: new Date().toISOString() },
  { id: "rep2", reporter: "سارة المحمد", reported: "خالد المنصور", reason: "يطلب معلومات شخصية ومالية", type: "scam", status: "pending", createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: "rep3", reporter: "ريم العتيبي", reported: "فيصل الدوسري", reason: "إرسال رسائل مزعجة متكررة", type: "spam", status: "resolved", createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "rep4", reporter: "نور الهاشمي", reported: "محمد القحطاني", reason: "سلوك مسيء وكلام نابٍ", type: "harassment", status: "pending", createdAt: new Date(Date.now() - 7200000).toISOString() },
];

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  pending: { label: "معلق", color: "text-yellow-400", bg: "bg-yellow-500/10" },
  resolved: { label: "تم الحل", color: "text-emerald-400", bg: "bg-emerald-500/10" },
  dismissed: { label: "مرفوض", color: "text-muted-foreground", bg: "bg-white/5" },
};

export default function ReportsPage() {
  const pending = MOCK_REPORTS.filter(r => r.status === "pending");
  const resolved = MOCK_REPORTS.filter(r => r.status === "resolved");

  return (
    <AdminLayout>
      <div className="flex items-center gap-4">
        <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20">
          <Flag className="w-7 h-7 text-rose-400" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">البلاغات والإشراف</h1>
          <p className="text-muted-foreground text-sm mt-0.5">مراجعة البلاغات واتخاذ الإجراءات</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "معلقة", value: pending.length, icon: AlertTriangle, color: "text-yellow-400", bg: "bg-yellow-500/10" },
          { label: "تم حلها", value: resolved.length, icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { label: "الكلي", value: MOCK_REPORTS.length, icon: Flag, color: "text-rose-400", bg: "bg-rose-500/10" },
        ].map((s, i) => (
          <Card key={i}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`text-2xl font-black ${s.color} mt-1`}>{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="p-5">
          <h2 className="text-base font-bold text-white mb-4">البلاغات</h2>
          <div className="space-y-3">
            {MOCK_REPORTS.map(report => {
              const statusConf = STATUS_CONFIG[report.status];
              return (
                <div key={report.id} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                  <div className={`p-2 rounded-xl shrink-0 ${report.status === "pending" ? "bg-rose-500/10" : "bg-white/5"}`}>
                    <Flag className={`w-4 h-4 ${report.status === "pending" ? "text-rose-400" : "text-muted-foreground"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-sm font-semibold text-white">{report.reporter}</span>
                      <span className="text-muted-foreground text-xs">أبلغ عن</span>
                      <span className="text-sm font-semibold text-rose-400">{report.reported}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${statusConf.bg} ${statusConf.color}`}>{statusConf.label}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs bg-white/5 text-muted-foreground">{TYPE_LABELS[report.type]}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{report.reason}</p>
                  </div>
                  {report.status === "pending" && (
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" variant="outline" className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 text-xs h-8 px-2">
                        <CheckCircle className="w-3.5 h-3.5 ml-1" /> قبول
                      </Button>
                      <Button size="sm" variant="outline" className="border-white/10 text-muted-foreground text-xs h-8 px-2">
                        <XCircle className="w-3.5 h-3.5 ml-1" /> رفض
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}
