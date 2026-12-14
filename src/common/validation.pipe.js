import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common';
export function validationPipe(dto) {
  return new ValidationPipe({ expectedType: dto, whitelist: true, forbidNonWhitelisted: true, transform: true,
    exceptionFactory: (items) => {
      const errors = {};
      for (const item of items) errors[item.property] = Object.values(item.constraints || {});
      return new UnprocessableEntityException({ message: 'Data yang dikirim tidak valid', errors });
    },
  });
}
