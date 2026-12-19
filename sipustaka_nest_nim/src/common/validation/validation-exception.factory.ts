import {
    UnprocessableEntityException,
    type ValidationError,
} from '@nestjs/common';

function formatErrors(errors: ValidationError[]): Record<string, string[]> {
    const result: Record<string, string[]> = {};

    for (const error of errors) {
        const messages = Object.values(error.constraints ?? {});
        if (messages.length > 0) {
            result[error.property] = messages;
        }

        if (error.children) {
            const childErrors = formatErrors(error.children);
            for (const [field, childMessages] of Object.entries(childErrors)) {
                result[`${error.property}.${field}`] = childMessages;
            }
        }
    }

    return result;
}

export function validationExceptionFactory(errors: ValidationError[]) {
    return new UnprocessableEntityException({
        message: 'Validasi gagal',
        errors: formatErrors(errors),
    });
}
