<template>
  <div class="dh-monitor-3d">
    <div class="scene-header">
      <h3>{{ $t('dhMonitor.scene3D.title') }}</h3>
      <div class="scene-controls">
        <a-button type="text" @click="showHistoricalData">
          {{ $t('dhMonitor.scene3D.historicalData') }}
        </a-button>
        <a-button type="text" @click="toggleFullscreen">
          {{ $t('dhMonitor.scene3D.fullscreen') }}
        </a-button>
      </div>
    </div>
    <div ref="sceneContainer" class="scene-container">
      <div v-if="loading" class="loading-overlay">
        <a-spin size="large" />
        <p>{{ $t('common.loading') }}</p>
      </div>
      <div v-if="error" class="error-overlay">
        <a-result status="error" :title="$t('common.error')" :sub-title="error">
          <template #extra>
            <a-button type="primary" @click="initScene">
              {{ $t('common.retry') }}
            </a-button>
          </template>
        </a-result>
      </div>
    </div>

    <!-- UPS信息弹窗 -->
    <a-modal
      v-model:open="upsModalVisible"
      :title="$t('dhMonitor.scene3D.upsInfo')"
      :footer="null"
      width="600px"
    >
      <div v-if="selectedUps" class="ups-info">
        <a-descriptions :column="2" bordered>
          <a-descriptions-item :label="$t('common.name')">
            {{ selectedUps.name }}
          </a-descriptions-item>
          <a-descriptions-item label="状态">
            <a-tag :color="getUpsStatusColor(selectedUps.status)">
              {{ getUpsStatusText(selectedUps.status) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="负载功率"> {{ selectedUps.loadPower }}% </a-descriptions-item>
          <a-descriptions-item label="输入电压">
            {{ selectedUps.inputVoltage }}V
          </a-descriptions-item>
          <a-descriptions-item label="输出电压">
            {{ selectedUps.outputVoltage }}V
          </a-descriptions-item>
          <a-descriptions-item label="电池电量">
            {{ selectedUps.batteryLevel }}%
          </a-descriptions-item>
          <a-descriptions-item label="温度"> {{ selectedUps.temperature }}°C </a-descriptions-item>
          <a-descriptions-item label="更新时间">
            {{ formatTime(selectedUps.lastUpdateTime) }}
          </a-descriptions-item>
        </a-descriptions>
      </div>
    </a-modal>

    <!-- 视频监控弹窗 -->
    <a-modal
      v-model:open="videoModalVisible"
      :title="$t('dhMonitor.scene3D.videoMonitor')"
      :footer="null"
      width="800px"
    >
      <div v-if="selectedCamera" class="video-info">
        <div class="video-player">
          <video
            :src="selectedCamera.streamUrl"
            controls
            autoplay
            muted
            style="width: 100%; height: 400px"
          >
            您的浏览器不支持视频播放
          </video>
        </div>
        <div class="video-details">
          <a-descriptions :column="2" bordered>
            <a-descriptions-item :label="$t('common.name')">
              {{ selectedCamera.name }}
            </a-descriptions-item>
            <a-descriptions-item label="状态">
              <a-tag :color="selectedCamera.status === 'online' ? 'green' : 'red'">
                {{ selectedCamera.status === 'online' ? '在线' : '离线' }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="分辨率">
              {{ selectedCamera.resolution }}
            </a-descriptions-item>
            <a-descriptions-item label="帧率"> {{ selectedCamera.fps }} FPS </a-descriptions-item>
          </a-descriptions>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getDhMonitorUpsInfo, getDhMonitorVideoStream } from '@/api/modules/dhMonitor';
import type { DhMonitorUpsInfo, DhMonitorVideoStream } from '@/types/api';

const { t } = useI18n();

// 响应式数据
const sceneContainer = ref<HTMLElement>();
const loading = ref(true);
const error = ref('');
const upsModalVisible = ref(false);
const videoModalVisible = ref(false);
const selectedUps = ref<DhMonitorUpsInfo | null>(null);
const selectedCamera = ref<DhMonitorVideoStream | null>(null);

// Three.js 相关
let scene: THREE.Scene;
let camera: THREE.PerspectiveCamera;
let renderer: THREE.WebGLRenderer;
let controls: OrbitControls;
let animationId: number;

// 模型对象
const upsModels = ref<THREE.Object3D[]>([]);
const cameraModels = ref<THREE.Object3D[]>([]);

// 初始化3D场景
const initScene = async () => {
  if (!sceneContainer.value) return;

  try {
    loading.value = true;
    error.value = '';

    // 创建场景
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);

    // 创建相机
    const width = sceneContainer.value.clientWidth;
    const height = sceneContainer.value.clientHeight;
    camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    // 设置更现实的观察角度 - 从机房门口向内看
    camera.position.set(0, 2, 6);
    camera.lookAt(0, 1, 0);

    // 创建渲染器
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    // 提升整体亮度感知
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    sceneContainer.value.appendChild(renderer.domElement);

    // 初始适配容器宽高
    updateViewportSize();

    // 创建控制器
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // 添加灯光 - 模拟机房照明环境
    const ambientLight = new THREE.AmbientLight(0x404040, 0.7);
    scene.add(ambientLight);

    // 半球光，提升整体明亮度与漫反射细节
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x808080, 0.6);
    hemiLight.position.set(0, 5, 0);
    scene.add(hemiLight);

    // 主照明灯（模拟机房LED照明）
    const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
    mainLight.position.set(0, 5, 0);
    mainLight.target.position.set(0, 0, 0);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.1;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -10;
    mainLight.shadow.camera.right = 10;
    mainLight.shadow.camera.top = 10;
    mainLight.shadow.camera.bottom = -10;
    scene.add(mainLight);

    // 补充照明（模拟应急照明）
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.6);
    fillLight.position.set(-5, 3, 5);
    fillLight.target.position.set(0, 0, 0);
    scene.add(fillLight);

    // 侧面补光，改善机柜与UPS的正面细节
    const sideFill = new THREE.DirectionalLight(0xffffff, 0.4);
    sideFill.position.set(4, 2.5, -3);
    sideFill.target.position.set(0, 1, 0);
    scene.add(sideFill);

    // 设备指示灯（模拟设备状态灯）
    const deviceLight = new THREE.PointLight(0x00ff00, 0.5, 10);
    deviceLight.position.set(0, 1, 0);
    scene.add(deviceLight);

    // 创建机房环境
    await createRoomEnvironment();

    // 加载3D模型
    await loadModels();

    // 事件监听：窗口尺寸及全屏变化时自适应
    window.addEventListener('resize', updateViewportSize);
    document.addEventListener('fullscreenchange', updateViewportSize);

    // 开始渲染循环
    animate();

    loading.value = false;
  } catch (err) {
    console.error('初始化3D场景失败:', err);
    error.value = '初始化3D场景失败';
    loading.value = false;
  }
};

