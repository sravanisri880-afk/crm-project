import type { RequestHandler } from 'express';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';
import { verifyAccessToken } from '../utils/tokens.js';

export const authenticate: RequestHandler = async (request, _response, next) => {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    next(new HttpError(401, 'Authentication required'));
    return;
  }

  const token = authorization.slice('Bearer '.length).trim();
  if (!token) {
    next(new HttpError(401, 'Authentication required'));
    return;
  }

  try {
    const claims = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: claims.userId },
      select: { role: true, status: true },
    });
    if (!user) {
      throw new HttpError(401, 'Authenticated user not found');
    }
    if (user.status !== 'ACTIVE') {
      throw new HttpError(403, 'Account is inactive');
    }
    request.user = {
      userId: claims.userId,
      role: user.role,
    };
    next();
  } catch (error) {
    next(error);
  }
};
