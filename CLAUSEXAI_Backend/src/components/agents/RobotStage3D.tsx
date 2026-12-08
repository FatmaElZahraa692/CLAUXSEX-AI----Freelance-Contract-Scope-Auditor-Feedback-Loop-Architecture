import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import {
  Activity,
  Bot,
  MousePointerClick,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import type { AgentKey, RobotVisualState } from '../../types/clausex';
import { ROBOT_METAS, STATE_META } from './robotConfigs';

interface RobotStage3DProps {
  states: Record<AgentKey, RobotVisualState>;
  selectedAgent: AgentKey | null;
  onSelectAgent: (agent: AgentKey) => void;
  feedbackIterations: number;
  isAnalyzing: boolean;
  onSimulatePipeline?: () => void;
  onTriggerFeedbackDemo?: () => void;
  onResetShowcase?: () => void;
}

interface RobotRig {
  key: AgentKey;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  haloA: THREE.Object3D;
  haloB?: THREE.Object3D;
  coreMesh: THREE.Mesh;
  visorMat: THREE.MeshStandardMaterial;
  coreMat: THREE.MeshStandardMaterial;
  pedestalRingMat: THREE.MeshStandardMaterial;
  spotLight: THREE.PointLight;
  baseX: number;
  pulseTimer: number;
}

const AGENT_ORDER: AgentKey[] = ['extractor', 'auditor', 'drafter'];

function stateColorHex(state: RobotVisualState, defaultHex: string): number {
  switch (state) {
    case 'working':
      return 0x22d3ee;
    case 'rechecking':
      return 0xf59e0b;
    case 'completed':
      return 0x10b981;
    case 'needs_review':
      return 0xf59e0b;
    case 'blocked':
      return 0xf43f5e;
    default:
      return new THREE.Color(defaultHex).getHex();
  }
}

function buildExtractorRig(baseX: number): RobotRig {
  const root = new THREE.Group();
  root.position.set(baseX, 0, 0);
  root.userData.agent = 'extractor';

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.55,
    roughness: 0.25,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.7,
    roughness: 0.3,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.8,
    roughness: 0.15,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.4,
    transparent: true,
    opacity: 0.88,
    roughness: 0.1,
    metalness: 0.2,
  });

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.2, 0.18, 6),
    darkMat
  );
  pedestal.position.y = -1.35;
  root.add(pedestal);

  const pedestalRingMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.4,
  });
  const pedestalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.035, 12, 48),
    pedestalRingMat
  );
  pedestalRing.rotation.x = Math.PI / 2;
  pedestalRing.position.y = -1.24;
  root.add(pedestalRing);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.36, 1.05, 8),
    armorMat
  );
  torso.position.y = -0.15;
  bodyGroup.add(torso);

  const chestFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.65, 0.52),
    darkMat
  );
  chestFrame.position.set(0, -0.08, 0.12);
  bodyGroup.add(chestFrame);

  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), coreMat);
  coreMesh.position.set(0, -0.05, 0.38);
  bodyGroup.add(coreMesh);

  for (const side of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), darkMat);
    pod.position.set(side * 0.68, 0.25, 0);
    bodyGroup.add(pod);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.74, 0);
  bodyGroup.add(headGroup);

  const headShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.78, 0.52, 0.6),
    armorMat
  );
  headGroup.add(headShell);

  const visorBacking = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.26, 0.1),
    darkMat
  );
  visorBacking.position.set(0, 0.02, 0.28);
  headGroup.add(visorBacking);

  for (const side of [-0.17, 0.17]) {
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.08, 20),
      visorMat
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(side, 0.02, 0.32);
    headGroup.add(lens);
  }

  const antennaStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.32, 8),
    darkMat
  );
  antennaStem.position.set(0.26, 0.38, 0);
  headGroup.add(antennaStem);

  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), visorMat);
  antennaTip.position.set(0.26, 0.56, 0);
  headGroup.add(antennaTip);

  const haloA = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.028, 12, 48),
    visorMat
  );
  haloA.rotation.x = Math.PI / 2.4;
  haloA.position.y = 0.05;
  bodyGroup.add(haloA);

  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.8, 0.18, 0.08);
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.075, 0.52, 10),
      armorMat
    );
    upper.position.y = -0.25;
    arm.add(upper);

    const claw = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), visorMat);
    claw.position.set(0, -0.58, 0.12);
    arm.add(claw);
    bodyGroup.add(arm);
    return arm;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const spotLight = new THREE.PointLight(0x22d3ee, 2.2, 6);
  spotLight.position.set(0, 1.3, 1.2);
  root.add(spotLight);

  return {
    key: 'extractor',
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    haloA,
    coreMesh,
    visorMat,
    coreMat,
    pedestalRingMat,
    spotLight,
    baseX,
    pulseTimer: 0,
  };
}

