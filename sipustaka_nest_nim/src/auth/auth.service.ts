import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity.js';
import type { JwtPayload } from '../common/types/jwt-payload.type.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

export interface AuthUserResponse {
    id: number;
    name: string;
    email: string;
    created_at: Date;
    updated_at: Date;
}

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly users: Repository<User>,
        private readonly jwtService: JwtService,
    ) {}

    async register(dto: RegisterDto): Promise<{
        user: AuthUserResponse;
        token: string;
    }> {
        const existing = await this.users.findOne({
            where: { email: dto.email },
        });
        if (existing) {
            throw new ConflictException('Email sudah digunakan');
        }

        const user = this.users.create({
            name: dto.name,
            email: dto.email,
            password: await bcrypt.hash(dto.password, 10),
        });

        try {
            await this.users.save(user);
        } catch (error) {
            const driverError = error as { code?: string };
            if (driverError.code === 'ER_DUP_ENTRY') {
                throw new ConflictException('Email sudah digunakan');
            }
            throw error;
        }

        return {
            user: this.toResponse(user),
            token: await this.createToken(user),
        };
    }

    async login(dto: LoginDto): Promise<{
        user: AuthUserResponse;
        token: string;
    }> {
        const user = await this.users.findOne({ where: { email: dto.email } });
        const passwordMatches =
            user !== null &&
            (await bcrypt.compare(dto.password, user.password));

        if (!user || !passwordMatches) {
            throw new UnauthorizedException('Email atau password salah');
        }

        return {
            user: this.toResponse(user),
            token: await this.createToken(user),
        };
    }

    async me(payload: JwtPayload): Promise<AuthUserResponse> {
        const user = await this.users.findOne({ where: { id: payload.sub } });
        if (!user) {
            throw new UnauthorizedException('Pengguna tidak ditemukan');
        }
        return this.toResponse(user);
    }

    private async createToken(user: User): Promise<string> {
        return this.jwtService.signAsync({
            sub: user.id,
            email: user.email,
        });
    }

    private toResponse(user: User): AuthUserResponse {
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.created_at,
            updated_at: user.updated_at,
        };
    }
}