// 创建机房环境
const createRoomEnvironment = () => {
  // 创建地面 - 现实机房尺寸：12m x 8m
  const floorGeometry = new THREE.PlaneGeometry(12, 8);
  const floorMaterial = new THREE.MeshLambertMaterial({
    color: 0x2c3e50,
    transparent: true,
    opacity: 0.9,
  });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // 添加地面网格线
  const gridHelper = new THREE.GridHelper(12, 24, 0x34495e, 0x34495e);
  gridHelper.position.y = 0.01;
  scene.add(gridHelper);

  // 创建墙壁
  const wallMaterial = new THREE.MeshLambertMaterial({
    color: 0xecf0f1,
    transparent: true,
    opacity: 0.95,
  });

  // 后墙
  const backWallGeometry = new THREE.PlaneGeometry(12, 3);
  const backWall = new THREE.Mesh(backWallGeometry, wallMaterial);
  backWall.position.set(0, 1.5, -4);
  scene.add(backWall);

  // 左墙
  const leftWallGeometry = new THREE.PlaneGeometry(8, 3);
  const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
  leftWall.position.set(-6, 1.5, 0);
  leftWall.rotation.y = Math.PI / 2;
  scene.add(leftWall);

  // 右墙
  const rightWallGeometry = new THREE.PlaneGeometry(8, 3);
  const rightWall = new THREE.Mesh(rightWallGeometry, wallMaterial);
  rightWall.position.set(6, 1.5, 0);
  rightWall.rotation.y = -Math.PI / 2;
  scene.add(rightWall);

  // 添加天花板
  const ceilingGeometry = new THREE.PlaneGeometry(12, 8);
  const ceilingMaterial = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.8,
  });
  const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
  ceiling.position.set(0, 3, 0);
  ceiling.rotation.x = Math.PI / 2;
  scene.add(ceiling);

  // 添加机房标识
  addRoomLabels();

  // 添加机房基础设施
  addInfrastructure();
};

