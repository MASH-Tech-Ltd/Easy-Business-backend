import { Request, Response } from 'express';
import crypto from 'crypto';
import { AuthService } from './auth.service';
import { User } from './auth.model';
import ApiResponse from '../../utils/apiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { VisitorLog } from '../system/security.model';
import { getClientIp } from '../../utils/ipHelper';
import config from '../../config';

const parseDeviceInfo = (uaRaw: string) => {
  const ua = uaRaw || 'Unknown';
  const lower = ua.toLowerCase();
  let os = 'Unknown OS';
  if (lower.includes('windows')) os = 'Windows';
  else if (lower.includes('iphone') || lower.includes('ipad') || lower.includes('ios')) os = 'iOS';
  else if (lower.includes('android')) os = 'Android';
  else if (lower.includes('mac os') || lower.includes('macintosh')) os = 'macOS';
  else if (lower.includes('linux')) os = 'Linux';

  let browser = 'Browser';
  if (lower.includes('edg/')) browser = 'Edge';
  else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera';
  else if (lower.includes('chrome') && !lower.includes('edg/')) browser = 'Chrome';
  else if (lower.includes('firefox')) browser = 'Firefox';
  else if (lower.includes('safari') && !lower.includes('chrome')) browser = 'Safari';

  const deviceType = /ipad|tablet/.test(lower)
    ? 'Tablet'
    : /mobile|android|iphone|ipod/.test(lower)
    ? 'Mobile'
    : 'Desktop';

  const deviceKey = crypto
    .createHash('sha256')
    .update(`${browser}|${os}|${deviceType}|${ua.slice(0, 120)}`)
    .digest('hex')
    .slice(0, 16);

  return { deviceKey, browser, os, deviceType, userAgent: ua };
};

const isProduction = process.env.NODE_ENV === 'production';

// NOTE: cookies are intentionally host-only (no `domain`). A shared parent-domain
// cookie would be visible to every subdomain app (admin, merchant, storefronts),
// which caused the apps to shadow/overwrite each other's tokens.
const COOKIE_OPTIONS = {
  path: '/',
  secure: isProduction,
  httpOnly: true,
  sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days persistent cookie
};

// Expire old domain-wide cookies (Domain=.baseDomain) created by previous versions,
// otherwise they coexist with the new host-only cookies under the same name and
// the stale copy gets read first.
const clearLegacyDomainCookies = (res: Response) => {
  if (!isProduction || !config.app.baseDomain) return;
  const legacyOpts = {
    path: '/',
    secure: true,
    httpOnly: true,
    sameSite: 'none' as const,
    domain: `.${config.app.baseDomain}`,
  };
  [
    'refreshToken',
    'accessToken',
    '_r_sess_tkn',
    '_x_sess_tkn',
    '_super_r_tkn',
    '_merchant_r_tkn',
    '_super_x_tkn',
    '_merchant_x_tkn',
  ].forEach((name) => res.clearCookie(name, legacyOpts));
};


const ALL_COOKIE_NAMES = [
  'refreshToken',
  'accessToken',
  '_r_sess_tkn',
  '_x_sess_tkn',
  '_super_r_tkn',
  '_merchant_r_tkn',
  '_super_x_tkn',
  '_merchant_x_tkn',
];

const clearAllAuthCookies = (res: Response, role?: string) => {
  if (role === 'super_admin') {
    res.clearCookie('_super_r_tkn', COOKIE_OPTIONS);
    res.clearCookie('_super_x_tkn', COOKIE_OPTIONS);
    res.clearCookie('_super_r_tkn', { path: '/' });
    res.clearCookie('_super_x_tkn', { path: '/' });
  } else if (role === 'tenant_admin' || role === 'user') {
    res.clearCookie('_merchant_r_tkn', COOKIE_OPTIONS);
    res.clearCookie('_merchant_x_tkn', COOKIE_OPTIONS);
    res.clearCookie('refreshToken', COOKIE_OPTIONS);
    res.clearCookie('accessToken', COOKIE_OPTIONS);
    res.clearCookie('_merchant_r_tkn', { path: '/' });
    res.clearCookie('_merchant_x_tkn', { path: '/' });
    res.clearCookie('refreshToken', { path: '/' });
    res.clearCookie('accessToken', { path: '/' });
  } else {
    ALL_COOKIE_NAMES.forEach((cookieName) => {
      res.clearCookie(cookieName, COOKIE_OPTIONS);
      res.clearCookie(cookieName, { path: '/' });
      res.clearCookie(cookieName);
    });
  }
};

