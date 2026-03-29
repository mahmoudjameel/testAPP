import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Gamepad2, Plus, Edit2, Trash2, Eye, EyeOff, Mic2, MessageCircle, Layers } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type GameType = "room" | "chat" | "standalone";
type GameStatus = "active" | "inactive";

interface Game {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  type: GameType;
  status: GameStatus;
  emoji: string;
  players: string;
  tags: string[];
}

const TYPE_CONFIG: Record<GameType, { label: string; icon: any; color: string; bg: string }> = {
  room: { label: "غرفة صوتية", icon: Mic2, color: "text-purple-400", bg: "bg-purple-500/10" },
  chat: { label: "دردشة ثنائية", icon: MessageCircle, color: "text-blue-400", bg: "bg-blue-500/10" },
  standalone: { label: "لعبة مستقلة", icon: Layers, color: "text-emerald-400", bg: "bg-emerald-500/10" },
};

const INITIAL_GAMES: Game[] = [
  { id: "g1", name: "Truth or Dare", nameAr: "الحقيقة أم التحدي", description: "لعبة تفاعلية للمجموعات", type: "room", status: "active", emoji: "🎯", players: "2-12", tags: ["مجموعات", "تسلية"] },
  { id: "g2", name: "Who Knows Me?", nameAr: "من يعرفني؟", description: "اختبر معرفة أصدقائك بك", type: "room", status: "active", emoji: "🧠", players: "2-8", tags: ["معرفة", "مجموعات"] },
  { id: "g3", name: "Word Chain", nameAr: "سلسلة الكلمات", description: "لعبة اللغة والتنافس السريع", type: "chat", status: "active", emoji: "🔤", players: "2", tags: ["كلمات", "ثنائي"] },
  { id: "g4", name: "Emoji Quiz", nameAr: "تحدي الإيموجي", description: "خمّن الكلمة من الإيموجي", type: "chat", status: "active", emoji: "😎", players: "2", tags: ["إيموجي", "ألغاز"] },
  { id: "g5", name: "Love Meter", nameAr: "عداد الحب", description: "اختبار التوافق الترفيهي", type: "standalone", status: "active", emoji: "💕", players: "1", tags: ["توافق", "ترفيه"] },
  { id: "g6", name: "Personality Test", nameAr: "اختبار الشخصية", description: "اكتشف شخصيتك الحقيقية", type: "standalone", status: "inactive", emoji: "🌟", players: "1", tags: ["شخصية", "اختبار"] },
];

const EMPTY_GAME: Omit<Game, "id"> = {
  name: "", nameAr: "", description: "", type: "room", status: "active", emoji: "🎮", players: "2-8", tags: [],
};

