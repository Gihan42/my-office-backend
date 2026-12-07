import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserCredentional } from '../entity/user-credentional.entity.js';
import { UserCredentionalRepository } from '../repository/user-credentional.repository.js';
import { UserCredentionalService } from '../service/user-credentional.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserCredentional]),
  ],
  providers: [
    UserCredentionalRepository,
    UserCredentionalService,
  ],
  exports: [
    UserCredentionalRepository,
    UserCredentionalService,
  ],
})
export class UserCredentionalModule {}