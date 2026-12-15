import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { images } from '../data';
import {
  SiteScene,
  type CameraView,
  type Hotspot,
  type Reading,
  type SiteLayers,
} from './three/SiteScene';
import { heightAt, roadAt } from './three/terrain';
import { Reveal, SectionHead } from './ui';

const LAYER_META: { key: keyof SiteLayers; label: string }[] = [
  { key: 'contours', label: 'الكنتور' },
  { key: 'road', label: 'الطريق' },
  { key: 'plots', label: 'التقسيم' },
  { key: 'building', label: 'المبنى' },
];

export function SiteShowcase() {
  const [view, setView] = useState<CameraView>('overview');
  const [layers, setLayers] = useState<SiteLayers>({
    contours: true,
    road: true,
    plots: true,
    building: true,
  });
  const [reading, setReading] = useState<Reading | null>(null);
  const [count, setCount] = useState(0);
  const [clearTrigger, setClearTrigger] = useState(0);

  const hotspots = useMemo<Hotspot[]>(() => {
    const r = roadAt(0.32);
    return [
      { id: 'tracks', label: 'المسارات', code: '03', position: [r.x, r.y + 1.8, r.z] },
      {
        id: 'projects',
        label: 'النماذج',
        code: '05',
        position: [13, heightAt(13, -13.5) + 5.4, -13.5],
      },
      {
        id: 'offer',
        label: 'فترة المرافقة',
        code: '08',
        position: [-10, heightAt(-10, -8) + 7.2, -8],
      },
      {
        id: 'contact',
        label: 'تواصل',
        code: '10',
        position: [-11.5, heightAt(-11.5, 14) + 2, 14],
      },
    ];
  }, []);

  const go = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  const toggleLayer = (key: keyof SiteLayers) =>
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <section id="world" className="relative bg-black py-20 sm:py-28 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHead
            index="3D"
            sub="INTERACTIVE SITE WORLD"
            title="عالم مساحي ثلاثي الأبعاد"
            desc="اسحب لتدوير الموقع، حرّك المؤشر ليصوّب التوتال ستيشن الليزر، وانقر على أي نقطة لرفع إحداثياتها لحظياً."
          />

          {/* مفتاح تبديل زاوية الكاميرا */}
          <Reveal delay={0.1}>
            <div
              role="group"
              aria-label="زاوية الكاميرا"
              className="liquid-glass liquid-glass--dark inline-flex items-center rounded-full p-1"
            >
              {(
                [
                  { id: 'overview', label: 'نظرة الموقع' },
                  { id: 'station', label: 'عدسة الجهاز' },
                ] as const
              ).map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setView(item.id)}
                    className={`relative rounded-full px-5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      active ? 'text-ink' : 'text-fg/70 hover:text-fg'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cam-view-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-safety"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        {/* إطار المسرح الدائري */}
        <Reveal delay={0.08} className="mt-8 sm:mt-10">
          <div className="relative h-[460px] w-full overflow-hidden rounded-[28px] border border-white/10 bg-[#060608] sm:h-[560px] sm:rounded-[40px] lg:h-[640px] lg:rounded-[48px]">
            <SiteScene
              view={view}
              layers={layers}
              clearTrigger={clearTrigger}
              hotspots={hotspots}
              onHotspot={go}
              onReading={setReading}
              onCount={setCount}
              fallback={images.heroStation}
            />

            {/* شريط التحكم في الطبقات — أعلى الإطار */}
            <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex flex-wrap items-center justify-between gap-2 px-4 sm:top-6 sm:px-6">
              <div
                className="pointer-events-auto flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="طبقات الموقع"
              >
                {LAYER_META.map((l) => {
                  const on = layers[l.key];
                  return (
                    <button
                      key={l.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleLayer(l.key)}
                      className={`liquid-glass liquid-glass--dark inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-opacity ${
                        on ? 'text-fg opacity-100' : 'text-muted opacity-50 hover:opacity-80'
                      }`}
                    >
                      {on ? (
                        <Eye className="h-3.5 w-3.5 text-safety" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      {l.label}
                    </button>
                  );
                })}
              </div>

              {count > 0 && (
                <button
                  type="button"
                  onClick={() => setClearTrigger((c) => c + 1)}
                  className="liquid-glass liquid-glass--dark pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-fg/80 transition-colors hover:text-safety"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  مسح النقاط ({count})
                </button>
              )}
            </div>

            {/* قراءة الإحداثيات الحية — أسفل الإطار */}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:bottom-6 sm:px-6">
              <div className="liquid-glass liquid-glass--dark inline-flex items-center gap-3 rounded-full px-4 py-2">
                <span className="h-2 w-2 rounded-full bg-safety animate-dot" />
                <span className="mono text-[11px] text-fg/90 sm:text-xs" dir="ltr">
                  {reading ? (
                    <>
                      <b className="text-safety">{reading.code}</b> · X {reading.x} · Y{' '}
                      {reading.y} · Z {reading.z}
                    </>
                  ) : (
                    'PT-00 · READY'
                  )}
                </span>
              </div>
              <span className="hidden rounded-full bg-black/55 px-3.5 py-1.5 text-[11.5px] text-fg/65 backdrop-blur-md sm:inline-block">
                انقر على التضاريس لرفع نقطة مساحية · اسحب للتدوير
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
