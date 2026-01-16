import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Loader2, FileText, Calendar, Droplet } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { data: analyses, isLoading } = trpc.analysis.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center" dir="rtl">
        <Card className="p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold mb-4">مطلوب تسجيل الدخول</h2>
          <p className="text-muted-foreground mb-6">
            الرجاء تسجيل الدخول لعرض لوحة التحكم
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg">تسجيل الدخول</Button>
          </a>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30" dir="rtl">
      {/* Navigation */}
      <nav className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowRight className="ml-2 h-4 w-4" />
                العودة للرئيسية
              </Button>
            </Link>
            <Link href="/analyzer">
              <Button>تحليل جديد</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">لوحة التحكم</h1>
            <p className="text-muted-foreground">
              مرحباً بعودتك، {user?.name || 'مستخدم'}
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FileText className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي التحليلات</p>
                  <p className="text-2xl font-bold">
                    {isLoading ? '...' : analyses?.length || 0}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-green-100 text-green-600 flex items-center justify-center">
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">هذا الشهر</p>
                  <p className="text-2xl font-bold">
                    {isLoading ? '...' : analyses?.filter(a => {
                      const date = new Date(a.createdAt);
                      const now = new Date();
                      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
                    }).length || 0}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                  <Droplet className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي المساحة المحللة</p>
                  <p className="text-2xl font-bold">
                    {isLoading ? '...' : analyses?.reduce((sum, a) => sum + a.realArea, 0).toFixed(0) || 0} م²
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Analyses */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">التحليلات الأخيرة</h2>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : analyses && analyses.length > 0 ? (
              <div className="space-y-4">
                {analyses.slice(0, 10).map((analysis) => (
                  <div
                    key={analysis.id}
                    className="flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <img
                      src={analysis.imageUrl}
                      alt="تحليل"
                      className="w-16 h-16 rounded object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium">
                        تحليل #{analysis.id}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(analysis.createdAt).toLocaleDateString('ar-SA')} في{' '}
                        {new Date(analysis.createdAt).toLocaleTimeString('ar-SA')}
                      </p>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-medium">{analysis.realArea.toFixed(2)} م²</p>
                      <p className="text-xs text-muted-foreground">{analysis.mass.toFixed(2)} كجم</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Droplet className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">لا توجد تحليلات بعد</p>
                <Link href="/analyzer">
                  <Button>ابدأ تحليلك الأول</Button>
                </Link>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