// 添加机房基础设施
const addInfrastructure = () => {
  // 添加走线槽
  addCableTrays();

  // 添加空调设备
  addAirConditioning();

  // 添加消防设备
  // addFireSafety();

  // 添加照明设备
  addLighting();
};

// 添加走线槽
const addCableTrays = () => {
  // 主走线槽（沿墙壁）
  const cableTrayGeometry = new THREE.BoxGeometry(0.2, 0.1, 8);
  const cableTrayMaterial = new THREE.MeshLambertMaterial({ color: 0x7f8c8d });

  // 左墙走线槽
  const leftCableTray = new THREE.Mesh(cableTrayGeometry, cableTrayMaterial);
  leftCableTray.position.set(-5.8, 2.2, 0);
  scene.add(leftCableTray);

  // 右墙走线槽
  const rightCableTray = new THREE.Mesh(cableTrayGeometry, cableTrayMaterial);
  rightCableTray.position.set(5.8, 2.2, 0);
  scene.add(rightCableTray);

  // 后墙走线槽
  const backCableTrayGeometry = new THREE.BoxGeometry(12, 0.1, 0.2);
  const backCableTray = new THREE.Mesh(backCableTrayGeometry, cableTrayMaterial);
  backCableTray.position.set(0, 2.2, -3.8);
  scene.add(backCableTray);
};

// 添加空调设备
const addAirConditioning = () => {
  // 精密空调（机房后部）
  const acGeometry = new THREE.BoxGeometry(1.5, 1.8, 0.8);
  const acMaterial = new THREE.MeshLambertMaterial({ color: 0x3498db });
  const acMesh = new THREE.Mesh(acGeometry, acMaterial);
  acMesh.position.set(0, 0.9, -3.2);
  acMesh.castShadow = true;
  scene.add(acMesh);

  // 空调出风口
  const ventGeometry = new THREE.BoxGeometry(0.1, 0.3, 0.6);
  const ventMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
  const ventMesh = new THREE.Mesh(ventGeometry, ventMaterial);
  ventMesh.position.set(0, 2.2, -3.2);
  scene.add(ventMesh);
};

// 添加消防设备
// const addFireSafety = () => {
//   // 烟感探测器
//   const smokeDetectorGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.05, 8);
//   const smokeDetectorMaterial = new THREE.MeshLambertMaterial({ color: 0xe74c3c });

//   const smokeDetectorPositions = [
//     { x: -3, y: 2.8, z: -2 },
//     { x: 3, y: 2.8, z: -2 },
//     { x: 0, y: 2.8, z: 2 },
//   ];

//   smokeDetectorPositions.forEach((pos) => {
//     const smokeDetector = new THREE.Mesh(smokeDetectorGeometry, smokeDetectorMaterial);
//     smokeDetector.position.set(pos.x, pos.y, pos.z);
//     scene.add(smokeDetector);
//   });