function buildAuditorRig(baseX: number): RobotRig {
  const root = new THREE.Group();
  root.position.set(baseX, 0, 0);
  root.userData.agent = 'auditor';

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.72,
    roughness: 0.25,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.8,
    roughness: 0.2,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.9,
    roughness: 0.15,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfb7185,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.3, 0.2, 6),
    armorMat
  );
  pedestal.position.y = -1.35;
  root.add(pedestal);

  const pedestalRingMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
  });
  const pedestalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.22, 0.04, 12, 48),
    pedestalRingMat
  );
  pedestalRing.rotation.x = Math.PI / 2;
  pedestalRing.position.y = -1.23;
  root.add(pedestalRing);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.48, 1.15, 6),
    armorMat
  );
  torso.position.y = -0.1;
  bodyGroup.add(torso);

  for (const side of [-1, 1]) {
    const pauldron = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.36, 0.56),
      trimMat
    );
    pauldron.position.set(side * 0.76, 0.32, 0);
    pauldron.rotation.z = side * -0.25;
    bodyGroup.add(pauldron);
  }

  const coreMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), coreMat);
  coreMesh.position.set(0, -0.05, 0.56);
  bodyGroup.add(coreMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.85, 0);
  bodyGroup.add(headGroup);

  const helmet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.46, 0.56, 6),
    armorMat
  );
  headGroup.add(helmet);

  const visorBand = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.16, 0.24),
    visorMat
  );
  visorBand.position.set(0, 0.03, 0.31);
  headGroup.add(visorBand);

  for (const side of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.22), trimMat);
    fin.position.set(side * 0.45, 0.22, -0.05);
    fin.rotation.z = side * -0.2;
    headGroup.add(fin);
  }

  const haloA = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.032, 12, 54),
    visorMat
  );
  haloA.rotation.x = Math.PI / 3;
  bodyGroup.add(haloA);

  const haloB = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.025, 12, 54),
    trimMat
  );
  haloB.rotation.y = Math.PI / 4;
  bodyGroup.add(haloB);

  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.92, 0.12, 0.08);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.2), armorMat);
    strut.position.y = -0.25;
    arm.add(strut);

    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.08, 6),
      visorMat
    );
    shield.rotation.x = Math.PI / 2;
    shield.position.set(side * 0.06, -0.5, 0.14);
    arm.add(shield);
    bodyGroup.add(arm);
    return arm;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const spotLight = new THREE.PointLight(0xf59e0b, 2.4, 7);
  spotLight.position.set(0, 1.4, 1.3);
  root.add(spotLight);

  return {
    key: 'auditor',
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    haloA,
    haloB,
    coreMesh,
    visorMat,
    coreMat,
    pedestalRingMat,
    spotLight,
    baseX,
    pulseTimer: 0,
  };
}

