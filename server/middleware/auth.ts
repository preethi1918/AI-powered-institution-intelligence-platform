import type { Request, Response, NextFunction } from 'express';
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

export interface DemoActor {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  departmentId?: string;
  authSource: 'demo';
}

export type VerifiedActor = DemoActor;

export interface AuthenticatedRequest extends Request {
  actor?: DemoActor;
}

/**
 * Extracts demo persona context headers for UI workflow preview.
 * Note: This is a demonstration environment without real authentication.
 */
export function verifyAuthMiddleware(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  const demoRoleHeader = (req.header('x-demo-role') || 'admin') as UserRole;
  const role: UserRole = VALID_ROLES.includes(demoRoleHeader) ? demoRoleHeader : 'student';

  req.actor = {
    uid: req.header('x-demo-user-id') || `demo-${role}`,
    email: req.header('x-demo-email') || `${role}@nova.edu.in`,
    name: req.header('x-demo-name') || `Demo ${role.replace('_', ' ')}`,
    role,
    departmentId: req.header('x-demo-dept-id') || undefined,
    authSource: 'demo',
  };
  return next();
}

export function requireRoles(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.actor) {
      return res.status(401).json({ error: 'Demo session context missing.' });
    }
    if (!allowedRoles.includes(req.actor.role)) {
      return res.status(403).json({
        error: `Demo role "${req.actor.role}" does not have view/action permission for this endpoint. Required role: ${allowedRoles.join(', ')}.`,
      });
    }
    return next();
  };
}