//   // 消防喷头
//   const sprinklerGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8);
//   const sprinklerMaterial = new THREE.MeshLambertMaterial({ color: 0x95a5a6 });

//   const sprinklerPositions = [
//     { x: -2, y: 2.9, z: -1 },
//     { x: 2, y: 2.9, z: -1 },
//     { x: -2, y: 2.9, z: 1 },
//     { x: 2, y: 2.9, z: 1 },
//   ];

//   sprinklerPositions.forEach((pos) => {
//     const sprinkler = new THREE.Mesh(sprinklerGeometry, sprinklerMaterial);
//     sprinkler.position.set(pos.x, pos.y, pos.z);
//     scene.add(sprinkler);
//   });
// };

// 添加照明设备
const addLighting = () => {
  // LED灯带
  const lightGeometry = new THREE.BoxGeometry(1.2, 0.05, 0.3);
  const lightMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.8,
  });

  const lightPositions = [
    { x: -2, y: 2.8, z: -1 },
    { x: 2, y: 2.8, z: -1 },
    { x: -2, y: 2.8, z: 1 },
    { x: 2, y: 2.8, z: 1 },
  ];

  lightPositions.forEach((pos) => {
    const light = new THREE.Mesh(lightGeometry, lightMaterial);
    light.position.set(pos.x, pos.y, pos.z);
    scene.add(light);
  });
};

// 添加机房标识
const addRoomLabels = () => {
  // 添加机房区域标识
  const labelGeometry = new THREE.PlaneGeometry(2, 0.5);
  const labelMaterial = new THREE.MeshBasicMaterial({
    color: 0x3498db,
    transparent: true,
    opacity: 0.8,
  });

  // 主机房标识
  const mainRoomLabel = new THREE.Mesh(labelGeometry, labelMaterial);
  mainRoomLabel.position.set(0, 2.8, 0);
  mainRoomLabel.rotation.x = -Math.PI / 2;
  scene.add(mainRoomLabel);
};

// 加载3D模型
const loadModels = async () => {
  const loader = new GLTFLoader();

  try {
    // 创建UPS设备区域（机房后部）
    await createUpsArea(loader);

    // 创建机柜区域（机房中部）
    await createCabinetArea(loader);

    // 创建网络设备区域（机房前部）
    await createNetworkArea();

    // 添加监控设备
    await createMonitoringDevices();

    // 添加设备标签和状态指示
    addDeviceLabels();

    // 添加点击事件监听
    addClickListeners();
  } catch (err) {
    console.error('加载模型失败:', err);
  }
};

// 创建UPS设备区域
const createUpsArea = async (loader: GLTFLoader) => {
  // 加载UPS模型
  const upsModel = await loadGLTF(loader, '/models/UPS系统.glb');
  if (upsModel) {
    // 创建2个UPS实例，放置在机房后部
    for (let i = 0; i < 2; i++) {
      const upsInstance = upsModel.clone();
      // 现实UPS尺寸：约0.6m x 0.6m x 1.2m
      upsInstance.position.set(i * 1.2 - 0.6, 0, -3.5);
      upsInstance.scale.setScalar(0.8); // 适当放大
      upsInstance.userData = { type: 'ups', id: `ups-${i + 1}` };
      scene.add(upsInstance);
      upsModels.value.push(upsInstance);
    }
  } else {
    // 如果模型加载失败，创建简单的UPS几何体
    createSimpleUps();
  }
};

// 创建简单UPS几何体
const createSimpleUps = () => {
  for (let i = 0; i < 2; i++) {
    const upsGeometry = new THREE.BoxGeometry(0.6, 1.2, 0.6);
    const upsMaterial = new THREE.MeshLambertMaterial({ color: 0x34495e });
    const upsMesh = new THREE.Mesh(upsGeometry, upsMaterial);
    upsMesh.position.set(i * 1.2 - 0.6, 0.6, -3.5);
    upsMesh.castShadow = true;
    upsMesh.userData = { type: 'ups', id: `ups-${i + 1}` };
    scene.add(upsMesh);
    upsModels.value.push(upsMesh);
  }
};

