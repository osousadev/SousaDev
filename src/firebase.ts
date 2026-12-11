import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { Locale } from './data/portfolioData';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export type InquiryStatus = 'new' | 'reviewed' | 'replied';

export interface StoredInquiry {
  id: string;
  referenceId: string;
  name: string;
  email: string;
  projectType: string;
  message: string;
  locale: Locale;
  status: InquiryStatus;
  emailDispatched: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

const ADMIN_EMAILS = new Set(['cadusousa454@gmail.com', 'sousadev454@gmail.com']);

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function isOwnerUser(user: User | null): boolean {
  if (!user || !user.email || !user.emailVerified) return false;
  return ADMIN_EMAILS.has(user.email.toLowerCase());
}

export async function signInOwnerWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutOwner(): Promise<void> {
  await signOut(auth);
}

export interface CreateInquiryPayload {
  referenceId: string;
  name: string;
  email: string;
  projectType: string;
  message: string;
  locale: Locale;
  emailDispatched: boolean;
}

export async function saveInquiryToFirestore(payload: CreateInquiryPayload): Promise<void> {
  const docPath = `inquiries/${payload.referenceId}`;
  try {
    await setDoc(doc(db, 'inquiries', payload.referenceId), {
      referenceId: payload.referenceId,
      name: payload.name.slice(0, 80),
      email: payload.email.slice(0, 120),
      projectType: payload.projectType.slice(0, 80),
      message: payload.message.slice(0, 2000),
      locale: payload.locale,
      status: 'new',
      emailDispatched: Boolean(payload.emailDispatched),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function fetchOwnerInquiries(): Promise<StoredInquiry[]> {
  if (!isOwnerUser(auth.currentUser)) {
    return [];
  }

  const collectionPath = 'inquiries';
  try {
    const q = query(
      collection(db, collectionPath),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        referenceId: String(data.referenceId ?? docSnap.id),
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        projectType: String(data.projectType ?? ''),
        message: String(data.message ?? ''),
        locale: data.locale === 'en' ? 'en' : 'pt',
        status:
          data.status === 'reviewed' || data.status === 'replied' ? data.status : 'new',
        emailDispatched: Boolean(data.emailDispatched),
        createdAt: (data.createdAt as Timestamp | undefined) ?? null,
        updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function updateOwnerInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  const docPath = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteOwnerInquiry(inquiryId: string): Promise<void> {
  const docPath = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}