export default function GamesPage() {
  const { toast } = useToast();
  const [games, setGames] = useState<Game[]>(INITIAL_GAMES);
  const [activeTab, setActiveTab] = useState<"all" | GameType>("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editGame, setEditGame] = useState<Game | null>(null);
  const [formData, setFormData] = useState<Omit<Game, "id">>(EMPTY_GAME);
  const [tagInput, setTagInput] = useState("");

  const filtered = games.filter(g => activeTab === "all" || g.type === activeTab);

  const openCreate = () => {
    setEditGame(null);
    setFormData(EMPTY_GAME);
    setTagInput("");
    setShowDialog(true);
  };

  const openEdit = (g: Game) => {
    setEditGame(g);
    setFormData({ name: g.name, nameAr: g.nameAr, description: g.description, type: g.type, status: g.status, emoji: g.emoji, players: g.players, tags: [...g.tags] });
    setTagInput("");
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!formData.nameAr || !formData.name) return;
    if (editGame) {
      setGames(prev => prev.map(g => g.id === editGame.id ? { ...formData, id: g.id } : g));
      toast({ title: "تم التعديل", description: "تم تعديل اللعبة بنجاح" });
    } else {
      setGames(prev => [...prev, { ...formData, id: `g${Date.now()}` }]);
      toast({ title: "تم الإضافة", description: "تم إضافة اللعبة بنجاح" });
    }
    setShowDialog(false);
  };

  const handleDelete = (id: string) => {
    setGames(prev => prev.filter(g => g.id !== id));
    toast({ title: "تم الحذف", description: "تم حذف اللعبة" });
  };

  const toggleStatus = (id: string) => {
    setGames(prev => prev.map(g => g.id === id
      ? { ...g, status: g.status === "active" ? "inactive" : "active" }
      : g
    ));
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !formData.tags.includes(t)) {
      setFormData(f => ({ ...f, tags: [...f.tags, t] }));
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setFormData(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }));
  };

  const TABS = [
    { key: "all", label: "جميع الألعاب", count: games.length },
    { key: "room", label: "غرف صوتية", count: games.filter(g => g.type === "room").length },
    { key: "chat", label: "دردشة ثنائية", count: games.filter(g => g.type === "chat").length },
    { key: "standalone", label: "مستقلة", count: games.filter(g => g.type === "standalone").length },
  ] as const;

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20">
            <Gamepad2 className="w-7 h-7 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">إدارة الألعاب</h1>
            <p className="text-muted-foreground text-sm mt-0.5">أضف وأدر الألعاب للغرف والدردشات</p>
          </div>
        </div>
        <Button onClick={openCreate} className="bg-primary hover:bg-primary/90 gap-2">
          <Plus className="w-4 h-4" /> إضافة لعبة
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "ألعاب الغرف", value: games.filter(g => g.type === "room").length, icon: Mic2, color: "text-purple-400", bg: "bg-purple-500/10" },
          { label: "ألعاب الدردشة", value: games.filter(g => g.type === "chat").length, icon: MessageCircle, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "ألعاب مستقلة", value: games.filter(g => g.type === "standalone").length, icon: Layers, color: "text-emerald-400", bg: "bg-emerald-500/10" },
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

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === tab.key
                ? "bg-primary text-white shadow-lg shadow-primary/30"
                : "bg-white/5 text-muted-foreground hover:text-white hover:bg-white/10"
            }`}
          >
            {tab.label}
            <span className={`mr-2 text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? "bg-white/20" : "bg-white/10"}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(game => {
          const typeConf = TYPE_CONFIG[game.type];
          const TypeIcon = typeConf.icon;
          return (
            <Card key={game.id} className={`group relative overflow-hidden border border-white/10 hover:border-primary/30 transition-all duration-300 ${game.status === "inactive" ? "opacity-60" : ""}`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{game.emoji}</span>
                    <div>
                      <h3 className="font-black text-white text-base">{game.nameAr}</h3>
                      <p className="text-xs text-muted-foreground">{game.name}</p>
                    </div>
                  </div>
                  <div className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${typeConf.bg} ${typeConf.color}`}>
                    <TypeIcon className="w-3 h-3" />
                    {typeConf.label}
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-4">{game.description}</p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {game.tags.map(tag => (
                    <span key={tag} className="px-2 py-0.5 rounded-full bg-white/5 text-xs text-muted-foreground border border-white/10">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">اللاعبون: {game.players}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStatus(game.id)}
                      className={`p-1.5 rounded-lg transition-colors ${game.status === "active" ? "text-emerald-400 hover:bg-emerald-500/10" : "text-muted-foreground hover:bg-white/5"}`}
                      title={game.status === "active" ? "إخفاء" : "إظهار"}
                    >
                      {game.status === "active" ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => openEdit(game)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(game.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Add new card */}
        <button
          onClick={openCreate}
          className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed border-white/10 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 group"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus className="w-6 h-6 text-primary" />
          </div>
          <span className="text-sm font-semibold text-muted-foreground group-hover:text-white">إضافة لعبة جديدة</span>
        </button>
      </div>

      {/* Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent onClose={() => setShowDialog(false)} className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black">
              {editGame ? "تعديل اللعبة" : "إضافة لعبة جديدة"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pl-1">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/80">الاسم بالعربية *</label>
                <Input value={formData.nameAr} onChange={e => setFormData(f => ({ ...f, nameAr: e.target.value }))} placeholder="اسم اللعبة..." className="bg-black/30 h-9 text-sm" dir="rtl" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/80">الاسم بالإنجليزية</label>
                <Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="Game name..." className="bg-black/30 h-9 text-sm" dir="ltr" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/80">الوصف</label>
              <Input value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="وصف مختصر للعبة..." className="bg-black/30 h-9 text-sm" dir="rtl" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/80">نوع اللعبة</label>
                <select value={formData.type} onChange={e => setFormData(f => ({ ...f, type: e.target.value as GameType }))} className="w-full h-9 px-3 rounded-xl border border-white/10 bg-black/30 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary" dir="rtl">
                  <option value="room">غرفة صوتية</option>
                  <option value="chat">دردشة ثنائية</option>
                  <option value="standalone">مستقلة</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-white/80">عدد اللاعبين</label>
                <Input value={formData.players} onChange={e => setFormData(f => ({ ...f, players: e.target.value }))} placeholder="مثال: 2-8" className="bg-black/30 h-9 text-sm" dir="ltr" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/80">الإيموجي</label>
              <div className="flex gap-2 flex-wrap">
                {["🎮","🎯","🧩","🎲","🃏","🎭","🏆","⚡","💎","🌟","💕","🔥","🎪","🎨","🧠","🔤","😎","🎵"].map(em => (
                  <button
                    key={em}
                    onClick={() => setFormData(f => ({ ...f, emoji: em }))}
                    className={`w-8 h-8 rounded-lg text-lg flex items-center justify-center transition-all ${formData.emoji === em ? "bg-primary/20 border border-primary" : "bg-white/5 hover:bg-white/10 border border-transparent"}`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/80">التصنيفات</label>
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addTag()}
                  placeholder="أضف تصنيف..."
                  className="bg-black/30 h-9 text-sm flex-1"
                  dir="rtl"
                />
                <Button size="sm" variant="outline" onClick={addTag} className="h-9 px-3">إضافة</Button>
              </div>
              <div className="flex gap-1.5 flex-wrap mt-1">
                {formData.tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary">
                    #{tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-red-400 transition-colors">✕</button>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-white/80">الحالة</label>
              <div className="flex gap-2">
                {[{ v: "active", l: "نشط" }, { v: "inactive", l: "معطل" }].map(opt => (
                  <button
                    key={opt.v}
                    onClick={() => setFormData(f => ({ ...f, status: opt.v as GameStatus }))}
                    className={`flex-1 py-2 rounded-xl border text-sm font-bold transition-all ${formData.status === opt.v ? "border-primary bg-primary/10 text-primary" : "border-white/10 text-muted-foreground"}`}
                  >
                    {opt.l}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="flex gap-2 justify-start">
            <Button onClick={handleSave} disabled={!formData.nameAr} className="bg-primary hover:bg-primary/90">
              {editGame ? "حفظ التعديلات" : "إضافة اللعبة"}
            </Button>
            <Button variant="ghost" onClick={() => setShowDialog(false)}>إلغاء</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
