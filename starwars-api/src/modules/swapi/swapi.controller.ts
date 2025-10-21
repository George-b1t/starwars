import { Controller, Get, Param, Query } from '@nestjs/common';
import { SwapiService } from './swapi.service';

@Controller()
export class SwapiController {
  constructor(private readonly swapi: SwapiService) {}

  @Get('people')
  async searchPeople(@Query('search') search?: string) {
    return this.swapi.list('people', search);
  }

  @Get('people/:id')
  async getPerson(@Param('id') id: string) {
    return this.swapi.detail('people', id);
  }

  @Get('films')
  async searchFilms(@Query('search') search?: string) {
    return this.swapi.list('films', search);
  }

  @Get('films/:id')
  async getFilm(@Param('id') id: string) {
    return this.swapi.detail('films', id);
  }
}
