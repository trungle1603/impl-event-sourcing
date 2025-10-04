import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { AccountService } from '../../application/account.service';
import { CreateAccountBodyDto } from './dtos/create-account-body.dto';

@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Get(':id')
  async getAccountById(@Param('id') id: string) {
    return this.accountService.getAccountById(id);
  }

  @Post()
  async createAccount(@Body() body: CreateAccountBodyDto) {
    return this.accountService.createAccount(body.email, body.password);
  }
}
