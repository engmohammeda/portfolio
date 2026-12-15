import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BASE,
  ROAD_HALF,
  buildContours,
  buildGroundGrid,
  buildTerrain,
  buildWalls,
  drapedSegments,
  heightAt,
  radialTexture,
  ribbon,
  road,
  roadAt,
} from './terrain';
import {
  createBuilding,
  createPointMarker,
  createPrismPole,
  createTotalStation,
  mat as sharedMat,
} from './models';

export interface Hotspot {
  id: string;
  label: string;
  code: string;
  position: [number, number, number];
}

export interface Reading {
  code: string;
  x: string;
  y: string;
  z: string;
}

export interface SiteLayers {
  contours: boolean;
  road: boolean;
  plots: boolean;
  building: boolean;
}

export type CameraView = 'overview' | 'station';

interface Props {
  view: CameraView;
  layers: SiteLayers;
  clearTrigger: number;
  hotspots: Hotspot[];
  onHotspot: (id: string) => void;
  onReading?: (r: Reading | null) => void;
  onCount?: (n: number) => void;
  fallback: string;
}

const OVERVIEW_POS = new THREE.Vector3(38, 60, 70);
const OVERVIEW_LOOK = new THREE.Vector3(0, -1, 0);
const STATION_POS = new THREE.Vector3(10, 14.5, 16);
const STATION_LOOK = new THREE.Vector3(-8, 5.2, -7);

