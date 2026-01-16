import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Upload, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { processOilSpillImage, calculateGSD, calculateRealArea, calculateVolume, calculateMass, calculateTons } from "@/lib/opencv";
import ResultsVisualization from "@/components/ResultsVisualization";

export default function Analyzer() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [droneHeight, setDroneHeight] = useState("");
  const [sensorWidth, setSensorWidth] = useState("");
  const [focalLength, setFocalLength] = useState("");
  const [depth, setDepth] = useState("");
  const [density, setDensity] = useState("873");
  const [customDensity, setCustomDensity] = useState("");
  const [results, setResults] = useState<any>(null);
  const [opencvLoaded, setOpencvLoaded] = useState(false);

  useEffect(() => {
    // Load OpenCV.js
    const script = document.createElement('script');
    script.src = 'https://docs.opencv.org/4.5.1/opencv.js';
    script.async = true;
    script.onload = () => {
      // Wait for cv to be ready
      const checkCV = setInterval(() => {
        if (window.cv && window.cv.Mat) {
          clearInterval(checkCV);
          setOpencvLoaded(true);
          toast.success('تم تحميل محرك معالجة الصور');
        }
      }, 100);
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const createAnalysisMutation = trpc.analysis.create.useMutation();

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
            الرجاء تسجيل الدخول لاستخدام محلل بقع النفط
          </p>
          <a href={getLoginUrl()}>
            <Button size="lg">تسجيل الدخول</Button>
          </a>
        </Card>
      </div>
    );
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('الرجاء اختيار ملف صورة صالح');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    // Validation
    if (!imageFile) {
      toast.error('الرجاء رفع صورة');
      return;
    }
    if (!droneHeight || !sensorWidth || !focalLength || !depth) {
      toast.error('الرجاء ملء جميع الحقول المطلوبة');
      return;
    }
    if (!opencvLoaded) {
      toast.error('محرك معالجة الصور لا يزال يتم تحميله. الرجاء الانتظار...');
      return;
    }

    setProcessing(true);
    toast.info('جاري معالجة الصورة... قد يستغرق هذا بضع ثوانٍ');

    try {
      // Create image element from file
      const img = new Image();
      img.src = imagePreview!;
      
      await new Promise((resolve) => {
        img.onload = resolve;
      });

      // Process image with OpenCV
      const processingResult = await processOilSpillImage(img);

      // Calculate GSD
      const gsd = calculateGSD(
        parseFloat(droneHeight),
        parseFloat(sensorWidth),
        parseFloat(focalLength),
        processingResult.imageWidth
      );

      // Calculate real area
      const realArea = calculateRealArea(processingResult.pixelArea, gsd);

      // Calculate volume
      const volume = calculateVolume(realArea, parseFloat(depth));

      // Get density
      const finalDensity = density === 'custom' ? parseFloat(customDensity) : parseFloat(density);

      // Calculate mass
      const mass = calculateMass(volume, finalDensity);

      // Calculate tons
      const tons = calculateTons(mass);

      const analysisResults = {
        imageData: imagePreview!,
        imageWidth: processingResult.imageWidth,
        imageHeight: processingResult.imageHeight,
        droneHeight: parseFloat(droneHeight),
        sensorWidth: parseFloat(sensorWidth),
        focalLength: parseFloat(focalLength),
        depth: parseFloat(depth),
        density: finalDensity,
        oilType: density === 'custom' ? 'مخصص' : density,
        pixelArea: processingResult.pixelArea,
        gsd,
        realArea,
        volume,
        mass,
        tons,
      };

      setResults(analysisResults);

      // Save to database
      await createAnalysisMutation.mutateAsync(analysisResults);

      setProcessing(false);
      toast.success('اكتمل التحليل!');
    } catch (error) {
      console.error('Analysis error:', error);
      setProcessing(false);
      toast.error('فشل تحليل الصورة. الرجاء المحاولة مرة أخرى.');
    }
  };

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
            <Link href="/dashboard">
              <Button variant="outline">لوحة التحكم</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">محلل بقع النفط</h1>
          <p className="text-muted-foreground mb-8">
            ارفع صورة وأدخل المواصفات لتحليل بقعة النفط
          </p>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Column - Image Upload */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">1. رفع الصورة</h2>
              
              {!imagePreview ? (
                <div
                  className="border-2 border-dashed rounded-lg p-12 text-center cursor-pointer hover:border-primary transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium mb-1">انقر للرفع أو اسحب وأفلت</p>
                  <p className="text-xs text-muted-foreground">PNG، JPG، GIF حتى 10 ميجابايت</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <img
                    src={imagePreview}
                    alt="معاينة"
                    className="w-full rounded-lg border"
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                  >
                    إزالة الصورة
                  </Button>
                </div>
              )}
            </Card>

            {/* Right Column - Specifications */}
            <div className="space-y-6">
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">2. مواصفات الدرون</h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="droneHeight">ارتفاع الدرون (متر)</Label>
                    <Input
                      id="droneHeight"
                      type="number"
                      placeholder="مثال: 120"
                      value={droneHeight}
                      onChange={(e) => setDroneHeight(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="sensorWidth">عرض المستشعر (ملم)</Label>
                    <Select value={sensorWidth} onValueChange={setSensorWidth}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر موديل الدرون" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="6.3">DJI Mavic Pro (6.3mm)</SelectItem>
                        <SelectItem value="6.17">DJI Air 2S (6.17mm)</SelectItem>
                        <SelectItem value="6.3-mini">DJI Mini 3 Pro (6.3mm)</SelectItem>
                        <SelectItem value="5.4">Parrot Anafi (5.4mm)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="focalLength">البعد البؤري (ملم)</Label>
                    <Select value={focalLength} onValueChange={setFocalLength}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر موديل الدرون" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="4.74">DJI Mavic Pro (4.74mm)</SelectItem>
                        <SelectItem value="5.4">DJI Air 2S (5.4mm)</SelectItem>
                        <SelectItem value="4.4">DJI Mini 3 Pro (4.4mm)</SelectItem>
                        <SelectItem value="3.07">Parrot Anafi (3.07mm)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">3. خصائص النفط</h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="depth">متوسط العمق (متر)</Label>
                    <Input
                      id="depth"
                      type="number"
                      step="0.01"
                      placeholder="مثال: 0.05"
                      value={depth}
                      onChange={(e) => setDepth(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="density">نوع النفط / الكثافة</Label>
                    <Select value={density} onValueChange={setDensity}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="873">نفط خام (API 30) - 873 كجم/م³</SelectItem>
                        <SelectItem value="830">ديزل - 830 كجم/م³</SelectItem>
                        <SelectItem value="740">بنزين - 740 كجم/م³</SelectItem>
                        <SelectItem value="990">زيت وقود ثقيل - 990 كجم/م³</SelectItem>
                        <SelectItem value="custom">كثافة مخصصة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {density === 'custom' && (
                    <div>
                      <Label htmlFor="customDensity">كثافة مخصصة (كجم/م³)</Label>
                      <Input
                        id="customDensity"
                        type="number"
                        placeholder="700-1000"
                        value={customDensity}
                        onChange={(e) => setCustomDensity(e.target.value)}
                      />
                    </div>
                  )}
                </div>
              </Card>

              <Button
                className="w-full"
                size="lg"
                onClick={handleAnalyze}
                disabled={processing}
              >
                {processing ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    جاري المعالجة...
                  </>
                ) : (
                  'تحليل الصورة'
                )}
              </Button>
            </div>
          </div>

          {/* Results Section */}
          {results && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold mb-6">نتائج التحليل</h2>
              <ResultsVisualization results={results} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
