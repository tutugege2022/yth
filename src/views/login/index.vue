<template>
  <div class="login-container">
    <!-- 背景动画Canvas -->
    <canvas ref="backgroundCanvas" class="background-canvas"></canvas>

    <div class="login-box">
      <div class="login-header">
        <h2>{{ $t('login.title') }}</h2>
        <p>{{ $t('login.subtitle') }}</p>
      </div>

      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        @finish="handleLogin"
        class="login-form"
      >
        <a-form-item name="username">
          <a-input
            v-model:value="formData.username"
            :placeholder="$t('login.usernamePlaceholder')"
            size="large"
            :prefix="h(UserOutlined)"
          />
        </a-form-item>

        <a-form-item name="password">
          <a-input-password
            v-model:value="formData.password"
            :placeholder="$t('login.passwordPlaceholder')"
            size="large"
            :prefix="h(LockOutlined)"
          />
        </a-form-item>

        <a-form-item name="captcha">
          <div class="captcha-container">
            <a-input
              v-model:value="formData.captcha"
              :placeholder="$t('login.captchaPlaceholder')"
              size="large"
              :prefix="h(SafetyCertificateOutlined)"
              class="captcha-input"
            />
            <div class="captcha-image" @click="refreshCaptcha">
              <img :src="captchaImage" :alt="$t('login.captchaAlt')" />
              <span class="refresh-text">{{ $t('login.refreshCaptcha') }}</span>
            </div>
          </div>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            :loading="loading"
            class="login-button"
          >
            {{ $t('login.loginButton') }}
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, h, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { useI18n } from 'vue-i18n';
import { UserOutlined, LockOutlined, SafetyCertificateOutlined } from '@ant-design/icons-vue';
import { useUserStore } from '../../store/user';
import { loginApi, getCaptchaApi } from '../../api/modules/auth';

const { t } = useI18n();
const router = useRouter();
const userStore = useUserStore();

// 表单数据
const formData = reactive({
  username: '',
  password: '',
  captcha: '',
});

// 表单验证规则
const rules = {
  username: [{ required: true, message: t('login.usernameRequired'), trigger: 'blur' }],
  password: [
    { required: true, message: t('login.passwordRequired'), trigger: 'blur' },
    {
      pattern: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{13,}$/,
      message: t('login.passwordFormat'),
      trigger: 'blur',
    },
  ],
  captcha: [{ required: true, message: t('login.captchaRequired'), trigger: 'blur' }],
};

// 响应式数据
const loading = ref(false);
const captchaImage = ref('');
const formRef = ref();
const backgroundCanvas = ref<HTMLCanvasElement>();
let animationId: number;

// 获取验证码
const getCaptcha = async () => {
  try {
    const response = await getCaptchaApi();
    captchaImage.value = response.data;
  } catch (error) {
    console.error('获取验证码失败:', error);
  }
};

// 刷新验证码
const refreshCaptcha = () => {
  getCaptcha();
};

// 登录处理
const handleLogin = async () => {
  try {
    loading.value = true;
    const response = await loginApi(formData);

    if (response && (response as any).code === 200) {
      // 保存用户信息和token
      userStore.setUserInfo((response as any).data.user);
      userStore.setToken((response as any).data.token);

      message.success(t('login.loginSuccess'));

      // 跳转到首页
      router.push('/dashboard');
    } else {
      message.error((response as any)?.message || t('login.loginFailed'));
      // 登录失败后刷新验证码
      refreshCaptcha();
    }
  } catch (error: any) {
    console.error('登录失败:', error);
    message.error(error.message || t('login.loginFailed'));
    // 登录失败后刷新验证码
    refreshCaptcha();
  } finally {
    loading.value = false;
  }
};

// Canvas背景动画相关
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  connections: Particle[];
}

interface GridPoint {
  x: number;
  y: number;
  active: boolean;
  pulse: number;
}

let particles: Particle[] = [];
let gridPoints: GridPoint[] = [];
let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;

