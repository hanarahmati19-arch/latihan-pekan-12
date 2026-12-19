import { ArgumentsHost, Catch, HttpException } from '@nestjs/common';
import type { Response } from 'express';

interface ErrorResponse {
    message?: string | string[];
    errors?: Record<string, string[]>;
}

@Catch(HttpException)
export class HttpExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost): void {
        const response = host.switchToHttp().getResponse<Response>();
        const status = exception.getStatus();
        const exceptionResponse = exception.getResponse() as
            string | ErrorResponse;

        if (typeof exceptionResponse === 'string') {
            response.status(status).json({ message: exceptionResponse });
            return;
        }

        const message =
            typeof exceptionResponse.message === 'string'
                ? exceptionResponse.message
                : 'Permintaan tidak dapat diproses';

        if (exceptionResponse.errors) {
            response.status(status).json({
                message,
                errors: exceptionResponse.errors,
            });
            return;
        }

        response.status(status).json({ message });
    }
}