// 创建机柜区域
const createCabinetArea = async (loader: GLTFLoader) => {
  // 加载机柜模型
  const cabinetModel = await loadGLTF(loader, '/models/机柜.glb');
  if (cabinetModel) {
    // 创建6个机柜，按现实机房布局排列
    // 现实机柜尺寸：约0.6m x 2.0m x 1.0m
    const cabinetPositions = [
      { x: -2.5, z: -1.5 }, // 左排
      { x: -2.5, z: 0 },
      { x: -2.5, z: 1.5 },
      { x: 2.5, z: -1.5 }, // 右排
      { x: 2.5, z: 0 },
      { x: 2.5, z: 1.5 },
    ];

    cabinetPositions.forEach((pos, index) => {
      const cabinetInstance = cabinetModel.clone();
      cabinetInstance.position.set(pos.x, 0, pos.z);
      cabinetInstance.scale.setScalar(1.2); // 适当放大
      cabinetInstance.userData = { type: 'cabinet', id: `cabinet-${index + 1}` };
      scene.add(cabinetInstance);
    });
  } else {
    // 如果模型加载失败，创建简单的机柜几何体
    createSimpleCabinets();
  }
};

// 创建简单机柜几何体
const createSimpleCabinets = () => {
  const cabinetPositions = [
    { x: -2.5, z: -1.5 },
    { x: -2.5, z: 0 },
    { x: -2.5, z: 1.5 },
    { x: 2.5, z: -1.5 },
    { x: 2.5, z: 0 },
    { x: 2.5, z: 1.5 },
  ];

  cabinetPositions.forEach((pos, index) => {
    const cabinetGeometry = new THREE.BoxGeometry(0.6, 2.0, 1.0);
    const cabinetMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e50 });
    const cabinetMesh = new THREE.Mesh(cabinetGeometry, cabinetMaterial);
    cabinetMesh.position.set(pos.x, 1.0, pos.z);
    cabinetMesh.castShadow = true;
    cabinetMesh.userData = { type: 'cabinet', id: `cabinet-${index + 1}` };
    scene.add(cabinetMesh);
  });
};

// 创建网络设备区域
const createNetworkArea = () => {
  // 创建网络机柜（交换机、路由器等）
  const networkGeometry = new THREE.BoxGeometry(0.8, 1.5, 0.4);
  const networkMaterial = new THREE.MeshLambertMaterial({ color: 0x27ae60 });
  const networkMesh = new THREE.Mesh(networkGeometry, networkMaterial);
  networkMesh.position.set(0, 0.75, 3);
  networkMesh.castShadow = true;
  networkMesh.userData = { type: 'network', id: 'network-1' };
  scene.add(networkMesh);
};

