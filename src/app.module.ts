import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeeModule } from './module/employee.module';
import { JobRoleModule } from './module/job-role.module';
import { EmployeeJobRoleModule } from './module/employee-job-role.module';
import { SystemRoleModule } from './module/system-role.module';
import { UserSystemRoleModule } from './module/user-system-role.module';
import { LeaveTypeModule } from './module/leave-type.module';
import { RoleLeaveAllocationModule } from './module/role-leave-allocation.module';
import { EmployeeLeaveBalanceModule } from './module/employee-leave-balance.module';
import { LeaveRequestModule } from './module/leave-request.module';
import { LeaveApprovalModule } from './module/leave-approval.module';
import { AutomapperModule } from '@automapper/nestjs';
import { classes } from '@automapper/classes';
import { ScheduleModule } from '@nestjs/schedule';
import { DepartmentModules } from './module/department.module';
import { MailModule } from './module/mail.module';
import { AuthModule } from './module/auth.module';
import { UserCredentionalModule } from './module/user-credential.module';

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
