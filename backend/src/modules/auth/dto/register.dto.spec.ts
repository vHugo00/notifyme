import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RegisterDto } from './register.dto';

describe('RegisterDto', () => {
  it('should accept valid data', async () => {
    const dto = plainToInstance(RegisterDto, {
      name: 'John Doe',
      email: 'john@example.com',
      password: '123456',
    });

    await expect(validate(dto)).resolves.toHaveLength(0);
  });

  it('should reject an empty name, an invalid e-mail and a short password', async () => {
    const dto = plainToInstance(RegisterDto, {
      name: '',
      email: 'invalid',
      password: '1',
    });

    const errors = await validate(dto);

    expect(errors.map((error) => error.property).sort()).toEqual([
      'email',
      'name',
      'password',
    ]);
  });
});