const register = asyncHandler(async (req: Request, res: Response) => {
  const trackingContext = {
    clientIpAddress: getClientIp(req),
    clientUserAgent: (req.headers['user-agent'] as string) || '',
    fbp: req.body?.fbp,
    fbc: req.body?.fbc,
    eventSourceUrl: req.body?.eventSourceUrl || (req.headers.referer as string) || '',
  };

  const result = await AuthService.register(req.body, trackingContext);

  if (result.accessToken && result.refreshToken) {
    const { refreshToken, ...others } = result;

    const rCookieName = '_merchant_r_tkn';
    const xCookieName = '_merchant_x_tkn';

    clearLegacyDomainCookies(res);
    res.cookie(rCookieName, refreshToken, COOKIE_OPTIONS);
    res.cookie(xCookieName, others.accessToken, COOKIE_OPTIONS);

    try {
      await VisitorLog.create({
        role: 'Merchant',
        ipAddress: getClientIp(req),
        userAgent: (req.headers['user-agent'] as string) || 'Unknown',
        storeName: (others.user as any)?.storeName || others.user?.name || 'Platform',
        ownerName: others.user?.name || others.user?.email,
      });
    } catch (err) {
      console.error('Failed to record visitor log on register:', err);
    }

    return ApiResponse.sendSuccess(res, 201, 'User registered and logged in successfully', {
      ...others,
      refreshToken,
    });
  }

  ApiResponse.sendSuccess(res, 201, 'User registered successfully', result);
});

const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await AuthService.login(req.body);

  if (result.requires2FA) {
    return ApiResponse.sendSuccess(res, 200, '2FA code required', {
      requires2FA: true,
      twoFactorToken: result.twoFactorToken,
      user: result.user,
    });
  }

  const { refreshToken, ...others } = result;

  const isSuperAdmin = others.user.role === 'super_admin';
  const rCookieName = isSuperAdmin ? '_super_r_tkn' : '_merchant_r_tkn';
  const xCookieName = isSuperAdmin ? '_super_x_tkn' : '_merchant_x_tkn';

  // Check if this device is banned before issuing cookies
  const clientIp = getClientIp(req);
  const clientUA = (req.headers['user-agent'] as string) || 'Unknown';
  const devInfo = parseDeviceInfo(clientUA);

  const userDoc = await User.findById(others.user._id).select('loginDevices').lean();
  const matchedDevice = (userDoc?.loginDevices || []).find(
    (d: any) => d.deviceKey === devInfo.deviceKey
  );
  if (matchedDevice?.isBanned) {
    clearAllAuthCookies(res, isSuperAdmin ? 'super_admin' : 'tenant_admin');
    return ApiResponse.sendError(
      res,
      403,
      matchedDevice.bannedReason
        ? `This device has been banned: ${matchedDevice.bannedReason}`
        : 'This device has been banned by platform administration.'
    );
  }

  clearLegacyDomainCookies(res);
  res.cookie(rCookieName, refreshToken, COOKIE_OPTIONS);
  res.cookie(xCookieName, others.accessToken, COOKIE_OPTIONS);

  // Automatically record Visitor Log entry & update user's last login/device history
  try {
    const roleName = isSuperAdmin ? 'Super Admin' : (others.user.role === 'tenant_admin' ? 'Merchant' : 'Customer');
    const nowDate = new Date();
    const existingDevices = Array.isArray(userDoc?.loginDevices) ? [...userDoc.loginDevices] : [];
    const filteredDevices = existingDevices.filter((d: any) => d.deviceKey !== devInfo.deviceKey);
    filteredDevices.push({
      deviceKey: devInfo.deviceKey,
      userAgent: devInfo.userAgent,
      browser: devInfo.browser,
      os: devInfo.os,
      deviceType: devInfo.deviceType,
      ipAddress: clientIp,
      lastLoginAt: nowDate,
      isBanned: false,
    });
    const cappedDevices = filteredDevices.slice(-15);

    await Promise.all([
      VisitorLog.create({
        role: roleName,
        ipAddress: clientIp,
        userAgent: clientUA,
        storeName: (others.user as any).storeName || others.user.name || 'Platform',
        ownerName: others.user.name || others.user.email,
      }),
      User.updateOne(
        { _id: others.user._id },
        {
          lastLoginAt: nowDate,
          lastLoginIp: clientIp,
          lastLoginDevice: clientUA,
          loginDevices: cappedDevices,
        }
      ),
    ]);
  } catch (err) {
    console.error('Failed to record visitor log:', err);
  }

  ApiResponse.sendSuccess(res, 200, 'User logged in successfully', {
    ...others,
    refreshToken,
  });
});

const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const result = await AuthService.forgotPassword(req.body.email);
  ApiResponse.sendSuccess(res, 200, 'Password reset email sent', result);
});

const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const result = await AuthService.resetPassword(req.body.resetToken, req.body.otp, req.body.password);
  ApiResponse.sendSuccess(res, 200, 'Password reset successfully', result);
});

