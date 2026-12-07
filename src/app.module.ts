import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeModule } from './module/employee.module.js';
import { JobRoleModule } from './module/job-role.module.js';
import { EmployeeJobRoleModule } from './module/employee-job-role.module.js';
import { SystemRoleModule } from './module/system-role.module.js';
import { UserSystemRoleModule } from './module/user-system-role.module.js';
import { LeaveTypeModule } from './module/leave-type.module.js';
import { RoleLeaveAllocationModule } from './module/role-leave-allocation.module.js';
import { EmployeeLeaveBalanceModule } from './module/employee-leave-balance.module.js';
import { LeaveRequestModule } from './module/leave-request.module.js';
import { LeaveApprovalModule } from './module/leave-approval.module.js';
import { AutomapperModule } from '@automapper/nestjs';
import { classes } from '@automapper/classes';
import { ScheduleModule } from '@nestjs/schedule';
import { DepartmentModules } from './module/department.module.js';
import { MailModule } from './module/mail.module.js';
import { AuthModule } from './module/auth.module.js';
import { UserCredentionalModule } from './module/user-credential.module.js';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    AutomapperModule.forRoot({ strategyInitializer: classes() }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      // useFactory: (config: ConfigService) => ({
      //   type: 'postgres',
      //   host: config.get<string>('DB_HOST', 'localhost'),
      //   port: Number(config.get<string>('DB_PORT', '5432')),
      //   username: config.get<string>('DB_USERNAME'),
      //   password: config.get<string>('DB_PASSWORD'),
      //   database: config.get<string>('DB_NAME'),
      //   ssl: {
      //     rejectUnauthorized: false,
      //   },

      //   autoLoadEntities: true,

      //   // Development only: sync entity changes automatically.
      //   synchronize: true,
      // }),
      useFactory: (config: ConfigService) => {
        const host = config.get<string>('DB_HOST') || 'localhost';
        const port = Number(config.get<string>('DB_PORT') || 5432);
        const dbSsl = config.get<string>('DB_SSL');
        const ssl =
          dbSsl === 'false'
            ? false
            : dbSsl === 'true' || (host !== 'localhost' && host !== '127.0.0.1')
              ? { rejectUnauthorized: false }
              : false;

        const dbConfig = {
          type: 'postgres' as const,
          host,
          port,
          username: config.get<string>('DB_USERNAME'),
          password: config.get<string>('DB_PASSWORD'),
          database: config.get<string>('DB_NAME') || 'my_office',
          ssl,
          autoLoadEntities: true,
          synchronize: config.get<string>('DB_SYNCHRONIZE') !== 'false',
          extra: {
            max: 5,
            connectionTimeoutMillis: 10000,
          },
        };

        console.log('DATABASE CONFIG:', {
          host: dbConfig.host,
          port: dbConfig.port,
          username: dbConfig.username,
          database: dbConfig.database,
          ssl: !!dbConfig.ssl,
          synchronize: dbConfig.synchronize,
        });

        return dbConfig;
      },
}),


    EmployeeModule,
    JobRoleModule,
    EmployeeJobRoleModule,
    SystemRoleModule,
    UserSystemRoleModule,
    LeaveTypeModule,
    RoleLeaveAllocationModule,
    EmployeeLeaveBalanceModule,
    LeaveRequestModule,
    LeaveApprovalModule,
    DepartmentModules,
    MailModule,
    AuthModule,
    UserCredentionalModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