// 创建监控设备
const createMonitoringDevices = () => {
  // 添加摄像头模型（现实尺寸）
  const cameraPositions = [
    { x: -5, y: 2.5, z: -3.5 }, // 后墙左上
    { x: 5, y: 2.5, z: -3.5 }, // 后墙右上
    { x: 0, y: 2.5, z: 3.5 }, // 前墙中央
    { x: -5, y: 2.5, z: 0 }, // 左墙中央
    { x: 5, y: 2.5, z: 0 }, // 右墙中央
  ];

  cameraPositions.forEach((pos, index) => {
    // 创建圆顶式监控摄像头
    const cameraGroup = new THREE.Group();

    // 1. 摄像头底座（矩形基座）
    const baseGeometry = new THREE.BoxGeometry(0.15, 0.05, 0.12);
    const baseMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.set(0, 0.025, 0);
    base.castShadow = true;
    cameraGroup.add(base);

    // 2. 摄像头圆顶（半球体）
    const domeGeometry = new THREE.SphereGeometry(0.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const dome = new THREE.Mesh(domeGeometry, domeMaterial);
    dome.position.set(0, 0.08, 0);
    dome.castShadow = true;
    cameraGroup.add(dome);

    // 3. 摄像头镜头（同心圆）
    // 外圈
    const outerLensGeometry = new THREE.RingGeometry(0.02, 0.04, 16);
    const outerLensMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      side: THREE.DoubleSide,
    });
    const outerLens = new THREE.Mesh(outerLensGeometry, outerLensMaterial);
    outerLens.position.set(0, 0.08, 0.08);
    outerLens.rotation.x = -Math.PI / 2;
    cameraGroup.add(outerLens);

    // 中圈
    const middleLensGeometry = new THREE.RingGeometry(0.015, 0.025, 16);
    const middleLensMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    const middleLens = new THREE.Mesh(middleLensGeometry, middleLensMaterial);
    middleLens.position.set(0, 0.08, 0.081);
    middleLens.rotation.x = -Math.PI / 2;
    cameraGroup.add(middleLens);

    // 内圈（镜头中心）
    const innerLensGeometry = new THREE.CircleGeometry(0.01, 16);
    const innerLensMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      side: THREE.DoubleSide,
    });
    const innerLens = new THREE.Mesh(innerLensGeometry, innerLensMaterial);
    innerLens.position.set(0, 0.08, 0.082);
    innerLens.rotation.x = -Math.PI / 2;
    cameraGroup.add(innerLens);

    // 4. 摄像头支架（连接杆）
    const supportGeometry = new THREE.CylinderGeometry(0.01, 0.01, 0.1, 8);
    const supportMaterial = new THREE.MeshLambertMaterial({ color: 0x34495e });
    const support = new THREE.Mesh(supportGeometry, supportMaterial);
    support.position.set(0, 0.15, 0);
    support.rotation.z = Math.PI / 2;
    support.castShadow = true;
    cameraGroup.add(support);

    // 设置摄像头组的位置和用户数据
    cameraGroup.position.set(pos.x, pos.y, pos.z);
    cameraGroup.userData = { type: 'camera', id: `camera-${index + 1}` };

    // 为每个子对象也设置userData，确保点击检测
    cameraGroup.children.forEach((child) => {
      if (child.userData) {
        child.userData.type = 'camera';
        child.userData.id = `camera-${index + 1}`;
      }
    });

    console.log('创建摄像头:', `camera-${index + 1}`, '位置:', pos);
    scene.add(cameraGroup);
    cameraModels.value.push(cameraGroup);
  });

  // 添加温湿度传感器
  // const sensorPositions = [
  //   { x: -2, y: 1.5, z: -2 },
  //   { x: 2, y: 1.5, z: -2 },
  //   { x: 0, y: 1.5, z: 2 },
  // ];

  // sensorPositions.forEach((pos, index) => {
  //   const sensorGeometry = new THREE.SphereGeometry(0.05, 8, 8);
  //   const sensorMaterial = new THREE.MeshLambertMaterial({ color: 0xf39c12 });
  //   const sensorMesh = new THREE.Mesh(sensorGeometry, sensorMaterial);
  //   sensorMesh.position.set(pos.x, pos.y, pos.z);
  //   sensorMesh.userData = { type: 'sensor', id: `sensor-${index + 1}` };
  //   scene.add(sensorMesh);
  // });
};

