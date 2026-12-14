import { randomUUID } from 'node:crypto';
import { compare, hash } from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';
import { emailService } from './email.service.js';
import {
  createOpaqueToken,
  hashToken,
  parseDurationMs,
  signAccessToken,
} from '../utils/tokens.js';

const userSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  role: true,
  designation: true,
  status: true,
  emailVerified: true,
  lastLogin: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

const loginSelect = {
  ...userSelect,
  passwordHash: true,
} satisfies Prisma.UserSelect;

type UserRecord = Prisma.UserGetPayload<{ select: typeof userSelect }>;
type LoginRecord = Prisma.UserGetPayload<{ select: typeof loginSelect }>;

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  designation: string;
  status: string;
  emailVerified: boolean;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

function toAuthUser(user: UserRecord): AuthUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    designation: user.designation,
    status: user.status,
    emailVerified: user.emailVerified,
    lastLogin: user.lastLogin?.toISOString() ?? null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

function createUserCode(): string {
  return `USR-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

async function createRefreshToken(userId: string): Promise<string> {
  const token = createOpaqueToken();
  const expiresAt = new Date(Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN));

  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt,
    },
  });

  return token;
}

function assertActive(user: LoginRecord | UserRecord): void {
  if (user.status !== 'ACTIVE') {
    throw new HttpError(403, 'Account is inactive');
  }
}

export const authService = {
  async register(input: RegisterInput): Promise<AuthUser> {
    const passwordHash = await hash(input.password, 12);

    try {
      const user = await prisma.user.create({
        data: {
          userCode: createUserCode(),
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          designation: 'Employee',
          role: 'EMPLOYEE',
          status: 'ACTIVE',
          passwordHash,
        },
        select: userSelect,
      });

      return toAuthUser(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new HttpError(409, 'Email already registered');
      }
      throw error;
    }
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      select: loginSelect,
    });

    if (!user || !(await compare(input.password, user.passwordHash))) {
      throw new HttpError(401, 'Invalid email or password');
    }

    assertActive(user);

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
      select: userSelect,
    });

    const accessToken = signAccessToken({
      userId: user.id,
      role: user.role,
    });
    const refreshToken = await createRefreshToken(user.id);
    await emailService.sendLoginAlert(user.email, user.firstName);

    return {
      accessToken,
      refreshToken,
      user: toAuthUser(updatedUser),
    };
  },

  async refresh(refreshToken: string): Promise<AuthResult> {
    const tokenHash = hashToken(refreshToken);
    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: userSelect,
        },
      },
    });

    if (
      !storedToken ||
      storedToken.revokedAt ||
      storedToken.expiresAt <= new Date()
    ) {
      throw new HttpError(401, 'Invalid or expired refresh token');
    }

    assertActive(storedToken.user);

    const newRefreshToken = createOpaqueToken();
    const expiresAt = new Date(Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN));
    const now = new Date();

    const accessToken = signAccessToken({
      userId: storedToken.user.id,
      role: storedToken.user.role,
    });

    await prisma.$transaction([
      prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revokedAt: now },
      }),
      prisma.refreshToken.create({
        data: {
          tokenHash: hashToken(newRefreshToken),
          userId: storedToken.userId,
          expiresAt,
        },
      }),
    ]);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: toAuthUser(storedToken.user),
    };
  },

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) {
      return;
    }

    await prisma.refreshToken.updateMany({
      where: {
        tokenHash: hashToken(refreshToken),
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  },

  async currentUser(userId: string): Promise<AuthUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: userSelect,
    });

    if (!user) {
      throw new HttpError(401, 'User not found');
    }

    assertActive(user);
    return toAuthUser(user);
  },

  async forgotPassword(email: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) {
      return;
    }

    const resetToken = createOpaqueToken();
    await prisma.passwordResetToken.create({
      data: {
        tokenHash: hashToken(resetToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + parseDurationMs('1h')),
      },
    });

    const userDetails = await prisma.user.findUnique({
      where: { id: user.id },
      select: { firstName: true, email: true },
    });

    if (userDetails) {
      await emailService.sendPasswordReset(
        userDetails.email,
        userDetails.firstName,
        resetToken,
      );
    }
  },

  async resetPassword(token: string, password: string): Promise<void> {
    const storedToken = await prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(token) },
    });

    if (
      !storedToken ||
      storedToken.usedAt ||
      storedToken.expiresAt <= new Date()
    ) {
      throw new HttpError(400, 'Invalid or expired reset token');
    }

    const passwordHash = await hash(password, 12);
    const now = new Date();

    await prisma.$transaction([
      prisma.passwordResetToken.update({
        where: { id: storedToken.id },
        data: { usedAt: now },
      }),
      prisma.user.update({
        where: { id: storedToken.userId },
        data: { passwordHash },
      }),
      prisma.refreshToken.updateMany({
        where: {
          userId: storedToken.userId,
          revokedAt: null,
        },
        data: { revokedAt: now },
      }),
    ]);

    const user = await prisma.user.findUnique({
      where: { id: storedToken.userId },
      select: { firstName: true, email: true },
    });
    if (user) {
      await emailService.sendPasswordChanged(user.email, user.firstName);
    }
  },

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        passwordHash: true,
      },
    });

    if (!user || !(await compare(currentPassword, user.passwordHash))) {
      throw new HttpError(401, 'Current password is incorrect');
    }

    const passwordHash = await hash(newPassword, 12);
    const now = new Date();

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
      }),
      prisma.refreshToken.updateMany({
        where: {
          userId,
          revokedAt: null,
        },
        data: { revokedAt: now },
      }),
    ]);
  },
};
