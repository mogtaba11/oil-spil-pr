import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { Droplet, BarChart3, Database, Shield, Zap, Globe } from "lucide-react";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  return (
    <div className="min-h-screen" dir="rtl">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplet className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">محلل بقع النفط الاحترافي</span>
            </div>
            <div className="flex items-center gap-4">
              {loading ? (
                <div className="h-10 w-24 bg-muted animate-pulse rounded-md" />
              ) : isAuthenticated ? (
                <>
                  <Link href="/dashboard">
                    <Button variant="ghost">لوحة التحكم</Button>
                  </Link>
                  <Link href="/analyzer">
                    <Button>ابدأ التحليل</Button>
                  </Link>
                </>
              ) : (
                <a href={getLoginUrl()}>
                  <Button>تسجيل الدخول</Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              تحليل متقدم لبقع النفط المتسربة
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              حلل صور بقع النفط باستخدام أحدث تقنيات الرؤية الحاسوبية والحسابات العلمية الدقيقة. 
              احصل على قياسات دقيقة للمساحة والحجم والكتلة في ثوانٍ معدودة.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              {isAuthenticated ? (
                <Link href="/analyzer">
                  <Button size="lg" className="text-lg px-8">
                    <Zap className="ml-2 h-5 w-5" />
                    ابدأ التحليل الآن
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" className="text-lg px-8">
                    <Zap className="ml-2 h-5 w-5" />
                    ابدأ مجاناً
                  </Button>
                </a>
              )}
              <a href="#features">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  اعرف المزيد
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">ميزات قوية</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              كل ما تحتاجه لتحليل احترافي لبقع النفط
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                <Droplet className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">معالجة صور متقدمة</h3>
              <p className="text-muted-foreground">
                يستخدم OpenCV.js مع تقنية HSV Color Segmentation للكشف الدقيق عن بقع النفط
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-green-100 text-green-600 flex items-center justify-center mb-4">
                <BarChart3 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">حسابات علمية دقيقة</h3>
              <p className="text-muted-foreground">
                حسابات دقيقة بناءً على GSD لقياس المساحة والحجم والكتلة
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">رسوم بيانية ثلاثية الأبعاد</h3>
              <p className="text-muted-foreground">
                رسوم بيانية تفاعلية ثلاثية الأبعاد بواسطة Plotly.js لتحليل شامل للبيانات
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center mb-4">
                <Database className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">سجل التحليلات</h3>
              <p className="text-muted-foreground">
                احفظ وصل إلى جميع تحليلاتك السابقة مع التفاصيل الكاملة
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-red-100 text-red-600 flex items-center justify-center mb-4">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">آمن وخاص</h3>
              <p className="text-muted-foreground">
                بياناتك مشفرة ومحفوظة بأمان مع مصادقة Manus OAuth
              </p>
            </div>

            <div className="p-6 rounded-lg border bg-card hover:shadow-lg transition-shadow">
              <div className="h-12 w-12 rounded-lg bg-cyan-100 text-cyan-600 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">سريع ومتجاوب</h3>
              <p className="text-muted-foreground">
                محسّن لجميع الأجهزة مع نتائج فورية وأداء سلس
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">هل أنت مستعد للبدء؟</h2>
          <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
            انضم إلى الباحثين والمتخصصين البيئيين الذين يستخدمون أداة تحليل بقع النفط المتقدمة
          </p>
          {isAuthenticated ? (
            <Link href="/analyzer">
              <Button size="lg" variant="secondary" className="text-lg px-8">
                انتقل إلى المحلل
              </Button>
            </Link>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" variant="secondary" className="text-lg px-8">
                سجل الآن
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t bg-muted/30">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2025 محلل بقع النفط الاحترافي. مبني بتقنية الذكاء الاصطناعي المتقدمة.</p>
        </div>
      </footer>
    </div>
  );
}