// 添加设备标签和状态指示
const addDeviceLabels = () => {
  // 为UPS设备添加状态指示灯
  upsModels.value.forEach((ups) => {
    // 状态指示灯 - 位置调整到UPS设备顶部
    const statusLightGeometry = new THREE.SphereGeometry(0.03, 8, 8);
    const statusLightMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff00, // 绿色表示正常
      transparent: true,
      opacity: 0.8,
    });
    const statusLight = new THREE.Mesh(statusLightGeometry, statusLightMaterial);
    statusLight.position.set(0.2, 0.6, 0.2); // 调整到UPS设备顶部右侧
    ups.add(statusLight);

    // 设备标签 - 位置调整到UPS设备正面
    // const labelGeometry = new THREE.PlaneGeometry(0.6, 0.15);
    // const labelMaterial = new THREE.MeshBasicMaterial({
    //   color: 0xffffff,
    //   transparent: true,
    //   opacity: 0.9,
    // });
    // const label = new THREE.Mesh(labelGeometry, labelMaterial);
    // label.position.set(0, 0.3, 0.31); // 调整到UPS设备正面中央
    // label.lookAt(camera.position);
    // ups.add(label);
  });

  // 为机柜添加状态指示
  const cabinetObjects = scene.children.filter((child) => child.userData.type === 'cabinet');

  cabinetObjects.forEach((cabinet, index) => {
    // 机柜状态指示灯 - 位置调整到机柜顶部
    const cabinetLightGeometry = new THREE.SphereGeometry(0.02, 8, 8);
    const cabinetLightMaterial = new THREE.MeshBasicMaterial({
      color: index % 2 === 0 ? 0x00ff00 : 0xffaa00, // 交替显示绿色和橙色
      transparent: true,
      opacity: 0.8,
    });
    const cabinetLight = new THREE.Mesh(cabinetLightGeometry, cabinetLightMaterial);
    cabinetLight.position.set(0.25, 1.0, 0.4); // 调整到机柜顶部前方
    cabinet.add(cabinetLight);

    // 机柜标签 - 位置调整到机柜正面
    // const cabinetLabelGeometry = new THREE.PlaneGeometry(0.4, 0.1);
    // const cabinetLabelMaterial = new THREE.MeshBasicMaterial({
    //   color: 0xffffff,
    //   transparent: true,
    //   opacity: 0.9,
    // });
    // const cabinetLabel = new THREE.Mesh(cabinetLabelGeometry, cabinetLabelMaterial);
    // cabinetLabel.position.set(0, 0.5, 0.51); // 调整到机柜正面中央
    // cabinetLabel.lookAt(camera.position);
    // cabinet.add(cabinetLabel);
  });

  // 为摄像头添加状态指示
  cameraModels.value.forEach((camera) => {
    // 摄像头状态灯 - 位置调整到摄像头侧面
    const cameraLightGeometry = new THREE.SphereGeometry(0.01, 8, 8);
    const cameraLightMaterial = new THREE.MeshBasicMaterial({
      color: 0xff0000, // 红色表示录制中
      transparent: true,
      opacity: 0.8,
    });
    const cameraLight = new THREE.Mesh(cameraLightGeometry, cameraLightMaterial);
    cameraLight.position.set(0.06, 0.08, 0.02); // 调整到摄像头圆顶侧面
    camera.add(cameraLight);
  });
};

// 加载GLTF模型
const loadGLTF = (loader: GLTFLoader, url: string): Promise<THREE.Group | null> => {
  return new Promise((resolve) => {
    loader.load(
      url,
      (gltf) => {
        resolve(gltf.scene);
      },
      undefined,
      (error) => {
        console.warn(`加载模型失败: ${url}`, error);
        resolve(null);
      },
    );
  });
};

// 添加点击事件监听
const addClickListeners = () => {
  if (!renderer) return;

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  const onMouseClick = (event: MouseEvent) => {
    if (!sceneContainer.value) return;

    const rect = sceneContainer.value.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
      const object = intersects[0].object;

      // 查找包含userData的对象（可能是父级Group）
      let targetObject: THREE.Object3D | null = object;
      while (targetObject && !targetObject.userData.type) {
        targetObject = targetObject.parent;
      }

      if (targetObject && targetObject.userData) {
        const userData = targetObject.userData;
        console.log('点击对象类型:', userData.type, 'ID:', userData.id);

        if (userData.type === 'ups') {
          handleUpsClick(userData.id);
        } else if (userData.type === 'camera') {
          handleCameraClick(userData.id);
        }
      }
    }
  };

  renderer.domElement.addEventListener('click', onMouseClick);
};