function buildDrafterRig(baseX: number): RobotRig {
  const root = new THREE.Group();
  root.position.set(baseX, 0, 0);
  root.userData.agent = 'drafter';

  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.4,
    roughness: 0.22,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b4b,
    metalness: 0.65,
    roughness: 0.3,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0xa78bfa,
    emissiveIntensity: 1.8,
    roughness: 0.15,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });

  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.2, 0.18, 6),
    darkMat
  );
  pedestal.position.y = -1.35;
  root.add(pedestal);

  const pedestalRingMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0xa78bfa,
    emissiveIntensity: 1.4,
  });
  const pedestalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.035, 12, 48),
    pedestalRingMat
  );
  pedestalRing.rotation.x = Math.PI / 2;
  pedestalRing.position.y = -1.24;
  root.add(pedestalRing);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 0.56, 8, 20),
    pearlMat
  );
  torso.position.y = -0.12;
  bodyGroup.add(torso);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.06, 12, 32),
    darkMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.32;
  bodyGroup.add(collar);

  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 1), coreMat);
  coreMesh.position.set(0, -0.02, 0.44);
  bodyGroup.add(coreMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0);
  bodyGroup.add(headGroup);

  const headOval = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 24), pearlMat);
  headOval.scale.set(1.08, 0.92, 0.95);
  headGroup.add(headOval);

  const facePlate = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 20), darkMat);
  facePlate.scale.set(1, 0.72, 0.6);
  facePlate.position.set(0, -0.02, 0.22);
  headGroup.add(facePlate);

  for (const side of [-0.12, 0.12]) {
    const eye = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.038, 0.07, 6, 12),
      visorMat
    );
    eye.rotation.z = side < 0 ? 0.2 : -0.2;
    eye.position.set(side, 0.01, 0.38);
    headGroup.add(eye);
  }

  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 6), visorMat);
  crest.position.set(0, 0.44, -0.05);
  crest.rotation.x = -0.25;
  headGroup.add(crest);

  const haloA = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.025, 12, 48),
    visorMat
  );
  haloA.rotation.x = Math.PI / 2.2;
  haloA.rotation.y = -0.3;
  bodyGroup.add(haloA);

  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.72, 0.15, 0.1);
    const sleeve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.08, 0.36, 6, 12),
      pearlMat
    );
    sleeve.position.y = -0.22;
    arm.add(sleeve);

    const stylus = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.32, 8), coreMat);
    stylus.rotation.x = Math.PI;
    stylus.position.set(0, -0.54, 0.14);
    arm.add(stylus);
    bodyGroup.add(arm);
    return arm;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const spotLight = new THREE.PointLight(0xa78bfa, 2.2, 6);
  spotLight.position.set(0, 1.3, 1.2);
  root.add(spotLight);

  return {
    key: 'drafter',
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    haloA,
    coreMesh,
    visorMat,
    coreMat,
    pedestalRingMat,
    spotLight,
    baseX,
    pulseTimer: 0,
  };
}

