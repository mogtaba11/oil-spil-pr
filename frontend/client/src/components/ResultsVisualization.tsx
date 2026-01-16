import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Plot from 'react-plotly.js';
import { Download, Printer } from "lucide-react";

interface ResultsVisualizationProps {
  results: {
    pixelArea: number;
    gsd: number;
    realArea: number;
    volume: number;
    mass: number;
    tons: number;
    depth: number;
    density: number;
    droneHeight: number;
    imageWidth: number;
    imageHeight: number;
  };
}

export default function ResultsVisualization({ results }: ResultsVisualizationProps) {
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `oil-spill-analysis-${Date.now()}.json`;
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  // Generate 3D surface data
  const generate3DSurfaceData = () => {
    const gridSize = 20;
    const x = Array.from({ length: gridSize }, (_, i) => i);
    const y = Array.from({ length: gridSize }, (_, i) => i);
    
    const z = Array.from({ length: gridSize }, (_, i) =>
      Array.from({ length: gridSize }, (_, j) => {
        const distance = Math.sqrt(
          Math.pow(i - gridSize / 2, 2) + Math.pow(j - gridSize / 2, 2)
        );
        return results.depth * Math.exp(-(distance * distance) / (2 * (gridSize / 4) * (gridSize / 4)));
      })
    );

    return { x, y, z };
  };

  const surfaceData = generate3DSurfaceData();

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Results Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="p-6 text-center">
          <div className="text-sm text-muted-foreground mb-2">المساحة</div>
          <div className="text-3xl font-bold text-blue-600">{results.realArea.toFixed(2)}</div>
          <div className="text-xs text-muted-foreground mt-1">م²</div>
        </Card>

        <Card className="p-6 text-center">
          <div className="text-sm text-muted-foreground mb-2">الحجم</div>
          <div className="text-3xl font-bold text-green-600">{results.volume.toFixed(3)}</div>
          <div className="text-xs text-muted-foreground mt-1">م³</div>
        </Card>

        <Card className="p-6 text-center">
          <div className="text-sm text-muted-foreground mb-2">الكتلة</div>
          <div className="text-3xl font-bold text-orange-600">{results.mass.toFixed(2)}</div>
          <div className="text-xs text-muted-foreground mt-1">كجم</div>
        </Card>

        <Card className="p-6 text-center">
          <div className="text-sm text-muted-foreground mb-2">الأطنان</div>
          <div className="text-3xl font-bold text-red-600">{results.tons.toFixed(3)}</div>
          <div className="text-xs text-muted-foreground mt-1">طن متري</div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">مخطط المقارنة</h3>
          <Plot
            data={[
              {
                x: ['المساحة (م²)', 'الحجم (م³)', 'الكتلة (كجم)', 'الأطنان (ط)'],
                y: [results.realArea, results.volume, results.mass, results.tons],
                type: 'bar',
                marker: {
                  color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'],
                },
              },
            ]}
            layout={{
              autosize: true,
              margin: { l: 50, r: 20, t: 20, b: 80 },
              xaxis: { title: { text: 'المقاييس' } },
              yaxis: { title: { text: 'القيمة' } },
              paper_bgcolor: 'rgba(0,0,0,0)',
              plot_bgcolor: 'rgba(0,0,0,0)',
            }}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: '100%', height: '300px' }}
          />
        </Card>

        {/* Pie Chart */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">التوزيع</h3>
          <Plot
            data={[
              {
                labels: ['المساحة', 'الحجم', 'الكتلة'],
                values: [results.realArea, results.volume, results.mass],
                type: 'pie',
                marker: {
                  colors: ['#3b82f6', '#10b981', '#f59e0b'],
                },
              },
            ]}
            layout={{
              autosize: true,
              margin: { l: 20, r: 20, t: 20, b: 20 },
              paper_bgcolor: 'rgba(0,0,0,0)',
              plot_bgcolor: 'rgba(0,0,0,0)',
            }}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: '100%', height: '300px' }}
          />
        </Card>
      </div>

      {/* 3D Surface Plot */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">تصور ثلاثي الأبعاد لبقعة النفط</h3>
        <Plot
          data={[
            {
              x: surfaceData.x,
              y: surfaceData.y,
              z: surfaceData.z,
              type: 'surface',
              colorscale: 'Viridis',
            },
          ]}
          layout={{
            autosize: true,
            margin: { l: 0, r: 0, t: 0, b: 0 },
            scene: {
              xaxis: { title: { text: 'الموقع X (م)' } },
              yaxis: { title: { text: 'الموقع Y (م)' } },
              zaxis: { title: { text: 'العمق (م)' } },
            },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
          }}
          config={{ responsive: true, displayModeBar: false }}
          style={{ width: '100%', height: '500px' }}
        />
      </Card>

      {/* Detailed Information */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">معلومات تفصيلية</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-muted/50">
            <div className="text-sm text-muted-foreground">GSD (مسافة العينة الأرضية)</div>
            <div className="text-lg font-semibold">{results.gsd.toFixed(6)} م/بكسل</div>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <div className="text-sm text-muted-foreground">مساحة البكسل</div>
            <div className="text-lg font-semibold">{results.pixelArea.toFixed(0)} بكسل</div>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <div className="text-sm text-muted-foreground">ارتفاع الدرون</div>
            <div className="text-lg font-semibold">{results.droneHeight} م</div>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <div className="text-sm text-muted-foreground">متوسط العمق</div>
            <div className="text-lg font-semibold">{results.depth} م</div>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <div className="text-sm text-muted-foreground">كثافة النفط</div>
            <div className="text-lg font-semibold">{results.density} كجم/م³</div>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <div className="text-sm text-muted-foreground">حجم الصورة</div>
            <div className="text-lg font-semibold">{results.imageWidth} × {results.imageHeight}</div>
          </div>
        </div>
      </Card>

      {/* Export Buttons */}
      <div className="flex gap-4 justify-center">
        <Button onClick={handleExportJSON} variant="outline">
          <Download className="ml-2 h-4 w-4" />
          تصدير JSON
        </Button>
        <Button onClick={handlePrint} variant="outline">
          <Printer className="ml-2 h-4 w-4" />
          طباعة التقرير
        </Button>
      </div>
    </div>
  );
}
