import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

@Injectable()
export class FirebaseAdminService {
  private readonly logger = new Logger(FirebaseAdminService.name);
  private initialized = false;

  constructor() {
    if (getApps().length > 0) {
      this.initialized = true;
      return;
    }

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      this.logger.warn(
        'Firebase Admin env variables missing; Google auth verification disabled.',
      );
      return;
    }

    try {
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      this.initialized = true;
    } catch (error) {
      this.logger.warn(
        `Firebase Admin initialization failed: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  verifyIdToken(idToken: string) {
    if (!this.initialized && getApps().length === 0) {
      throw new UnauthorizedException('Firebase Admin is not configured');
    }
    return getAuth().verifyIdToken(idToken);
  }

  createCustomToken(uid: string): Promise<string> {
    if (!this.initialized && getApps().length === 0) {
      throw new InternalServerErrorException(
        'Firebase Admin is not configured; cannot issue Firebase custom token',
      );
    }
    return getAuth().createCustomToken(uid);
  }
}
