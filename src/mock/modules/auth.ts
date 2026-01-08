import Mock from 'mockjs';

// 模拟用户数据
const mockUsers = [
  {
    id: 1,
    username: 'admin',
    password: 'Admin123!@#$%',
    name: '系统管理员',
    email: 'admin@example.com',
    role: 'admin',
    avatar: 'https://avatars.githubusercontent.com/u/1?v=4',
  },
  {
    id: 2,
    username: 'operator',
    password: 'Operator456!@#$%',
    name: '运维操作员',
    email: 'operator@example.com',
    role: 'operator',
    avatar: 'https://avatars.githubusercontent.com/u/2?v=4',
  },
  {
    id: 3,
    username: 'viewer',
    password: 'Viewer789!@#$%',
    name: '只读用户',
    email: 'viewer@example.com',
    role: 'viewer',
    avatar: 'https://avatars.githubusercontent.com/u/3?v=4',
  },
];

// 生成随机验证码图片（Base64）
const generateCaptchaImage = () => {
  // 简单的验证码生成逻辑，实际项目中应该使用更复杂的算法
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 120;
  canvas.height = 40;

  if (ctx) {
    // 背景色
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 生成随机数字
    const code = Math.floor(Math.random() * 9000 + 1000).toString();

    // 绘制文字
    ctx.fillStyle = '#333';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(code, canvas.width / 2, canvas.height / 2);

    // 添加干扰线
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = '#ccc';
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    return {
      image: canvas.toDataURL(),
      code: code,
    };
  }

  return {
    image:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    code: '1234',
  };
};

// 存储验证码，用于验证
const captchaStore = new Map();

// 登录接口Mock
export const mockLogin = (options: any) => {
  try {
    const data = JSON.parse(options.body);
    const { username, password, captcha } = data;

    // 验证验证码
    const storedCaptcha = captchaStore.get('current');
    if (!storedCaptcha || captcha !== storedCaptcha.code) {
      return {
        code: 401,
        message: '验证码错误',
        data: null,
      };
    }

    // 验证用户凭据
    const user = mockUsers.find((u) => u.username === username && u.password === password);

    if (user) {
      // 生成token（实际项目中应该使用JWT等更安全的方式）
      const token = Mock.mock('@guid');

      // 清除验证码
      captchaStore.delete('current');

      return {
        code: 200,
        message: '登录成功',
        data: {
          token,
          user: {
            id: user.id,
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
          },
        },
      };
    } else {
      return {
        code: 401,
        message: '用户名或密码错误',
        data: null,
      };
    }
  } catch (error) {
    return {
      code: 500,
      message: '登录失败',
      data: null,
    };
  }
};

// 获取验证码接口Mock
export const mockGetCaptcha = () => {
  const captchaData = generateCaptchaImage();
  captchaStore.set('current', captchaData);

  return {
    code: 200,
    message: '获取验证码成功',
    data: captchaData.image,
  };
};

// 退出登录接口Mock
export const mockLogout = () => {
  return {
    code: 200,
    message: '退出登录成功',
    data: null,
  };
};

// 获取用户信息接口Mock
export const mockGetUserInfo = (options: any) => {
  // 从请求头获取token（实际项目中应该验证token的有效性）
  const token = options.headers?.Authorization?.replace('Bearer ', '');

  if (!token) {
    return {
      code: 401,
      message: '未授权访问',
      data: null,
    };
  }

  // 模拟返回用户信息（实际项目中应该根据token解析用户信息）
  const user = mockUsers[0]; // 默认返回管理员信息

  return {
    code: 200,
    message: '获取用户信息成功',
    data: {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
  };
};
