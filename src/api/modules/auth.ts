// import request from '../interceptor';
import * as authMocks from '@/mock/modules/auth';

// 登录接口
export const loginApi = (data: { username: string; password: string; captcha: string }) => {
  // return request.post('/mock/auth/login', data);
  return authMocks.mockLogin({ body: JSON.stringify(data) });
};

// 获取验证码接口
export const getCaptchaApi = () => {
  // return request.get('/mock/auth/captcha');
  return authMocks.mockGetCaptcha();
};

// 退出登录接口
export const logoutApi = () => {
  // return request.post('/mock/auth/logout');
  return authMocks.mockLogout();
};

// 获取用户信息接口
export const getUserInfoApi = () => {
  // return request.get('/mock/auth/user-info');
  return authMocks.mockGetUserInfo({});
};