export const RobotStage3D: React.FC<RobotStage3DProps> = ({
  states,
  selectedAgent,
  onSelectAgent,
  feedbackIterations,
  isAnalyzing,
  onSimulatePipeline,
  onTriggerFeedbackDemo,
  onResetShowcase,
}) => {
  const { t, theme } = usePreferences();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const statesRef = useRef(states);
  const selectedRef = useRef(selectedAgent);
  const pointerRef = useRef({ x: 0, y: 0 });
  const rigsRef = useRef<Record<AgentKey, RobotRig> | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const [hoveredAgent, setHoveredAgent] = useState<AgentKey | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  statesRef.current = states;
  selectedRef.current = selectedAgent;

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const opacity = theme === 'light' ? 0.35 : 0.25;
    if (Array.isArray(grid.material)) {
      grid.material.forEach((m) => {
        m.opacity = opacity;
      });
    } else {
      grid.material.opacity = opacity;
    }
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.75, 8.6);
    camera.lookAt(0, -0.05, 0);

    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(3, 6, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const gridHelper = new THREE.GridHelper(14, 24, 0x0284c7, 0x475569);
    gridHelper.position.y = -1.45;
    if (Array.isArray(gridHelper.material)) {
      gridHelper.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.25;
      });
    } else {
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.25;
    }
    gridRef.current = gridHelper;
    scene.add(gridHelper);

    const extractorRig = buildExtractorRig(-3.0);
    const auditorRig = buildAuditorRig(0);
    const drafterRig = buildDrafterRig(3.0);
    const rigs: Record<AgentKey, RobotRig> = {
      extractor: extractorRig,
      auditor: auditorRig,
      drafter: drafterRig,
    };
    rigsRef.current = rigs;
    scene.add(extractorRig.root, auditorRig.root, drafterRig.root);

    const forwardCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, -0.1, 0.2),
      new THREE.Vector3(-1.5, 0.45, 0.4),
      new THREE.Vector3(-0.9, -0.1, 0.2),
    ]);
    const forwardCurve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.9, -0.1, 0.2),
      new THREE.Vector3(1.5, 0.45, 0.4),
      new THREE.Vector3(2.1, -0.1, 0.2),
    ]);
    const feedbackCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.35, 0.1),
      new THREE.Vector3(-1.5, 2.25, 0.3),
      new THREE.Vector3(-3.0, 1.35, 0.1),
    ]);

    const tubeMat1 = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.28,
    });
    const tubeMat2 = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.28,
    });
    const fbTubeMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.18,
    });

    scene.add(
      new THREE.Mesh(new THREE.TubeGeometry(forwardCurve1, 24, 0.018, 8, false), tubeMat1),
      new THREE.Mesh(new THREE.TubeGeometry(forwardCurve2, 24, 0.018, 8, false), tubeMat2),
      new THREE.Mesh(new THREE.TubeGeometry(feedbackCurve, 30, 0.02, 8, false), fbTubeMat)
    );

    const orb1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    const orb2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xa78bfa })
    );
    const fbOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    scene.add(orb1, orb2, fbOrb);

    const particleCount = 70;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 3.8 + 0.3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.045,
        transparent: true,
        opacity: 0.55,
      })
    );
    scene.add(particles);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let localHover: AgentKey | null = null;

    const findHitAgent = (clientX: number, clientY: number): AgentKey | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerRef.current = { x: ndc.x, y: ndc.y };
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(
        [extractorRig.root, auditorRig.root, drafterRig.root],
        true
      );
      if (hits.length === 0) return null;
      let curr: THREE.Object3D | null = hits[0].object;
      while (curr) {
        if (curr.userData?.agent) {
          return curr.userData.agent as AgentKey;
        }
        curr = curr.parent;
      }
      return null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const hit = findHitAgent(e.clientX, e.clientY);
      if (hit !== localHover) {
        localHover = hit;
        setHoveredAgent(hit);
        renderer.domElement.style.cursor = hit ? 'pointer' : 'default';
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current = { x: 0, y: 0 };
      localHover = null;
      setHoveredAgent(null);
      renderer.domElement.style.cursor = 'default';
    };

    const handleClick = (e: MouseEvent) => {
      const hit = findHitAgent(e.clientX, e.clientY);
      if (hit) {
        rigs[hit].pulseTimer = 1.0;
        onSelectAgent(hit);
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 11.4 : w < 900 ? 9.6 : 8.6;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      const currentStates = statesRef.current;
      const currentSelected = selectedRef.current;

      camera.position.x += (pointerRef.current.x * 0.45 - camera.position.x) * 0.05;
      camera.position.y += (0.75 + pointerRef.current.y * 0.25 - camera.position.y) * 0.05;
      camera.lookAt(0, -0.05, 0);

      particles.rotation.y = t * 0.03;

      AGENT_ORDER.forEach((key, idx) => {
        const rig = rigs[key];
        const st = currentStates[key];
        const isSelected = currentSelected === key;
        const isHovered = localHover === key;
        const phase = idx * 1.7;

        if (rig.pulseTimer > 0) {
          rig.pulseTimer = Math.max(0, rig.pulseTimer - dt * 1.8);
        }
        const clickBounce = Math.sin(rig.pulseTimer * Math.PI) * 0.28;

        const targetHex = stateColorHex(st, ROBOT_METAS[key].accentHex);
        const targetColor = new THREE.Color(targetHex);
        rig.visorMat.color.lerp(targetColor, 0.12);
        rig.visorMat.emissive.lerp(targetColor, 0.12);
        rig.pedestalRingMat.color.lerp(targetColor, 0.12);
        rig.pedestalRingMat.emissive.lerp(targetColor, 0.12);
        rig.spotLight.color.lerp(targetColor, 0.12);

        const speed = st === 'working' || st === 'rechecking' ? 4.2 : 1.7;
        const amp = st === 'working' ? 0.12 : 0.07;
        const selectLift = isSelected ? 0.14 : isHovered ? 0.08 : 0;
        rig.bodyGroup.position.y = Math.sin(t * speed + phase) * amp + selectLift + clickBounce;

        const targetScale = isSelected ? 1.09 : isHovered ? 1.05 : 1.0;
        rig.root.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);

        const lookYaw = THREE.MathUtils.clamp(
          (pointerRef.current.x * 3.5 - rig.baseX) * 0.14,
          -0.45,
          0.45
        );
        const lookPitch = THREE.MathUtils.clamp(-pointerRef.current.y * 0.24, -0.25, 0.25);

        if (st === 'rechecking' && key === 'auditor') {
          rig.headGroup.rotation.y += (-0.55 - rig.headGroup.rotation.y) * 0.1;
          rig.headGroup.rotation.x += (0.05 - rig.headGroup.rotation.x) * 0.1;
        } else if (st === 'blocked') {
          rig.headGroup.rotation.y = Math.sin(t * 9) * 0.18;
          rig.headGroup.rotation.x = 0.15;
        } else {
          rig.headGroup.rotation.y += (lookYaw - rig.headGroup.rotation.y) * 0.1;
          rig.headGroup.rotation.x += (lookPitch - rig.headGroup.rotation.x) * 0.1;
        }

        const haloSpeed =
          st === 'working' || st === 'rechecking'
            ? 2.8
            : st === 'needs_review'
            ? 1.8
            : 0.6;
        rig.haloA.rotation.z += dt * haloSpeed;
        if (rig.haloB) {
          rig.haloB.rotation.x -= dt * haloSpeed * 0.8;
        }
        rig.coreMesh.rotation.y += dt * (st === 'working' ? 3.2 : 1.1);
        rig.coreMesh.rotation.x += dt * 0.6;

        if (st === 'working') {
          rig.leftArm.rotation.x = -0.55 + Math.sin(t * 7 + phase) * 0.35;
          rig.rightArm.rotation.x = -0.55 + Math.cos(t * 7 + phase) * 0.35;
          rig.leftArm.rotation.z = -0.15;
          rig.rightArm.rotation.z = 0.15;
        } else if (st === 'needs_review' || st === 'blocked') {
          rig.leftArm.rotation.x = -0.2;
          rig.rightArm.rotation.x = -0.2;
          rig.leftArm.rotation.z = -0.35 - Math.sin(t * 4) * 0.08;
          rig.rightArm.rotation.z = 0.35 + Math.sin(t * 4) * 0.08;
        } else if (rig.pulseTimer > 0.1) {
          rig.rightArm.rotation.z = 0.9 + Math.sin(t * 16) * 0.35;
          rig.rightArm.rotation.x = -0.4;
        } else {
          rig.leftArm.rotation.x += (Math.sin(t * 1.5 + phase) * 0.08 - rig.leftArm.rotation.x) * 0.1;
          rig.rightArm.rotation.x += (-Math.sin(t * 1.5 + phase) * 0.08 - rig.rightArm.rotation.x) * 0.1;
          rig.leftArm.rotation.z += (-0.08 - rig.leftArm.rotation.z) * 0.1;
          rig.rightArm.rotation.z += (0.08 - rig.rightArm.rotation.z) * 0.1;
        }

        const pulse =
          st === 'working' || st === 'needs_review' || st === 'rechecking'
            ? 1.7 + Math.sin(t * 6) * 0.55
            : isSelected || isHovered
            ? 2.1
            : 1.3;
        rig.visorMat.emissiveIntensity = pulse;
        rig.spotLight.intensity = isSelected ? 3.2 : st === 'working' ? 2.8 : 1.9;
      });

      const extActive = currentStates.extractor === 'working' || currentStates.extractor === 'completed';
      const audActive = currentStates.auditor === 'working' || currentStates.drafter === 'working';
      const fbActive = currentStates.auditor === 'rechecking';

      orb1.visible = extActive && (currentStates.auditor === 'working' || currentStates.extractor === 'working');
      tubeMat1.opacity = orb1.visible ? 0.72 : 0.25;
      if (orb1.visible) {
        orb1.position.copy(forwardCurve1.getPoint((t * 0.75) % 1));
      }

      orb2.visible = audActive && (currentStates.drafter === 'working' || currentStates.auditor === 'completed');
      tubeMat2.opacity = orb2.visible ? 0.72 : 0.25;
      if (orb2.visible) {
        orb2.position.copy(forwardCurve2.getPoint((t * 0.75 + 0.35) % 1));
      }

      fbOrb.visible = fbActive;
      fbTubeMat.opacity = fbActive ? 0.88 : 0.16;
      if (fbActive) {
        fbOrb.position.copy(feedbackCurve.getPoint((t * 0.85) % 1));
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.dispose();
    };
  }, [onSelectAgent]);

  const triggerCardClick = (agent: AgentKey) => {
    if (rigsRef.current?.[agent]) {
      rigsRef.current[agent].pulseTimer = 1.0;
    }
    onSelectAgent(agent);
  };

  return (
    <section
      aria-label={t.stage.title}
      className="glass-panel relative overflow-hidden rounded-2xl shadow-xl dark:shadow-2xl"
    >
      {/* Top Stage Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-3 dark:border-slate-800/80 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 ring-1 ring-cyan-500/35 dark:text-cyan-300 dark:ring-cyan-400/30">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm font-semibold tracking-wide text-slate-900 dark:text-white sm:text-base">
                {t.stage.title}
              </h2>
              {isAnalyzing && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-medium text-cyan-700 dark:text-cyan-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-ping dark:bg-cyan-300" />
                  {t.stage.liveExecution}
                </span>
              )}
              {feedbackIterations > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-200">
                  <RefreshCw className="h-3 w-3" />
                  {t.stage.feedbackLoops}: {feedbackIterations}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">{t.stage.hint}</p>
          </div>
        </div>

        {/* Interactive Stage Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {onSimulatePipeline && (
            <button
              type="button"
              onClick={onSimulatePipeline}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-700 transition hover:bg-cyan-500/20 disabled:opacity-40 dark:border-cyan-400/35 dark:text-cyan-200"
            >
              <Play className="h-3.5 w-3.5" />
              {t.stage.animateWorkflow}
            </button>
          )}
          {onTriggerFeedbackDemo && (
            <button
              type="button"
              onClick={onTriggerFeedbackDemo}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-500/20 disabled:opacity-40 dark:border-amber-400/35 dark:text-amber-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {t.stage.feedbackLoopArc}
            </button>
          )}
          {onResetShowcase && (
            <button
              type="button"
              onClick={onResetShowcase}
              disabled={isAnalyzing}
              title={t.stage.reset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.stage.reset}
            </button>
          )}
        </div>
      </div>

      {/* 3D WebGL Canvas (always LTR coordinates for 3D space) */}
      <div
        dir="ltr"
        className={`cyber-grid relative h-[300px] w-full sm:h-[340px] ${
          theme === 'light' ? 'bg-gradient-to-b from-slate-100/80 to-slate-200/40' : ''
        }`}
      >
        {!webglFailed ? (
          <div ref={mountRef} data-testid="robot-webgl-canvas" className="h-full w-full" />
        ) : (
          <div
            data-testid="robot-fallback-stage"
            className="flex h-full w-full items-center justify-around px-4"
          >
            {AGENT_ORDER.map((key) => {
              const meta = ROBOT_METAS[key];
              const st = states[key];
              const active = st === 'working' || st === 'rechecking';
              return (
                <motion.button
                  key={key}
                  type="button"
                  onClick={() => triggerCardClick(key)}
                  animate={{
                    y: active ? [-6, 6, -6] : [-3, 3, -3],
                    scale: selectedAgent === key ? 1.07 : 1,
                  }}
                  transition={{ repeat: Infinity, duration: active ? 1.4 : 3 }}
                  className={`flex flex-col items-center rounded-2xl border bg-white/85 p-5 transition dark:bg-slate-900/80 ${meta.ringClass}`}
                >
                  <Bot className="h-12 w-12" style={{ color: meta.accentHex }} />
                  <span className="mt-2 font-mono text-xs font-semibold text-slate-900 dark:text-white">
                    {meta.codeName}
                  </span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400">
                    {t.robotStates[st].label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        )}

        {hoveredAgent && (
          <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full border border-slate-300 bg-white/95 px-3 py-1 text-xs text-slate-800 shadow-lg backdrop-blur dark:border-slate-600/70 dark:bg-slate-950/90 dark:text-slate-200">
            <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-300">
              {ROBOT_METAS[hoveredAgent].codeName}
            </span>{' '}
            — {t.robots[hoveredAgent].title} ({t.stage.clickToInspect})
          </div>
        )}
      </div>

      {/* Synchronized 3-Agent Interactive Cards */}
      <div className="grid grid-cols-1 gap-3 border-t border-slate-200/80 bg-slate-100/60 p-3 dark:border-slate-800/80 dark:bg-slate-950/40 sm:grid-cols-3 sm:p-4">
        {AGENT_ORDER.map((key, idx) => {
          const meta = ROBOT_METAS[key];
          const state = states[key];
          const sMeta = STATE_META[state];
          const rText = t.robots[key];
          const sText = t.robotStates[state];
          const isSelected = selectedAgent === key;

          return (
            <motion.button
              key={key}
              type="button"
              onClick={() => triggerCardClick(key)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-start transition ${
                isSelected
                  ? `bg-white dark:bg-slate-900/95 ${meta.ringClass} ${meta.glowClass}`
                  : 'border-slate-200 bg-white/75 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/55 dark:hover:border-slate-700 dark:hover:bg-slate-900/80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      dir="ltr"
                      className={`inline-flex shrink-0 whitespace-nowrap items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${meta.badgeClass}`}
                    >
                      0{idx + 1} · {meta.codeName}
                    </span>
                    <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                      {rText.role}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {rText.title}
                  </h3>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${sMeta.pillClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${sMeta.dotClass}`} />
                  {sText.label}
                </span>
              </div>

              <p className="mt-2 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                {rText.specialty}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-slate-200/80 pt-2 text-[11px] text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <Activity className="h-3 w-3" style={{ color: meta.accentHex }} />
                  {sText.description}
                </span>
                <MousePointerClick className="h-3.5 w-3.5 opacity-40 transition group-hover:opacity-100" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