// 处理UPS点击
const handleUpsClick = async (upsId: string) => {
  try {
    const response = await getDhMonitorUpsInfo(upsId as 'ups1' | 'ups2');
    selectedUps.value = response.data as DhMonitorUpsInfo;
    upsModalVisible.value = true;
  } catch (err) {
    console.error('获取UPS信息失败:', err);
  }
};

// 处理摄像头点击
const handleCameraClick = async (cameraId: string) => {
  try {
    console.log('点击摄像头:', cameraId);
    const response = await getDhMonitorVideoStream(cameraId as 'camera1' | 'camera2' | 'camera3');
    console.log('获取视频流响应:', response);
    selectedCamera.value = response.data as DhMonitorVideoStream;
    videoModalVisible.value = true;
  } catch (err) {
    console.error('获取视频流失败:', err);
    // 如果API调用失败，使用模拟数据
    selectedCamera.value = {
      cameraId: cameraId,
      name: `摄像头 ${cameraId}`,
      streamUrl: '/机房监控视频.mp4',
      status: 'online',
      resolution: '1920x1080',
      fps: 30,
    };
    videoModalVisible.value = true;
  }
};

// 渲染循环
const animate = () => {
  animationId = requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
};

// 视口自适应更新（包含全屏）
const updateViewportSize = () => {
  if (!sceneContainer.value || !renderer || !camera) return;

  // 如果处于全屏，使用屏幕尺寸；否则使用容器尺寸
  const isFullscreen = !!document.fullscreenElement;
  const width = isFullscreen ? window.innerWidth : sceneContainer.value.clientWidth;
  const height = isFullscreen ? window.innerHeight : sceneContainer.value.clientHeight;

  camera.aspect = width / height || 1;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
};

// 全屏切换
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    sceneContainer.value?.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
};

// 显示历史数据
const showHistoricalData = () => {
  // TODO: 实现历史数据功能
  console.log('显示历史数据');
};

// 获取UPS状态颜色
const getUpsStatusColor = (status: string) => {
  switch (status) {
    case 'normal':
      return 'green';
    case 'warning':
      return 'orange';
    case 'critical':
      return 'red';
    default:
      return 'default';
  }
};

// 获取UPS状态文本
const getUpsStatusText = (status: string) => {
  switch (status) {
    case 'normal':
      return t('dhMonitor.deviceStatus.good');
    case 'warning':
      return t('dhMonitor.deviceStatus.warning');
    case 'critical':
      return t('dhMonitor.deviceStatus.critical');
    default:
      return status;
  }
};

// 格式化时间
const formatTime = (time: string) => {
  return new Date(time).toLocaleString();
};

// 清理资源
const cleanup = () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  if (renderer) {
    renderer.dispose();
  }
  if (controls) {
    controls.dispose();
  }
};

// 生命周期
onMounted(() => {
  initScene();
});

onUnmounted(() => {
  cleanup();
  window.removeEventListener('resize', updateViewportSize);
  document.removeEventListener('fullscreenchange', updateViewportSize);
});
</script>

<style scoped lang="less">
.dh-monitor-3d {
  height: 100%;
  display: flex;
  flex-direction: column;

  .scene-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background: #fff;
    border-bottom: 1px solid #f0f0f0;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }

    .scene-controls {
      display: flex;
      gap: 8px;
    }
  }

  .scene-container {
    flex: 1;
    position: relative;
    background: #f5f5f5;

    .loading-overlay,
    .error-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      background: rgba(255, 255, 255, 0.9);
      z-index: 10;
    }

    .loading-overlay {
      p {
        margin-top: 16px;
        color: #666;
      }
    }
  }
}

.ups-info,
.video-info {
  .video-player {
    margin-bottom: 16px;
  }

  .video-details {
    margin-top: 16px;
  }
}
</style>
