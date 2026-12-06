import type { Request, Response, NextFunction } from 'express';
import { getAdminAuth, getAdminDb } from '../lib/firebaseAdmin.js';
import { serverConfig } from '../config/env.js';
import type { UserRole } from '../../src/types.js';

const VALID_ROLES: UserRole[] = [
  'super_admin',
  'principal',
  'admin',
  'registrar',
  'iqac_coordinator',
  'hod',
  'faculty',
  'accreditation_officer',
  'student',
];

export interface VerifiedActor {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  departmentId?: string;
  authSource: 'firebase' | 'demo';
}

export interface AuthenticatedRequest extends Request {
  actor?: VerifiedActor;
}

export async function verifyAuthMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.header('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  const adminAuth = getAdminAuth();
  const adminDb = getAdminDb();

  if (adminAuth) {
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
    }
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      let role: UserRole = 'student';
      let departmentId: string | undefined;
      let name = decoded.name || decoded.email || 'Authenticated User';

      if (adminDb) {
        const userSnap = await adminDb.collection('users').doc(decoded.uid).get();
        if (userSnap.exists) {
          const data = userSnap.data();
          if (data?.role && VALID_ROLES.includes(data.role)) {
            role = data.role;
          }
          if (data?.departmentId) departmentId = data.departmentId;
          if (data?.name) name = data.name;
        }
      }

      req.actor = {
        uid: decoded.uid,
        email: decoded.email || '',
        name,
        role,
        departmentId,
        authSource: 'firebase',
      };
      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
  }

  // Fallback for local/demo mode when Firebase Admin SDK is not configured
  const demoAllowed =
    serverConfig.nodeEnv !== 'production' || process.env.ALLOW_DEMO_MODE === 'true';

  if (!demoAllowed) {
    return res.status(503).json({
      error: 'Server authentication is not configured. Configure Firebase Admin credentials.',
    });
  }

  const demoRoleHeader = (req.header('x-demo-role') || 'principal') as UserRole;
  const role: UserRole = VALID_ROLES.includes(demoRoleHeader) ? demoRoleHeader : 'student';

  req.actor = {
    uid: req.header('x-demo-user-id') || 'demo-user',
    email: req.header('x-demo-email') || 'demo@nova.edu.in',
    name: req.header('x-demo-name') || 'Demo User',
    role,
    departmentId: req.header('x-demo-dept-id') || undefined,
    authSource: 'demo',
  };
  return next();
}

export function requireRoles(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.actor) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.actor.role)) {
      return res.status(403).json({
        error: `Access denied for role "${req.actor.role}". Required role: ${allowedRoles.join(', ')}.`,
      });
    }
    return next();
  };
}