// 初始化Canvas背景动画
const initBackgroundAnimation = () => {
  if (!backgroundCanvas.value) return;

  canvas = backgroundCanvas.value;
  ctx = canvas.getContext('2d')!;

  // 设置Canvas尺寸
  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // 初始化粒子系统
  initParticles();
  initGrid();

  // 开始动画循环
  animate();
};

// 初始化粒子
const initParticles = () => {
  particles = [];
  const particleCount = Math.floor((canvas.width * canvas.height) / 15000);

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 1,
      opacity: Math.random() * 0.8 + 0.2,
      color: `hsl(${200 + Math.random() * 60}, 70%, ${60 + Math.random() * 20}%)`,
      connections: [],
    });
  }
};

// 初始化网格点
const initGrid = () => {
  gridPoints = [];
  const gridSize = 80;
  const cols = Math.ceil(canvas.width / gridSize);
  const rows = Math.ceil(canvas.height / gridSize);

  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      gridPoints.push({
        x: x * gridSize,
        y: y * gridSize,
        active: Math.random() > 0.7,
        pulse: Math.random() * Math.PI * 2,
      });
    }
  }
};

// 动画循环
const animate = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 绘制渐变背景
  drawGradientBackground();

  // 更新和绘制网格
  updateAndDrawGrid();

  // 更新和绘制粒子
  updateAndDrawParticles();

  // 绘制连接线
  drawConnections();

  // 绘制科技元素
  drawTechElements();

  animationId = requestAnimationFrame(animate);
};

// 绘制渐变背景
const drawGradientBackground = () => {
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, 'rgba(15, 23, 42, 0.95)'); // 深蓝紫
  gradient.addColorStop(0.3, 'rgba(30, 41, 59, 0.9)'); // 深灰蓝
  gradient.addColorStop(0.7, 'rgba(51, 65, 85, 0.85)'); // 中灰蓝
  gradient.addColorStop(1, 'rgba(71, 85, 105, 0.8)'); // 浅灰蓝

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 添加径向渐变叠加
  const radialGradient = ctx.createRadialGradient(
    canvas.width / 2,
    canvas.height / 2,
    0,
    canvas.width / 2,
    canvas.height / 2,
    Math.max(canvas.width, canvas.height) / 2,
  );
  radialGradient.addColorStop(0, 'rgba(59, 130, 246, 0.1)'); // 蓝色中心
  radialGradient.addColorStop(1, 'rgba(15, 23, 42, 0.8)'); // 深色边缘

  ctx.fillStyle = radialGradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
};

