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
    const dbConfig = {
      type: 'postgres' as const,
      host: config.get<string>('DB_HOST'),
      port: Number(config.get<string>('DB_PORT')),
      username: config.get<string>('DB_USERNAME'),
      password: config.get<string>('DB_PASSWORD'),
      database: config.get<string>('DB_NAME') || 'my_office',

      ssl: {
        rejectUnauthorized: false,
      },

      autoLoadEntities: true,
      synchronize: false,
    };

    
    console.log('DATABASE CONFIG:', {
      host: dbConfig.host,
      port: dbConfig.port,
      username: dbConfig.username,
      database: dbConfig.database,
      ssl: !!dbConfig.ssl,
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
