import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { createObserveModule } from '@nestjs/observe';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { BooksModule } from './books/books.module.js';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { Book } from './entities/book.entity.js';
import { Loan } from './entities/loan.entity.js';
import { User } from './entities/user.entity.js';
import { LoansModule } from './loans/loans.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                type: 'mysql',
                host: config.get<string>('DB_HOST', '127.0.0.1'),
                port: config.get<number>('DB_PORT', 3306),
                username: config.get<string>('DB_USERNAME', 'root'),
                password: config.get<string>('DB_PASSWORD', ''),
                database: config.get<string>('DB_DATABASE', 'sipustaka_nest'),
                entities: [User, Book, Loan],
                autoLoadEntities: true,
                synchronize: config.get<string>('DB_SYNC', 'true') === 'true',
                timezone: 'Z',
            }),
        }),
        JwtModule.registerAsync({
            global: true,
            inject: [ConfigService],
            useFactory: (config: ConfigService): JwtModuleOptions => ({
                secret: config.getOrThrow<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn: config.get<string>('JWT_EXPIRES_IN', '7d'),
                } as JwtModuleOptions['signOptions'],
            }),
        }),
        // Distributed tracing, auto-correlated logs, request/job metrics, error
        // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
        // then run `npx @nestjs/observe link` to write your key pair into .env.
        ObserveModule.forRoot({
            appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
            appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
            serviceId: 'sipustaka_nest_nim',
        }),
        AuthModule,
        BooksModule,
        LoansModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        JwtAuthGuard,
        { provide: APP_GUARD, useExisting: JwtAuthGuard },
    ],
})
export class AppModule {}