// 更新和绘制网格
const updateAndDrawGrid = () => {
  gridPoints.forEach((point) => {
    point.pulse += 0.02;
    const alpha = Math.sin(point.pulse) * 0.3 + 0.4;

    if (point.active) {
      ctx.fillStyle = `rgba(59, 130, 246, ${alpha})`;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // 绘制脉冲环
      ctx.strokeStyle = `rgba(59, 130, 246, ${alpha * 0.3})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 3 + Math.sin(point.pulse) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
};

// 更新和绘制粒子
const updateAndDrawParticles = () => {
  particles.forEach((particle) => {
    // 更新位置
    particle.x += particle.vx;
    particle.y += particle.vy;

    // 边界反弹
    if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
    if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

    // 绘制粒子
    ctx.fillStyle = particle.color;
    ctx.globalAlpha = particle.opacity;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();

    // 绘制粒子光晕
    const gradient = ctx.createRadialGradient(
      particle.x,
      particle.y,
      0,
      particle.x,
      particle.y,
      particle.size * 3,
    );
    gradient.addColorStop(0, particle.color);
    gradient.addColorStop(1, 'transparent');

    ctx.fillStyle = gradient;
    ctx.globalAlpha = particle.opacity * 0.3;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
  });
};

// 绘制连接线
const drawConnections = () => {
  const maxDistance = 120;

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < maxDistance) {
        const opacity = (1 - distance / maxDistance) * 0.3;
        ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
};

// 绘制科技元素
const drawTechElements = () => {
  const time = Date.now() * 0.001;

  // 绘制扫描线
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2 + Math.sin(time) * 100);
  ctx.lineTo(canvas.width, canvas.height / 2 + Math.sin(time * 1.2) * 100);
  ctx.stroke();

  // 绘制数据流
  for (let i = 0; i < 5; i++) {
    const y = (canvas.height / 6) * (i + 1);
    const offset = (time + i) * 50;

    ctx.strokeStyle = `rgba(34, 197, 94, ${0.2 + Math.sin(time + i) * 0.1})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-50 + (offset % (canvas.width + 100)), y);
    ctx.lineTo(50 + (offset % (canvas.width + 100)), y);
    ctx.stroke();
  }

  // 绘制AI大脑图标
  drawAIBrain(time);
};

// 绘制AI大脑图标
const drawAIBrain = (time: number) => {
  const centerX = canvas.width * 0.8;
  const centerY = canvas.height * 0.2;
  const size = 60 + Math.sin(time) * 10;

  // 大脑轮廓
  ctx.strokeStyle = `rgba(59, 130, 246, ${0.6 + Math.sin(time * 2) * 0.2})`;
  ctx.lineWidth = 2;
  ctx.beginPath();

  // 简化的AI大脑形状
  ctx.arc(centerX, centerY, size * 0.6, 0, Math.PI * 2);
  ctx.moveTo(centerX - size * 0.3, centerY);
  ctx.lineTo(centerX + size * 0.3, centerY);
  ctx.moveTo(centerX, centerY - size * 0.3);
  ctx.lineTo(centerX, centerY + size * 0.3);

  ctx.stroke();

  // 神经连接点
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + time;
    const x = centerX + Math.cos(angle) * size * 0.8;
    const y = centerY + Math.sin(angle) * size * 0.8;

    ctx.fillStyle = `rgba(34, 197, 94, ${0.8 + Math.sin(time * 3 + i) * 0.2})`;
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, Math.PI * 2);
    ctx.fill();

    // 连接到中心
    ctx.strokeStyle = `rgba(34, 197, 94, ${0.3 + Math.sin(time * 2 + i) * 0.2})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
};

// 停止动画
const stopAnimation = () => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
};

// 生命周期钩子
onMounted(() => {
  initBackgroundAnimation();
});

onUnmounted(() => {
  stopAnimation();
});

// 初始化验证码
getCaptcha();
</script>

<style scoped lang="less">
.login-container {
  min-height: 100vh;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow: hidden;
}

.background-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

.login-box {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  box-shadow:
    0 25px 50px rgba(0, 0, 0, 0.15),
    0 0 0 1px rgba(255, 255, 255, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;

  h2 {
    color: #1f2937;
    font-size: 28px;
    font-weight: 600;
    margin: 0 0 8px 0;
  }

  p {
    color: #6b7280;
    font-size: 14px;
    margin: 0;
  }
}

.login-form {
  .ant-form-item {
    margin-bottom: 24px;
  }

  .ant-input,
  .ant-input-password {
    border-radius: 8px;
    border: 1px solid #d1d5db;

    &:hover,
    &:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
    }
  }
}

.captcha-container {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.captcha-input {
  flex: 1;
}

.captcha-image {
  width: 120px;
  height: 40px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9fafb;

  &:hover {
    border-color: #667eea;

    .refresh-text {
      opacity: 1;
    }
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .refresh-text {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    font-size: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s;
  }
}

.login-button {
  width: 100%;
  height: 44px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;

  &:hover {
    background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }
}

// 响应式设计
@media (max-width: 480px) {
  .login-box {
    padding: 24px;
    margin: 20px;
  }

  .captcha-container {
    flex-direction: column;
    gap: 8px;
  }

  .captcha-image {
    width: 100%;
    height: 48px;
  }
}
</style>
