// src/entities/manager/manager-menu.controller.ts
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    UploadedFile,
    UseGuards,
    UseInterceptors,
  } from '@nestjs/common';
  import { InjectRepository } from '@nestjs/typeorm';
  import { In, Repository } from 'typeorm';
  import { FileInterceptor } from '@nestjs/platform-express';
  import { diskStorage } from 'multer';
  import type { Multer } from 'multer';
  import { extname } from 'path';
  import { JwtAuthGuard } from '../auth/jwt-auth.guard';
  import { Roles } from '../auth/roles.decorator';
  import { MenuItem } from '../menu/menu-item.entity';
  import { Topping } from '../menu/topping.entity';
  import { MenuItemSize } from '../menu/menu-item-size.entity';
  import { CupSize } from '../menu/cup-size.entity';
  
  // генератор имени файла для картинок меню
  function filenameGenerator(
    _req: any,
    file: Multer.File,
    cb: (error: Error | null, filename: string) => void,
  ) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + extname(file.originalname));
  }
  
  type IncomingSize = {
    id?: number | null;
    cupSizeId: number;
    base_price: number | string;
  };
  
  @UseGuards(JwtAuthGuard)
  @Roles('manager')
  @Controller('manager/menu')
  export class ManagerMenuController {
    constructor(
      @InjectRepository(MenuItem)
      private readonly menuRepo: Repository<MenuItem>,
      @InjectRepository(Topping)
      private readonly toppingRepo: Repository<Topping>,
      @InjectRepository(MenuItemSize)
      private readonly sizeRepo: Repository<MenuItemSize>,
      @InjectRepository(CupSize)
      private readonly cupSizeRepo: Repository<CupSize>,
    ) {}
  
    // --------- ТОВАРЫ ---------
  
    @Get('items')
    async getItems() {
      const items = await this.menuRepo.find({
        relations: {
          sizes: { cupSize: true },
          toppings: true,
        },
        order: { id: 'ASC' },
      });
  
      return items.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        image_url: item.image_url,
        is_available: item.is_available,
        sizes: (item.sizes ?? []).map((s) => {
          const base = s.base_price; // number (через transformer)
          const coeff =
            (s.cupSize as any)?.coefficient != null
              ? Number((s.cupSize as any).coefficient)
              : 1;
          const finalPrice = base * coeff;
  
          return {
            id: s.id,
            cupSizeId: s.cupSize.id,
            cupSizeName: s.cupSize.name, // «Маленький», «Средний», ...
            base_price: base,
            price: finalPrice,
          };
        }),
        toppings: (item.toppings ?? []).map((t) => ({
          id: t.id,
          name: t.name,
        })),
      }));
    }
  
    @Post('items')
    @UseInterceptors(
      FileInterceptor('image', {
        storage: diskStorage({
          destination: 'static/menu-items',
          filename: filenameGenerator,
        }),
      }),
    )
    async createItem(
      @Body() body: any,
      @UploadedFile() file?: Multer.File,
    ) {
      const toppingIds: number[] = body.toppingIds
        ? JSON.parse(body.toppingIds)
        : [];
      const sizesPayload: IncomingSize[] = body.sizes
        ? JSON.parse(body.sizes)
        : [];
  
      const item = this.menuRepo.create({
        name: body.name,
        description: body.description ?? null,
        image_url: file
          ? `/static/menu-items/${file.filename}`
          : null,
        is_available:
          typeof body.is_available === 'string'
            ? body.is_available === 'true'
            : body.is_available ?? true,
      });
  
      // сохранили сам товар
      const savedItem = await this.menuRepo.save(item);
  
      // допинги
      if (Array.isArray(toppingIds) && toppingIds.length > 0) {
        const toppings = await this.toppingRepo.find({
          where: { id: In(toppingIds) },
        });
        savedItem.toppings = toppings;
        await this.menuRepo.save(savedItem);
      }
  
      // размеры
      if (Array.isArray(sizesPayload) && sizesPayload.length > 0) {
        const cupSizeIds = [
          ...new Set(
            sizesPayload
              .map((s) => Number(s.cupSizeId))
              .filter((id) => !!id),
          ),
        ];
  
        const cupSizes = await this.cupSizeRepo.find({
          where: { id: In(cupSizeIds) },
        });
        const cupSizeById = new Map(
          cupSizes.map((cs) => [cs.id, cs]),
        );
  
        const sizeEntities: MenuItemSize[] = [];
  
        for (const s of sizesPayload) {
          const cupSize = cupSizeById.get(Number(s.cupSizeId));
          if (!cupSize) continue;
  
          const size = this.sizeRepo.create({
            menu_item_id: savedItem.id,
            cup_size_id: cupSize.id,
            base_price: Number(s.base_price) || 0,
            is_default: false,
            is_active: true,
            sort_order: 0,
          });
  
          sizeEntities.push(size);
        }
  
        if (sizeEntities.length > 0) {
          await this.sizeRepo.save(sizeEntities);
        }
      }
  
      // вернём товар так же, как в getItems
      return this.getItems();
    }
  
    @Patch('items/:id')
    @UseInterceptors(
      FileInterceptor('image', {
        storage: diskStorage({
          destination: 'static/menu-items',
          filename: filenameGenerator,
        }),
      }),
    )
    async updateItem(
      @Param('id', ParseIntPipe) id: number,
      @Body() body: any,
      @UploadedFile() file?: Multer.File,
    ) {
      const item = await this.menuRepo.findOne({
        where: { id },
        relations: { sizes: true, toppings: true },
      });
      if (!item) {
        throw new Error('Menu item not found');
      }
  
      const toppingIds: number[] = body.toppingIds
        ? JSON.parse(body.toppingIds)
        : [];
      const sizesPayload: IncomingSize[] = body.sizes
        ? JSON.parse(body.sizes)
        : [];
  
      item.name = body.name ?? item.name;
      item.description = body.description ?? item.description;
  
      if (typeof body.is_available !== 'undefined') {
        item.is_available =
          typeof body.is_available === 'string'
            ? body.is_available === 'true'
            : !!body.is_available;
      }
  
      if (file) {
        item.image_url = `/static/menu-items/${file.filename}`;
      }
  
      const savedItem = await this.menuRepo.save(item);
  
      // обновляем допинги
      if (Array.isArray(toppingIds)) {
        if (toppingIds.length > 0) {
          const toppings = await this.toppingRepo.find({
            where: { id: In(toppingIds) },
          });
          savedItem.toppings = toppings;
        } else {
          savedItem.toppings = [];
        }
        await this.menuRepo.save(savedItem);
      }
  
      // обновляем размеры: простая стратегия
      // 1) удалить все старые размеры этого товара
      // 2) создать новые по payload
      if (Array.isArray(sizesPayload)) {
        await this.sizeRepo.delete({ menu_item_id: savedItem.id });
  
        if (sizesPayload.length > 0) {
          const cupSizeIds = [
            ...new Set(
              sizesPayload
                .map((s) => Number(s.cupSizeId))
                .filter((cid) => !!cid),
            ),
          ];
          const cupSizes = await this.cupSizeRepo.find({
            where: { id: In(cupSizeIds) },
          });
          const cupSizeById = new Map(
            cupSizes.map((cs) => [cs.id, cs]),
          );
  
          const sizeEntities: MenuItemSize[] = [];
  
          for (const s of sizesPayload) {
            const cupSize = cupSizeById.get(Number(s.cupSizeId));
            if (!cupSize) continue;
  
            const size = this.sizeRepo.create({
              menu_item_id: savedItem.id,
              cup_size_id: cupSize.id,
              base_price: Number(s.base_price) || 0,
              is_default: false,
              is_active: true,
              sort_order: 0,
            });
  
            sizeEntities.push(size);
          }
  
          if (sizeEntities.length > 0) {
            await this.sizeRepo.save(sizeEntities);
          }
        }
      }
  
      return this.getItems();
    }
  
    @Delete('items/:id')
    async deleteItem(@Param('id', ParseIntPipe) id: number) {
      await this.menuRepo.delete(id);
      return { success: true };
    }
  
    // --------- ДОПИНГИ ---------
  
    @Get('toppings')
    async getToppings() {
      return this.toppingRepo.find({
        order: { id: 'ASC' },
      });
    }
  
    @Post('toppings')
    async createTopping(@Body() body: any) {
      const topping = this.toppingRepo.create({
        name: body.name,
        price: body.price,
      });
      return this.toppingRepo.save(topping);
    }
  
    @Patch('toppings/:id')
    async updateTopping(
      @Param('id', ParseIntPipe) id: number,
      @Body() body: any,
    ) {
      const topping = await this.toppingRepo.findOne({ where: { id } });
      if (!topping) {
        throw new Error('Topping not found');
      }
  
      topping.name = body.name ?? topping.name;
      topping.price = body.price ?? topping.price;
  
      return this.toppingRepo.save(topping);
    }
  
    @Delete('toppings/:id')
    async deleteTopping(@Param('id', ParseIntPipe) id: number) {
      await this.toppingRepo.delete(id);
      return { success: true };
    }
  }