import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { authService } from '../services/auth.service.js';
import { HttpError } from '../utils/httpError.js';
import { parseDurationMs } from '../utils/tokens.js';

function getRefreshToken(request: Parameters<RequestHandler>[0]): string | undefined {
  const token = request.cookies?.refreshToken;
  return typeof token === 'string' ? token : undefined;
}

export function getRefreshCookieSameSite(isProduction: boolean): 'lax' | 'none' {
  return isProduction ? 'none' : 'lax';
}

function setRefreshCookie(
  response: Parameters<RequestHandler>[1],
  token: string,
): void {
  response.cookie('refreshToken', token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: getRefreshCookieSameSite(env.NODE_ENV === 'production'),
    path: '/api/auth',
    maxAge: parseDurationMs(env.JWT_REFRESH_EXPIRES_IN),
  });
}

function clearRefreshCookie(response: Parameters<RequestHandler>[1]): void {
  response.clearCookie('refreshToken', {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: getRefreshCookieSameSite(env.NODE_ENV === 'production'),
    path: '/api/auth',
  });
}

function requireRequestUser(request: Parameters<RequestHandler>[0]): string {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user.userId;
}

export const authController = {
  register: (async (request, response) => {
    const user = await authService.register(request.body);
    response.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user },
    });
  }) satisfies RequestHandler,

  login: (async (request, response) => {
    const result = await authService.login(request.body);
    setRefreshCookie(response, result.refreshToken);
    response.json({
      success: true,
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  }) satisfies RequestHandler,

  refresh: (async (request, response) => {
    const refreshToken = getRefreshToken(request);
    if (!refreshToken) {
      throw new HttpError(401, 'Refresh token is missing');
    }

    const result = await authService.refresh(refreshToken);
    setRefreshCookie(response, result.refreshToken);
    response.json({
      success: true,
      data: {
        accessToken: result.accessToken,
        user: result.user,
      },
    });
  }) satisfies RequestHandler,

  logout: (async (request, response) => {
    await authService.logout(getRefreshToken(request));
    clearRefreshCookie(response);
    response.json({
      success: true,
      message: 'Logged out',
      data: undefined,
    });
  }) satisfies RequestHandler,

  me: (async (request, response) => {
    const user = await authService.currentUser(requireRequestUser(request));
    response.json({
      success: true,
      data: { user },
    });
  }) satisfies RequestHandler,

  forgotPassword: (async (request, response) => {
    await authService.forgotPassword(request.body.email);
    response.json({
      success: true,
      message: 'If the email exists, password reset instructions have been sent',
      data: undefined,
    });
  }) satisfies RequestHandler,

  resetPassword: (async (request, response) => {
    await authService.resetPassword(request.body.token, request.body.password);
    response.json({
      success: true,
      message: 'Password reset successful',
      data: undefined,
    });
  }) satisfies RequestHandler,

  changePassword: (async (request, response) => {
    await authService.changePassword(
      requireRequestUser(request),
      request.body.currentPassword,
      request.body.newPassword,
    );
    response.json({
      success: true,
      message: 'Password changed',
      data: undefined,
    });
  }) satisfies RequestHandler,
};