const fmt = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function SiteScene({
  view,
  layers,
  clearTrigger,
  hotspots,
  onHotspot,
  onReading,
  onCount,
  fallback,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  const viewRef = useRef(view);
  viewRef.current = view;
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const hotspotsRef = useRef(hotspots);
  hotspotsRef.current = hotspots;
  const onHotspotRef = useRef(onHotspot);
  onHotspotRef.current = onHotspot;
  const onReadingRef = useRef(onReading);
  onReadingRef.current = onReading;
  const onCountRef = useRef(onCount);
  onCountRef.current = onCount;
  const clearFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (clearTrigger > 0) clearFnRef.current?.();
  }, [clearTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const labelsEl = labelsRef.current;
    if (!canvas || !wrap || !labelsEl) return;
    labelsEl.innerHTML = '';

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFailed(true);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, 1, 0.5, 650);

    /* الإضاءة */
    scene.add(new THREE.HemisphereLight(0xeef2ff, 0x0b0b0c, 1.05));
    const sun = new THREE.DirectionalLight(0xfff1cf, 3.1);
    sun.position.set(16, 36, 22);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -34;
    sc.right = 34;
    sc.top = 34;
    sc.bottom = -34;
    sc.near = 1;
    sc.far = 110;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.04;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x88b0ff, 0.65);
    rim.position.set(-24, 16, -26);
    scene.add(rim);

    /* العالم */
    const world = new THREE.Group();
    scene.add(world);

    const { mesh: terrain, heights, min, max } = buildTerrain();
    world.add(terrain);
    world.add(buildWalls());

    const contoursGroup = new THREE.Group();
    const contours = buildContours(heights, min, max);
    contoursGroup.add(contours.minor, contours.major);
    world.add(contoursGroup);

    /* طبقة الطريق */
    const roadGroup = new THREE.Group();
    const roadMesh = new THREE.Mesh(
      ribbon(road, ROAD_HALF, 0, 0.07),
      new THREE.MeshStandardMaterial({
        color: 0x0b0c0d,
        roughness: 0.82,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
    );
    roadMesh.receiveShadow = true;
    roadGroup.add(roadMesh);

    const lineMat = (color: number, opacity = 1) =>
      new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        toneMapped: false,
        transparent: opacity < 1,
        opacity,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      });
    roadGroup.add(
      new THREE.Mesh(ribbon(road, 0.055, ROAD_HALF - 0.2, 0.1), lineMat(0xf5f4f0, 0.82)),
      new THREE.Mesh(ribbon(road, 0.055, -(ROAD_HALF - 0.2), 0.1), lineMat(0xf5f4f0, 0.82)),
      new THREE.Mesh(ribbon(road, 0.075, 0, 0.1, { on: 0.95, off: 0.95 }), lineMat(0xffd100)),
    );

    const roadLen = road[road.length - 1].d;
    const sampleAt = (d: number) => roadAt(d / roadLen);
    {
      const spacing = 3.2;
      const count = Math.floor(roadLen / spacing);
      const stakes = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.048, 0.048, 0.62, 8),
        new THREE.MeshBasicMaterial({ color: 0xffd100, toneMapped: false }),
        count * 2,
      );
      const m4 = new THREE.Matrix4();
      let si = 0;
      for (let k = 0; k < count; k++) {
        const s = sampleAt(k * spacing + 1);
        for (const side of [-1, 1]) {
          const x = s.x + -s.tz * side * (ROAD_HALF + 0.6);
          const z = s.z + s.tx * side * (ROAD_HALF + 0.6);
          if (Math.abs(x) > 22.4 || Math.abs(z) > 22.4) continue;
          m4.makeTranslation(x, heightAt(x, z) + 0.3, z);
          stakes.setMatrixAt(si++, m4);
        }
      }
      stakes.count = si;
      roadGroup.add(stakes);
    }
    world.add(roadGroup);

    /* طبقة تقسيم القطع */
    const plotsGroup = new THREE.Group();
    {
      const px = -11.5;
      const pz = 14;
      const pw = 13.6;
      const pd = 8.4;
      const x0 = px - pw / 2;
      const x1 = px + pw / 2;
      const z0 = pz - pd / 2;
      const z1 = pz + pd / 2;
      const segs: [number, number, number, number][] = [
        [x0, z0, x1, z0],
        [x1, z0, x1, z1],
        [x1, z1, x0, z1],
        [x0, z1, x0, z0],
        [x0, pz, x1, pz],
      ];
      const nodes: [number, number][] = [];
      for (let i = 1; i < 3; i++) {
        const xx = x0 + (pw * i) / 3;
        segs.push([xx, z0, xx, z1]);
        nodes.push([xx, z0], [xx, pz], [xx, z1]);
      }
      nodes.push([x0, z0], [x1, z0], [x0, z1], [x1, z1], [x0, pz], [x1, pz]);
      plotsGroup.add(
        new THREE.LineSegments(
          drapedSegments(segs, 0.09, 26),
          new THREE.LineBasicMaterial({
            color: 0xffd100,
            transparent: true,
            opacity: 0.92,
            toneMapped: false,
          }),
        ),
      );
      const pins = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.11, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xf5f4f0, toneMapped: false }),
        nodes.length,
      );
      const m4 = new THREE.Matrix4();
      nodes.forEach(([x, z], i) => {
        m4.makeTranslation(x, heightAt(x, z) + 0.16, z);
        pins.setMatrixAt(i, m4);
      });
      plotsGroup.add(pins);
    }
    world.add(plotsGroup);

    /* طبقة المبنى */
    const building = createBuilding();
    building.position.set(13, heightAt(13, -13.5), -13.5);
    world.add(building);

    /* جهاز التوتال ستيشن */
    const station = createTotalStation();
    const SX = -10;
    const SZ = -8;
    station.root.position.set(SX, heightAt(SX, SZ) - 0.06, SZ);
    world.add(station.root);
    const lamp = new THREE.PointLight(0xffd100, 60, 28, 2);
    lamp.position.set(SX + 1.5, heightAt(SX, SZ) + 5, SZ + 3);
    world.add(lamp);
    const pivot = station.root.position.clone();
    pivot.y += station.pivotHeight;

    /* عصا المنشور */
    const pole = createPrismPole();
    const ps = sampleAt(roadLen * 0.6);
    pole.position.set(ps.x, heightAt(ps.x, ps.z) + 0.06, ps.z);
    pole.rotation.y = Math.atan2(SX - ps.x, SZ - ps.z);
    world.add(pole);

    /* نقاط ضبط مسبقة */
    const presets: [number, number][] = [
      [-17, -15],
      [-4, -16],
      [6, -14],
      [-18.5, -3],
      [2, 10.5],
      [17.5, 13],
    ];
    for (const [x, z] of presets) {
      const m = createPointMarker(0xf5f4f0);
      m.position.set(x, heightAt(x, z), z);
      world.add(m);
    }

    /* الشبكة الأرضية والظل */
    const grid = buildGroundGrid(80, 4);
    grid.position.y = BASE - 2;
    scene.add(grid);
    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshBasicMaterial({
        map: radialTexture('rgba(0,0,0,0.9)', 'rgba(0,0,0,0)'),
        transparent: true,
        depthWrite: false,
      }),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = BASE - 2.1;
    scene.add(blob);

    /* علامة التصويب وشعاع الليزر */
    const reticleMat = new THREE.MeshBasicMaterial({
      color: 0xffd100,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });
    const reticle = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.46, 40), reticleMat);
    reticle.rotation.x = -Math.PI / 2;
    reticle.visible = false;
    world.add(reticle);

    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
    const beamMat = new THREE.LineBasicMaterial({
      color: 0xffd100,
      transparent: true,
      opacity: 0,
      toneMapped: false,
    });
    const beam = new THREE.Line(beamGeo, beamMat);
    beam.frustumCulled = false;
    beam.visible = false;
    world.add(beam);

    /* العلامات التفاعلية */
    interface Label {
      el: HTMLElement;
      local: THREE.Vector3;
      hotspot: boolean;
    }
    const labels: Label[] = [];
    for (const h of hotspotsRef.current) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'hotspot';
      el.innerHTML = `<span class="dot"></span><span class="tag"><i>${h.code}</i>${h.label}</span>`;
      el.addEventListener('click', () => onHotspotRef.current(h.id));
      labelsEl.appendChild(el);
      labels.push({ el, local: new THREE.Vector3(...h.position), hotspot: true });
    }

    /* النقاط التي يرفعها الزائر */
    interface UserPoint {
      group: THREE.Group;
      label: Label;
      ring: THREE.Mesh;
      born: number;
    }
    const userPoints: UserPoint[] = [];
    let pointCount = 0;
    let lastClick: THREE.Vector3 | null = null;
    let clickAt = -1e9;

    const addUserPoint = (local: THREE.Vector3, now: number) => {
      pointCount += 1;
      const code = `PT-${String(pointCount).padStart(2, '0')}`;
      const marker = createPointMarker(0xffd100);
      marker.position.copy(local);
      world.add(marker);
      const ring = marker.children[2] as THREE.Mesh;

      const X = 512340 + (local.x + 23) * 40;
      const Y = 2845110 + (23 - local.z) * 40;
      const Z = 600 + local.y * 3;
      const el = document.createElement('div');
      el.className = 'scene-label pt-label';
      el.innerHTML = `<b>${code}</b><span>X ${fmt(X)}</span><span>Y ${fmt(Y)}</span><span>Z ${fmt(Z)}</span>`;
      labelsEl.appendChild(el);
      const label: Label = {
        el,
        local: local.clone().add(new THREE.Vector3(0, 1.3, 0)),
        hotspot: false,
      };
      labels.push(label);
      userPoints.push({ group: marker, label, ring, born: now });

      if (userPoints.length > 8) {
        const old = userPoints.shift()!;
        world.remove(old.group);
        old.label.el.remove();
        const i = labels.indexOf(old.label);
        if (i >= 0) labels.splice(i, 1);
      }
      onReadingRef.current?.({ code, x: fmt(X), y: fmt(Y), z: fmt(Z) });
      onCountRef.current?.(userPoints.length);
    };

    clearFnRef.current = () => {
      for (const up of userPoints) {
        world.remove(up.group);
        up.label.el.remove();
        const i = labels.indexOf(up.label);
        if (i >= 0) labels.splice(i, 1);
      }
      userPoints.length = 0;
      pointCount = 0;
      lastClick = null;
      onReadingRef.current?.(null);
      onCountRef.current?.(0);
    };

    /* توجيه المنظار */
    const aim = { active: false, yaw: 0, pitch: 0, until: 0, base: 0 };
    const aimAt = (target: THREE.Vector3, hold: number) => {
      const dx = target.x - pivot.x;
      const dy = target.y - pivot.y;
      const dz = target.z - pivot.z;
      aim.yaw = Math.atan2(dx, dz);
      aim.pitch = Math.atan2(dy, Math.hypot(dx, dz));
      aim.active = true;
      aim.until = performance.now() + hold;
    };
    aim.base = Math.atan2(pole.position.x - pivot.x, pole.position.z - pivot.z);
    station.alidade.rotation.y = aim.base;
    aimAt(pole.position.clone().setY(pole.position.y + 2.3), 2600);

    /* الإدخال: سحب خفيف للتدوير + نقر للرفع المساحي */
    const ndc = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();
    const pickables = [terrain, roadMesh];
    let hover: THREE.Vector3 | null = null;
    let hoverDirty = false;
    let onCanvas = false;
    let dragging = false;
    let downX = 0;
    let downY = 0;
    let orbitTarget = 0;
    let orbitStart = 0;

    const setNdc = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1,
      );
    };

    const pick = (): THREE.Vector3 | null => {
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      if (!hits.length) return null;
      const local = world.worldToLocal(hits[0].point.clone());
      local.y = heightAt(local.x, local.z);
      if (Math.abs(local.x) > 22.4 || Math.abs(local.z) > 22.4) return null;
      return local;
    };

    const onMove = (e: PointerEvent) => {
      setNdc(e);
      onCanvas = true;
      if (dragging) {
        orbitTarget = Math.max(-0.9, Math.min(0.9, orbitStart + (e.clientX - downX) * 0.0045));
      } else {
        hoverDirty = true;
      }
    };
    const onLeave = () => {
      onCanvas = false;
      dragging = false;
      hover = null;
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      downX = e.clientX;
      downY = e.clientY;
      orbitStart = orbitTarget;
    };
    const onUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      dragging = false;
      if (dist > 6) return;
      setNdc(e);
      const hit = pick();
      if (!hit) return;
      const now = performance.now();
      addUserPoint(hit, now);
      aimAt(hit, 4600);
      lastClick = hit;
      clickAt = now;
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);

    /* التحجيم والرؤية */
    const size = { w: 1, h: 1 };
    const resize = () => {
      const w = wrap.clientWidth || 1;
      const h = wrap.clientHeight || 1;
      size.w = w;
      size.h = h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    let inView = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    io.observe(wrap);

    const camPos = OVERVIEW_POS.clone();
    const camLook = OVERVIEW_LOOK.clone();
    const tmp = new THREE.Vector3();
    const tmp2 = new THREE.Vector3();
    let reticleOpacity = 0;
    let raf = 0;
    let last = performance.now();

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!inView || document.hidden) return;

      const t = now / 1000;
      const { w, h } = size;
      const aspect = w / h;

      // مزامنة الطبقات
      const L = layersRef.current;
      contoursGroup.visible = L.contours;
      roadGroup.visible = L.road;
      plotsGroup.visible = L.plots;
      building.visible = L.building;

      // انتقال الكاميرا
      const isOverview = viewRef.current === 'overview';
      const scale = isOverview
        ? Math.max(0.95, 1.48 / aspect)
        : aspect < 0.85
          ? 1.55
          : 1.05;
      const goalLook = isOverview ? OVERVIEW_LOOK : STATION_LOOK;
      const goalBase = isOverview ? OVERVIEW_POS : STATION_POS;
      tmp.copy(goalBase).sub(goalLook).multiplyScalar(scale).add(goalLook);

      const kc = reduce ? 1 : 1 - Math.exp(-dt * 4.2);
      camPos.lerp(tmp, kc);
      camLook.lerp(goalLook, kc);
      camera.position.copy(camPos);
      camera.lookAt(camLook);

      // تدوير ناعم
      const sway = reduce ? 0 : Math.sin(t * 0.25) * 0.05;
      const goalY = orbitTarget + sway;
      world.rotation.y += (goalY - world.rotation.y) * (1 - Math.exp(-dt * 4.5));

      // تتبع المؤشر
      if (hoverDirty && onCanvas && !dragging) {
        hover = pick();
        hoverDirty = false;
        if (hover) aimAt(hover, 1000);
      }

      // توجيه الجهاز
      let yaw: number;
      let pitch: number;
      if (aim.active && now < aim.until) {
        yaw = aim.yaw;
        pitch = aim.pitch;
      } else {
        aim.active = false;
        yaw = aim.base + (reduce ? 0 : Math.sin(t * 0.42) * 0.72);
        pitch = -0.2 + (reduce ? 0 : Math.sin(t * 0.65) * 0.03);
      }
      const dyaw = Math.atan2(
        Math.sin(yaw - station.alidade.rotation.y),
        Math.cos(yaw - station.alidade.rotation.y),
      );
      const ka = 1 - Math.exp(-dt * 7.5);
      station.alidade.rotation.y += dyaw * ka;
      station.telescope.rotation.x += (-pitch - station.telescope.rotation.x) * ka;

      // علامة التصويب وشعاع الليزر
      const flash = lastClick !== null && now - clickAt < 2200;
      const target = hover ?? (flash ? lastClick : null);
      reticleOpacity += ((target ? 1 : 0) - reticleOpacity) * (1 - Math.exp(-dt * 11));
      if (target) {
        reticle.position.set(target.x, target.y + 0.1, target.z);
        reticle.rotation.z = t * 1.4;
      }
      reticleMat.opacity = reticleOpacity * 0.95;
      reticle.visible = reticleOpacity > 0.01;

      world.updateMatrixWorld(true);
      station.beamAnchor.getWorldPosition(tmp);
      world.worldToLocal(tmp);
      if (target) tmp2.set(target.x, target.y + 0.1, target.z);
      else tmp2.copy(tmp);
      const arr = beamGeo.attributes.position.array as Float32Array;
      arr[0] = tmp.x;
      arr[1] = tmp.y;
      arr[2] = tmp.z;
      arr[3] = tmp2.x;
      arr[4] = tmp2.y;
      arr[5] = tmp2.z;
      beamGeo.attributes.position.needsUpdate = true;
      beamMat.opacity = reticleOpacity * 0.9;
      beam.visible = reticleOpacity > 0.01;

      // حلقات النقاط الجديدة
      for (const up of userPoints) {
        const kk = Math.min(1, (now - up.born) / 1100);
        up.ring.scale.setScalar(1 + kk * 3.6);
        (up.ring.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - kk);
        up.ring.visible = kk < 1;
      }

      // إسقاط العلامات
      const showHotspots = isOverview && w >= 640;
      for (const l of labels) {
        tmp.copy(l.local);
        world.localToWorld(tmp);
        tmp.project(camera);
        const x = (tmp.x * 0.5 + 0.5) * w;
        const y = (-tmp.y * 0.5 + 0.5) * h;
        const vis = tmp.z < 1 && x > -90 && x < w + 90 && y > -60 && y < h + 60;
        if (l.hotspot) {
          const on = vis && showHotspots;
          l.el.style.visibility = on ? 'visible' : 'hidden';
          l.el.style.opacity = on ? '1' : '0';
          l.el.style.transform = `translate3d(${x - 6}px, ${y - 6}px, 0)`;
        } else {
          l.el.style.visibility = vis ? 'visible' : 'hidden';
          l.el.style.transform = `translate3d(${x + 12}px, ${y - 10}px, 0)`;
        }
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      clearFnRef.current = null;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      labelsEl.innerHTML = '';
      const keep = new Set<THREE.Material>(Object.values(sharedMat));
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mt) => {
            if (!keep.has(mt)) mt.dispose();
          });
        } else if (m.material && !keep.has(m.material)) {
          m.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      {failed ? (
        <img
          src={fallback}
          alt="مجسم مساحي ثلاثي الأبعاد"
          className="h-full w-full object-contain p-8 opacity-90"
        />
      ) : (
        <canvas
          ref={canvasRef}
          className="block h-full w-full cursor-crosshair touch-pan-y"
          aria-hidden="true"
        />
      )}
      <div ref={labelsRef} className="pointer-events-none absolute inset-0 overflow-hidden" />
    </div>
  );
}
