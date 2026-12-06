import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { demoUsers } from '../data/seedData';
import { User, UserRole } from '../types';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'student' | 'faculty';
  departmentId?: string;
  departmentName?: string;
  registerNumber?: string;
}

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

export async function authenticateWithEmail(email: string, password: string): Promise<User> {
  if (isFirebaseConfigured && auth && db) {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    const fbUser = credential.user;
    const userDocRef = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(userDocRef);

    if (snap.exists()) {
      return { ...(snap.data() as User), id: fbUser.uid, uid: fbUser.uid };
    }

    const fallbackProfile: User = {
      id: fbUser.uid,
      uid: fbUser.uid,
      name: fbUser.displayName || email.split('@')[0],
      email: fbUser.email || email,
      role: 'student',
      avatar: fbUser.photoURL || DEFAULT_AVATAR,
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    await setDoc(userDocRef, fallbackProfile);
    return fallbackProfile;
  }

  // Local demo fallback when Firebase is not configured
  if (!password || password.length < 4) {
    throw new Error('Password must be at least 4 characters.');
  }
  const existing = demoUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (existing) {
    return existing;
  }
  const savedDemoUsersRaw = localStorage.getItem('ai_iip_registered_demo_users');
  const savedDemoUsers: User[] = savedDemoUsersRaw ? JSON.parse(savedDemoUsersRaw) : [];
  const customMatch = savedDemoUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (customMatch) {
    return customMatch;
  }
  throw new Error('No institutional account found for this email. Please register or pick a demo persona.');
}

export async function registerUserAccount(input: RegisterInput): Promise<User> {
  if (!input.name.trim()) throw new Error('Full name is required.');
  if (!input.email.trim()) throw new Error('Institutional email is required.');
  if (input.password.length < 6) throw new Error('Password must be at least 6 characters.');

  // Enforce safe self-registration roles only
  const safeRole: UserRole = input.role === 'faculty' ? 'faculty' : 'student';

  if (isFirebaseConfigured && auth && db) {
    const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
    await updateProfile(credential.user, { displayName: input.name.trim() });

    const newProfile: User = {
      id: credential.user.uid,
      uid: credential.user.uid,
      name: input.name.trim(),
      email: input.email.trim(),
      role: safeRole,
      departmentId: input.departmentId,
      departmentName: input.departmentName,
      registerNumber: input.registerNumber,
      designation: safeRole === 'student' ? 'Student' : 'Faculty Member',
      avatar: DEFAULT_AVATAR,
      status: 'Active',
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'users', credential.user.uid), newProfile);
    return newProfile;
  }

  // Local demo registration fallback
  const newDemoUser: User = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    email: input.email.trim(),
    role: safeRole,
    departmentId: input.departmentId,
    departmentName: input.departmentName,
    registerNumber: input.registerNumber,
    designation: safeRole === 'student' ? 'Student' : 'Faculty Member',
    avatar: DEFAULT_AVATAR,
    status: 'Active',
    createdAt: new Date().toISOString(),
  };

  const savedRaw = localStorage.getItem('ai_iip_registered_demo_users');
  const saved: User[] = savedRaw ? JSON.parse(savedRaw) : [];
  if (saved.some((u) => u.email.toLowerCase() === newDemoUser.email.toLowerCase())) {
    throw new Error('An account with this email already exists.');
  }
  saved.push(newDemoUser);
  localStorage.setItem('ai_iip_registered_demo_users', JSON.stringify(saved));
  return newDemoUser;
}

export async function sendPasswordReset(email: string): Promise<void> {
  if (!email.trim()) throw new Error('Please enter your registered institutional email.');
  if (isFirebaseConfigured && auth) {
    await sendPasswordResetEmail(auth, email.trim());
  }
}

export async function logoutSession(): Promise<void> {
  if (isFirebaseConfigured && auth) {
    await signOut(auth);
  }
}

export async function buildAuthHeaders(user: User | null): Promise<Record<string, string>> {
  if (isFirebaseConfigured && auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
    };
  }
  if (!user) return {};
  return {
    'X-Demo-User-Id': user.id,
    'X-Demo-Email': user.email,
    'X-Demo-Name': user.name,
    'X-Demo-Role': user.role,
    ...(user.departmentId ? { 'X-Demo-Dept-Id': user.departmentId } : {}),
  };
}
