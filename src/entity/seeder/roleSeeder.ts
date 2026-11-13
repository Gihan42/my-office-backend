import { OnModuleInit,Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemRole } from '../system-role.entity';
import { RoleName } from '../enum/role.enum';
@Injectable()
export class RoleSeeder implements OnModuleInit{
  private readonly logger = new Logger(RoleSeeder.name);

  constructor(
    @InjectRepository(SystemRole)
    private readonly roleRepo: Repository<SystemRole>,
  ) {}

   async onModuleInit() {
    await this.seed();
  }
  async seed() {
  for (const roleName of Object.values(RoleName)) {
    const exists = await this.roleRepo.findOneBy({ roleName });

    if (!exists) {
      await this.roleRepo.save(this.roleRepo.create({ roleName }));
     // this.logger.log(`Role created: ${roleName}`);
    } else {
     // this.logger.log(`Role already exists: ${roleName}`);
    }
  }
}
}