const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies._super_r_tkn || req.cookies._merchant_r_tkn || req.cookies._affiliate_r_tkn || req.cookies._r_sess_tkn || req.cookies.refreshToken;
  const result = await AuthService.refreshToken(token);

  const isSuperAdmin = result.user.role === 'super_admin';
  const rCookieName = isSuperAdmin ? '_super_r_tkn' : '_merchant_r_tkn';
  const xCookieName = isSuperAdmin ? '_super_x_tkn' : '_merchant_x_tkn';

  const devInfo = parseDeviceInfo((req.headers['user-agent'] as string) || 'Unknown');
  const userDoc = await User.findById(result.user._id).select('loginDevices').lean();
  const matchedDevice = (userDoc?.loginDevices || []).find(
    (d: any) => d.deviceKey === devInfo.deviceKey
  );
  if (matchedDevice?.isBanned) {
    clearAllAuthCookies(res, isSuperAdmin ? 'super_admin' : 'tenant_admin');
    return ApiResponse.sendError(res, 403, 'This device has been banned by platform administration.');
  }

  // Set BOTH regenerated refresh token AND new access token in HttpOnly cookies
  clearLegacyDomainCookies(res);
  res.cookie(rCookieName, result.refreshToken, COOKIE_OPTIONS);
  res.cookie(xCookieName, result.accessToken, COOKIE_OPTIONS);

  ApiResponse.sendSuccess(res, 200, 'Token refreshed successfully', {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
    user: result.user,
  });
});

const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies._super_r_tkn || req.cookies._merchant_r_tkn || req.cookies._r_sess_tkn || req.cookies.refreshToken;
  if (token) {
    await AuthService.logout(token);
  }

  // Determine which role is logging out and only clear that role's cookies
  const isSuper = Boolean(req.cookies._super_r_tkn || req.cookies._super_x_tkn);
  clearAllAuthCookies(res, isSuper ? 'super_admin' : 'tenant_admin');

  ApiResponse.sendSuccess(res, 200, 'User logged out successfully', null);
});

const requestChangePassword = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?._id as string;
  const result = await AuthService.requestChangePassword(userId, req.body.oldPassword);
  ApiResponse.sendSuccess(res, 200, 'OTP sent to email', result);
});

const verifyChangePassword = asyncHandler(async (req: Request, res: Response) => {
  const result = await AuthService.verifyChangePassword(req.body.resetToken, req.body.otp, req.body.newPassword);
  ApiResponse.sendSuccess(res, 200, 'Password changed successfully', result);
});

const changePasswordDirect = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?._id as string;
  const { oldPassword, newPassword } = req.body;
  const result = await AuthService.changePasswordDirect(userId, oldPassword, newPassword);
  ApiResponse.sendSuccess(res, 200, 'Password updated successfully', result);
});

const setup2FA = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?._id as string;
  const result = await AuthService.setup2FA(userId);
  ApiResponse.sendSuccess(res, 200, '2FA setup initiated', result);
});

const verifyEnable2FA = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?._id as string;
  const result = await AuthService.verifyEnable2FA(userId, req.body.code);
  ApiResponse.sendSuccess(res, 200, '2FA enabled successfully', result);
});

const disable2FA = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?._id as string;
  const result = await AuthService.disable2FA(userId, req.body.code);
  ApiResponse.sendSuccess(res, 200, '2FA disabled successfully', result);
});

const get2FAStatus = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?._id as string;
  const result = await AuthService.get2FAStatus(userId);
  ApiResponse.sendSuccess(res, 200, '2FA status fetched', result);
});

const verify2FALogin = asyncHandler(async (req: Request, res: Response) => {
  const { twoFactorToken, code } = req.body;
  const result = await AuthService.verify2FALogin(twoFactorToken, code);
  const { refreshToken, ...others } = result;
  const isSuperAdmin = others.user.role === 'super_admin';
  const rCookieName = isSuperAdmin ? '_super_r_tkn' : '_merchant_r_tkn';
  const xCookieName = isSuperAdmin ? '_super_x_tkn' : '_merchant_x_tkn';

  clearLegacyDomainCookies(res);
  res.cookie(rCookieName, refreshToken, COOKIE_OPTIONS);
  res.cookie(xCookieName, others.accessToken, COOKIE_OPTIONS);

  // Automatically record Visitor Log entry
  try {
    const roleName = isSuperAdmin ? 'Super Admin' : (others.user.role === 'tenant_admin' ? 'Merchant' : 'Customer');
    await VisitorLog.create({
      role: roleName,
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || 'Unknown',
      storeName: (others.user as any).storeName || others.user.name || 'Platform',
      ownerName: others.user.name || others.user.email,
    });
  } catch (err) {
    console.error('Failed to record visitor log on 2FA login:', err);
  }

  ApiResponse.sendSuccess(res, 200, '2FA login verified successfully', {
    ...others,
    refreshToken,
  });
});

export const AuthController = {
  register,
  login,
  forgotPassword,
  resetPassword,
  refreshToken,
  logout,
  requestChangePassword,
  verifyChangePassword,
  changePasswordDirect,
  setup2FA,
  verifyEnable2FA,
  disable2FA,
  get2FAStatus,
  verify2FALogin,
};
