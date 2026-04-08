import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import { Search, X, Info, ExternalLink, Building2, Tag, Download, FileImage, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';

interface TreeData {
  name: string;
  value?: number;
  children?: TreeData[];
  itemStyle?: {
    color?: string;
    borderColor?: string;
    borderWidth?: number;
    shadowBlur?: number;
    shadowColor?: string;
  };
  label?: {
    color?: string;
    fontWeight?: string | number;
  };
}

const LEVEL_COLORS = [
  '#3b82f6', // Level 0: Blue (Root)
  '#8b5cf6', // Level 1: Violet (Sectors)
  '#f59e0b', // Level 2: Amber (Groups)
  '#ef4444', // Level 3: Red (Sub-Industries)
  '#10b981', // Level 4: Emerald (Companies)
];

const enrichData = (node: TreeData, depth: number = 0): TreeData => {
  const color = LEVEL_COLORS[Math.min(depth, LEVEL_COLORS.length - 1)];
  const enrichedNode: TreeData = {
    ...node,
    itemStyle: {
      color: color,
      borderColor: '#fff',
      borderWidth: 2,
      shadowBlur: 8,
      shadowColor: `${color}44`,
    },
    label: {
      color: depth === 0 ? '#1e293b' : '#475569',
      fontWeight: depth === 0 ? 'bold' : (node.children ? 600 : 400),
    }
  };

  if (node.children) {
    enrichedNode.children = node.children.map(child => enrichData(child, depth + 1));
  }

  return enrichedNode;
};

const data: TreeData = {
  name: 'هيكل تصنيف القطاعات (GICS)',
  children: [
    {
      name: '10 – الطاقة',
      children: [
        {
          name: 'معدات وخدمات الطاقة',
          children: [
            { 
              name: 'حفر النفط والغاز',
              children: [
                { name: 'أرامكو السعودية' },
                { name: 'ExxonMobil' },
                { name: 'TotalEnergies' }
              ]
            },
            { 
              name: 'معدات وخدمات النفط والغاز',
              children: [
                { name: 'أرامكو السعودية' },
                { name: 'ExxonMobil' },
                { name: 'TotalEnergies' }
              ]
            }
          ]
        },
        {
          name: 'النفط والغاز والوقود الاستهلاكي',
          children: [
            { 
              name: 'النفط والغاز المتكامل',
              children: [
                { name: 'أدنوك' },
                { name: 'Shell plc' },
                { name: 'ConocoPhillips' }
              ]
            },
            { 
              name: 'استكشاف وإنتاج النفط والغاز',
              children: [
                { name: 'أدنوك' },
                { name: 'Shell plc' },
                { name: 'ConocoPhillips' }
              ]
            },
            { name: 'تكرير وتسويق النفط والغاز' },
            { name: 'تخزين ونقل النفط والغاز' },
            { name: 'الفحم والوقود الاستهلاكي' }
          ]
        }
      ]
    },
    {
      name: '15 – المواد',
      children: [
        {
          name: 'المواد الكيميائية',
          children: [
            { 
              name: 'المواد الكيميائية الأساسية',
              children: [
                { name: 'Linde plc' },
                { name: 'BASF SE' },
                { name: 'Dow Inc.' }
              ]
            },
            { name: 'المواد الكيميائية المتنوعة' },
            { name: 'الأسمدة والمواد الكيميائية الزراعية' },
            { name: 'الغازات الصناعية' },
            { name: 'المواد الكيميائية المتخصصة' }
          ]
        },
        {
          name: 'مواد البناء',
          children: [
            { 
              name: 'مواد البناء',
              children: [
                { name: 'UltraTech Cement' },
                { name: 'Holcim' },
                { name: 'Cemex' }
              ]
            }
          ]
        },
        {
          name: 'الحاويات والتغليف',
          children: [
            { 
              name: 'حاويات معدنية وزجاجية وبلاستيكية',
              children: [
                { name: 'International Paper' },
                { name: 'Smurfit Kappa' },
                { name: 'Berry Global' }
              ]
            },
            { name: 'منتجات ومواد التغليف الورقية والبلاستيكية' }
          ]
        },
        {
          name: 'المعادن والتعدين',
          children: [
            { 
              name: 'المعادن المتنوعة والتعدين',
              children: [
                { name: 'Glencore' },
                { name: 'BHP' },
                { name: 'Rio Tinto' }
              ]
            },
            { name: 'الألومنيوم' },
            { name: 'نحاس' },
            { name: 'ذهب' },
            { name: 'المعادن الثمينة' },
            { name: 'فضي' },
            { name: 'فُولاَذ' }
          ]
        },
        {
          name: 'منتجات الورق والغابات',
          children: [
            { 
              name: 'منتجات الغابات',
              children: [
                { name: 'UPM-Kymmene' },
                { name: 'Stora Enso' },
                { name: 'International Paper' }
              ]
            },
            { name: 'منتجات ورقية' }
          ]
        }
      ]
    },
    {
      name: '20 – الصناعات',
      children: [
        {
          name: 'الفضاء والدفاع',
          children: [
            { 
              name: 'الفضاء والدفاع',
              children: [
                { name: 'Lockheed Martin' },
                { name: 'BAE Systems' },
                { name: 'Northrop Grumman' }
              ]
            }
          ]
        },
        {
          name: 'المعدات الكهربائية',
          children: [
            { 
              name: 'المكونات والمعدات الكهربائية',
              children: [
                { name: 'Siemens' },
                { name: 'Schneider Electric' },
                { name: 'General Electric' }
              ]
            },
            { name: 'المعدات الكهربائية الثقيلة' }
          ]
        },
        {
          name: 'التكتلات الصناعية',
          children: [
            { 
              name: 'التكتلات الصناعية',
              children: [
                { name: 'Aditya Birla Group' },
                { name: 'Tata Group' },
                { name: 'Siemens' }
              ]
            }
          ]
        },
        {
          name: 'الآلات',
          children: [
            { 
              name: 'آلات البناء ومعدات النقل الثقيلة',
              children: [
                { name: 'Caterpillar Inc.' },
                { name: 'Komatsu' },
                { name: 'Hitachi Construction Machinery' }
              ]
            },
            { name: 'الآلات الزراعية' },
            { name: 'الآلات الصناعية واللوازم والمكونات' }
          ]
        },
        {
          name: 'شركات التجارة والموزعين',
          children: [
            { 
              name: 'شركات التجارة والموزعين',
              children: [
                { name: 'Toyota Tsusho' },
                { name: 'Thyssenkrupp Materials Services' },
                { name: 'Barloworld Limited' }
              ]
            }
          ]
        },
        {
          name: 'الشحن الجوي والخدمات اللوجستية',
          children: [
            { 
              name: 'الشحن الجوي والخدمات اللوجستية',
              children: [
                { name: 'DHL' },
                { name: 'UPS' },
                { name: 'DB Schenker' }
              ]
            },
            { name: 'شركات الطيران للركاب' },
            { name: 'النقل البحري' },
            { name: 'النقل بالسكك الحديدية' },
            { name: 'نقل البضائع البري' },
            { name: 'النقل البري للركاب' },
            { name: 'خدمات المطار' },
            { name: 'الطرق السريعة وخطوط السكك الحديدية' },
            { name: 'الموانئ والخدمات البحرية' }
          ]
        }
      ]
    },
    {
      name: '25 – السلع الاستهلاكية الكمالية',
      children: [
        {
          name: 'السيارات ومكوناتها',
          children: [
            { 
              name: 'شركات تصنيع السيارات',
              children: [
                { name: 'Toyota Motor Corporation' },
                { name: 'Volkswagen Group' },
                { name: 'Bosch' }
              ]
            },
            { name: 'مصنّعي الدراجات النارية' }
          ]
        },
        {
          name: 'السلع المعمرة والترفيهية',
          children: [
            { 
              name: 'الالكترونيات الاستهلاكية',
              children: [
                { name: 'Whirlpool Corporation' },
                { name: 'LG Electronics' },
                { name: 'Samsung Electronics' }
              ]
            },
            { name: 'مفروشات المنزل' },
            { name: 'بناء المنازل' },
            { name: 'الأجهزة المنزلية' },
            { name: 'الأدوات المنزلية والتخصصات' }
          ]
        },
        {
          name: 'الفنادق والمطاعم والترفيه',
          children: [
            { 
              name: 'الفنادق والمنتجعات',
              children: [
                { name: 'Marriott International' },
                { name: 'Hilton Worldwide' },
                { name: 'McDonald’s' }
              ]
            },
            { name: 'الكازينوهات والألعاب' },
            { name: 'مرافق الترفيه' },
            { name: 'المطاعم' }
          ]
        },
        {
          name: 'تجارة التجزئة والموزعون',
          children: [
            { 
              name: 'تجارة التجزئة واسعة النطاق',
              children: [
                { name: 'Walmart' },
                { name: 'Costco Wholesale' },
                { name: 'Zara (Inditex)' }
              ]
            },
            { name: 'تجارة الملابس بالتجزئة' },
            { name: 'تجارة التجزئة للكمبيوتر والإلكترونيات' },
            { name: 'تحسين المنزل بالتجزئة' },
            { name: 'تجارة التجزئة المتخصصة الأخرى' },
            { name: 'تجارة التجزئة للسيارات' },
            { name: 'تجارة التجزئة للأثاث المنزلي' }
          ]
        }
      ]
    }
  ]
};


export const TreeChart: React.FC = () => {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<string[]>([]);
  const [selectedNode, setSelectedNode] = useState<TreeData | null>(null);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const findNodes = (node: TreeData, term: string, results: string[] = []) => {
    if (node.name.toLowerCase().includes(term.toLowerCase())) {
      results.push(node.name);
    }
    if (node.children) {
      node.children.forEach(child => findNodes(child, term, results));
    }
    return results;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim() || !chartInstance.current) return;

    const results = findNodes(data, searchTerm);
    setSearchResults(results);

    if (results.length > 0) {
      // Find the first matching node and highlight it
      chartInstance.current.dispatchAction({
        type: 'highlight',
        seriesName: 'tree1',
        name: results[0]
      });

      // Optional: Logic to zoom/pan to the node if ECharts supports it easily via dispatchAction
      // For now, we'll focus on highlighting.
    }
  };

  const exportAsImage = () => {
    if (!chartInstance.current) return;
    const url = chartInstance.current.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#f8fafc'
    });
    const link = document.createElement('a');
    link.download = 'هيكل-تصنيف-القطاعات.png';
    link.href = url;
    link.click();
    setIsExportOpen(false);
  };

  const exportAsPDF = () => {
    if (!chartInstance.current) return;
    const url = chartInstance.current.getDataURL({
      type: 'png',
      pixelRatio: 2,
      backgroundColor: '#ffffff'
    });
    
    const width = chartInstance.current.getWidth();
    const height = chartInstance.current.getHeight();
    const orientation = width > height ? 'l' : 'p';
    
    const pdf = new jsPDF(orientation, 'px', [width, height]);
    pdf.addImage(url, 'PNG', 0, 0, width, height);
    pdf.save('هيكل-تصنيف-القطاعات.pdf');
    setIsExportOpen(false);
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
    if (chartInstance.current) {
      chartInstance.current.dispatchAction({
        type: 'downplay',
        seriesName: 'tree1'
      });
    }
  };

  useEffect(() => {
    if (!chartRef.current) return;

    const myChart = echarts.init(chartRef.current);
    chartInstance.current = myChart;
    myChart.showLoading();

    // Simulate loading
    setTimeout(() => {
      const enrichedData = enrichData(data);
      myChart.hideLoading();
      myChart.setOption({
        // ... existing option ...
        backgroundColor: '#f8fafc',
        tooltip: {
          trigger: 'item',
          triggerOn: 'mousemove',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: '#e2e8f0',
          borderWidth: 1,
          padding: [10, 15],
          textStyle: {
            color: '#1e293b',
            fontSize: 12,
            fontFamily: 'Inter, system-ui, sans-serif'
          },
          extraCssText: 'box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); border-radius: 8px;'
        },
        series: [
          {
            type: 'tree',
            name: 'tree1',
            data: [enrichedData],
            orient: 'RL', // Right to Left orientation
            top: '5%',
            left: '25%', // Swapped left/right margins for RTL
            bottom: '5%',
            right: '15%',
            symbolSize: 10,
            symbol: 'circle',
            lineStyle: {
              color: '#cbd5e1',
              width: 1.5,
              curveness: 0.5
            },
            roam: true,
            label: {
              position: 'right', // Root label on the right
              verticalAlign: 'middle',
              align: 'left',
              fontSize: 11,
              fontFamily: 'Inter, system-ui, sans-serif',
              distance: 8
            },
            leaves: {
              label: {
                position: 'left', // Leaf labels on the left
                verticalAlign: 'middle',
                align: 'right'
              }
            },
            emphasis: {
              focus: 'descendant',
              itemStyle: {
                scale: 1.3
              },
              lineStyle: {
                width: 3,
                color: '#3b82f6'
              }
            },
            expandAndCollapse: true,
            initialTreeDepth: -1,
            animationDuration: 800,
            animationDurationUpdate: 1000,
            animationEasing: 'exponentialOut'
          }
        ]
      });

      myChart.on('click', (params: any) => {
        if (params.data) {
          setSelectedNode(params.data);
        }
      });
    }, 500);

    const handleResize = () => {
      myChart.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      myChart.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full relative group">
      {/* Search Bar UI */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 z-10 w-full max-w-md px-4 transition-all duration-300 opacity-90 hover:opacity-100">
        <form onSubmit={handleSearch} className="relative">
          <div className="relative flex items-center bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl shadow-xl overflow-hidden transition-all focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500">
            <div className="pl-4 text-slate-400">
              <Search size={18} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن شركة أو قطاع..."
              className="w-full py-3 px-3 bg-transparent border-none outline-none text-slate-700 text-sm font-medium placeholder:text-slate-400 placeholder:font-normal text-right"
              dir="rtl"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={clearSearch}
                className="p-2 mr-2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={18} />
              </button>
            )}
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 text-sm font-semibold transition-colors"
            >
              بحث
            </button>
          </div>
          
          {searchResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-md border border-slate-200 rounded-xl shadow-2xl max-h-60 overflow-y-auto z-20 py-2 scrollbar-thin scrollbar-thumb-slate-200">
              <div className="px-4 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                نتائج البحث ({searchResults.length})
              </div>
              {searchResults.slice(0, 10).map((name, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSearchTerm(name);
                    if (chartInstance.current) {
                      chartInstance.current.dispatchAction({
                        type: 'highlight',
                        seriesName: 'tree1',
                        name: name
                      });
                    }
                  }}
                  className="w-full px-4 py-2 text-right text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors flex items-center justify-end gap-2"
                >
                  <span>{name}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                </button>
              ))}
              {searchResults.length > 10 && (
                <div className="px-4 py-2 text-center text-[10px] text-slate-400 italic">
                  + {searchResults.length - 10} نتائج أخرى
                </div>
              )}
            </div>
          )}
        </form>
      </div>

      {/* Export Buttons */}
      <div className="absolute top-6 right-6 z-10">
        <div className="relative">
          <button
            onClick={() => setIsExportOpen(!isExportOpen)}
            className="flex items-center gap-2 bg-white/90 backdrop-blur-md border border-slate-200 p-3 rounded-2xl shadow-xl hover:bg-slate-50 transition-all text-slate-600 font-bold"
            title="تصدير المخطط"
          >
            <Download size={20} />
            <span className="text-sm hidden sm:inline">تصدير</span>
          </button>

          <AnimatePresence>
            {isExportOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute top-full right-0 mt-2 w-48 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-20"
                dir="rtl"
              >
                <button
                  onClick={exportAsImage}
                  className="w-full flex items-center gap-3 px-4 py-3 text-right text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors border-b border-slate-50"
                >
                  <FileImage size={18} className="text-blue-500" />
                  <span>تصدير كصورة PNG</span>
                </button>
                <button
                  onClick={exportAsPDF}
                  className="w-full flex items-center gap-3 px-4 py-3 text-right text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                >
                  <FileText size={18} className="text-red-500" />
                  <span>تصدير كملف PDF</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div ref={chartRef} className="w-full h-full" />

      {/* Details Side Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute top-0 right-0 bottom-0 w-full max-w-sm bg-white/95 backdrop-blur-xl border-l border-slate-200 shadow-2xl z-30 flex flex-col"
            dir="rtl"
          >
            <div className="p-6 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                  <Info size={20} />
                </div>
                <h2 className="font-bold text-slate-800">تفاصيل العنصر</h2>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Header Info */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 shadow-sm">
                    <Building2 size={32} className="text-slate-300" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 leading-tight">{selectedNode.name}</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      {selectedNode.children ? 'تصنيف قطاعي' : 'شركة عالمية'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description Placeholder */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Tag size={12} />
                  نبذة تعريفية
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  هذا العنصر يمثل جزءاً أساسياً من هيكل تصنيف القطاعات العالمي (GICS). 
                  {selectedNode.children 
                    ? ` يضم هذا القطاع مجموعة من الصناعات الفرعية والشركات الرائدة التي تساهم في نمو الاقتصاد العالمي.`
                    : ` تعتبر هذه الشركة من الرواد في مجالها، حيث تقدم حلولاً وخدمات مبتكرة لعملائها حول العالم.`}
                </p>
              </div>

              {/* Stats/Meta */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">الحالة</div>
                  <div className="text-sm font-bold text-slate-700">نشط</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">التصنيف</div>
                  <div className="text-sm font-bold text-slate-700">GICS</div>
                </div>
              </div>

              {/* Action */}
              <div className="pt-4">
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(selectedNode.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-200"
                >
                  <span>زيارة الموقع الرسمي</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50">
              <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                المعلومات المعروضة هي بيانات توضيحية مستمدة من هيكل GICS العالمي لعام 2026.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
