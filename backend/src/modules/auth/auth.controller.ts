import { Controller, Get } from '@nestjs/common';

@Controller()
export class AuthController {
  constructor() {}

  @Get()
  handle() {
    return 'oi';
  }
}
