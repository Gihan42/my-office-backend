import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createHash } from 'crypto';
import { UserCredentional } from '../entity/user-credentional.entity.js';

@Injectable()
export class UserCredentionalService {
  constructor(
    @InjectRepository(UserCredentional)
    private readonly repo: Repository<UserCredentional>,
  ) {}

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  // Parana active refresh tokens revoke karala aluth ekak save (rotation)
  async saveRefreshToken(
    employeeId: number,
    email: string,
    token: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.repo.update(
      { employeeId, tokenType: 'refresh', revoked: false },
      { revoked: true },
    );

    await this.repo.save(
      this.repo.create({
        employeeId,
        email,
        tokenType: 'refresh',
        tokenHash: this.hash(token),
        expiresAt,
      }),
    );
  }

  async findByToken(token: string): Promise<UserCredentional | null> {
    return this.repo.findOneBy({
      tokenHash: this.hash(token),
      tokenType: 'refresh',
    });
  }

  async revokeByToken(token: string): Promise<void> {
    await this.repo.update({ tokenHash: this.hash(token) }, { revoked: true });
  }

  async revokeAllForEmployee(employeeId: number): Promise<void> {
    await this.repo.update(
      { employeeId, tokenType: 'refresh', revoked: false },
      { revoked: true },
    );
  }
}