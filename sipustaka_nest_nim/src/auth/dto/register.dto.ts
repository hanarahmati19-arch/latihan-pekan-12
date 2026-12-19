import {
    IsEmail,
    IsString,
    MaxLength,
    MinLength,
    registerDecorator,
    type ValidationArguments,
    type ValidationOptions,
} from 'class-validator';

function Match(property: string, validationOptions?: ValidationOptions) {
    return (object: object, propertyName: string) => {
        registerDecorator({
            name: 'match',
            target: object.constructor,
            propertyName,
            constraints: [property],
            options: validationOptions,
            validator: {
                validate(value: unknown, args: ValidationArguments): boolean {
                    const [relatedProperty] = args.constraints as [string];
                    return (
                        value ===
                        (args.object as Record<string, unknown>)[
                            relatedProperty
                        ]
                    );
                },
                defaultMessage(args: ValidationArguments): string {
                    const [relatedProperty] = args.constraints as [string];
                    return `${args.property} harus sama dengan ${relatedProperty}`;
                },
            },
        });
    };
}

export class RegisterDto {
    @IsString()
    @MaxLength(255)
    name: string;

    @IsEmail()
    @MaxLength(255)
    email: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsString()
    @Match('password')
    password_confirmation: string;
}
