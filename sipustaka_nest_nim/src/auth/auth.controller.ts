import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Public } from '../common/decorators/public.decorator.js';
import type { JwtPayload } from '../common/types/jwt-payload.type.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller()
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Public()
    @Post('register')
    async register(@Body() dto: RegisterDto) {
        const data = await this.authService.register(dto);
        return { message: 'Registrasi berhasil', data };
    }

    @Public()
    @Post('login')
    @HttpCode(200)
    async login(@Body() dto: LoginDto) {
        const data = await this.authService.login(dto);
        return { message: 'Login berhasil', data };
    }

    @Get('me')
    async me(@CurrentUser() user: JwtPayload) {
        const data = await this.authService.me(user);
        return { message: 'Detail pengguna', data };
    }

    @Post('logout')
    @HttpCode(200)
    logout() {
        return { message: 'Logout berhasil' };
    }
}
