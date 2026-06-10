// src/entities/order/order.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { OrderItemTopping } from './order-item-topping.entity';
import { MenuItem } from '../menu/menu-item.entity';
import { MenuItemSize } from '../menu/menu-item-size.entity';
import { Topping } from '../menu/topping.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { User } from '../auth/user.entity';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(OrderItemTopping)
    private readonly orderItemToppingRepo: Repository<OrderItemTopping>,
    @InjectRepository(MenuItem)
    private readonly menuItemRepo: Repository<MenuItem>,
    @InjectRepository(MenuItemSize)
    private readonly menuItemSizeRepo: Repository<MenuItemSize>,
    @InjectRepository(Topping)
    private readonly toppingRepo: Repository<Topping>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  // простой генератор 6-значного кода выдачи
  private generatePickupCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async createOrder(dto: CreateOrderDto, userId: number | null) {
    this.logger.log(
      `createOrder called: userId=${userId}, items=${dto.items?.length ?? 0}, pickup_location_id=${dto.pickup_location_id}, phone=${dto.customer_phone}, save=${dto.save_phone_to_profile}`,
    );

    try {
      if (!dto.items || dto.items.length === 0) {
        throw new Error('Корзина пуста');
      }

      if (!dto.pickup_location_id) {
        throw new Error('Не выбрана точка выдачи');
      }

      const menuItemIds = dto.items.map((i) => i.menu_item_id);
      const sizeIds = dto.items.map((i) => i.menu_item_size_id);
      const allToppingIds = dto.items.flatMap((i) => i.topping_ids || []);

      const [menuItems, sizes, toppings] = await Promise.all([
        this.menuItemRepo.find({ where: { id: In(menuItemIds) } }),
        this.menuItemSizeRepo.find({
          where: { id: In(sizeIds) },
          relations: { cupSize: true, menuItem: true },
        }),
        allToppingIds.length
          ? this.toppingRepo.find({ where: { id: In(allToppingIds) } })
          : Promise.resolve([]),
      ]);

      const menuItemMap = new Map<number, MenuItem>(
        menuItems.map((m) => [m.id, m]),
      );
      const sizeMap = new Map<number, MenuItemSize>(
        sizes.map((s) => [s.id, s]),
      );
      const toppingMap = new Map<number, Topping>(
        toppings.map((t) => [t.id, t]),
      );

      let totalAmount = 0;

      const pickupCode = this.generatePickupCode();
      const pickupQrPayload = `ORDER:${pickupCode}`;

      const order = this.orderRepo.create({
        user_id: userId,
        status_id: 1, // новый заказ
        total_amount: 0,
        customer_name: dto.customer_name ?? null,
        customer_phone: dto.customer_phone ?? null,
        customer_comment: dto.customer_comment ?? null,
        pickup_code: pickupCode,
        pickup_location_id: dto.pickup_location_id,
        pickup_qr_payload: pickupQrPayload,
      });

      const savedOrder = await this.orderRepo.save(order);

      // если залогинен и нужно сохранить телефон в профиль
      if (userId && dto.save_phone_to_profile && dto.customer_phone) {
        this.logger.log(
          `Updating user phone: userId=${userId}, phone=${dto.customer_phone}`,
        );
        await this.userRepo.update(
          { id: userId },
          { phone: dto.customer_phone },
        );
      }

      const orderItems: OrderItem[] = [];
      const orderItemToppings: OrderItemTopping[] = [];

      for (const item of dto.items) {
        const menuItem = menuItemMap.get(item.menu_item_id);
        if (!menuItem) {
          throw new Error(`Позиция меню ${item.menu_item_id} не найдена`);
        }

        const size = sizeMap.get(item.menu_item_size_id);
        if (!size || size.menu_item_id !== menuItem.id) {
          throw new Error(
            `Размер ${item.menu_item_size_id} не относится к товару ${menuItem.id}`,
          );
        }

        const quantity = Number(item.quantity) || 0;
        if (quantity <= 0) {
          continue;
        }

        const unitPrice = Number(size.base_price) || 0;

        const selectedToppings =
          (item.topping_ids || [])
            .map((id) => toppingMap.get(id))
            .filter((t): t is Topping => !!t && t.is_active) ?? [];

        const toppingsSum = selectedToppings.reduce(
          (sum, t) => sum + (Number(t.price) || 0),
          0,
        );

        const lineTotal = (unitPrice + toppingsSum) * quantity;
        totalAmount += lineTotal;

        const orderItem = this.orderItemRepo.create({
          order_id: savedOrder.id,
          menu_item_id: menuItem.id,
          cup_size_id: size.cup_size_id,
          quantity,
          unit_price: unitPrice,
          line_total: lineTotal,
          name_snapshot: menuItem.name,
          size_snapshot: size.cupSize.name,
        });

        const savedOrderItem = await this.orderItemRepo.save(orderItem);
        orderItems.push(savedOrderItem);

        for (const t of selectedToppings) {
          const oit = this.orderItemToppingRepo.create({
            order_item_id: savedOrderItem.id,
            topping_id: t.id,
            name: t.name,
            price: Number(t.price) || 0,
          });
          orderItemToppings.push(oit);
        }
      }

      if (orderItemToppings.length > 0) {
        await this.orderItemToppingRepo.save(orderItemToppings);
      }

      savedOrder.total_amount = totalAmount;
      await this.orderRepo.save(savedOrder);

      this.logger.log(
        `Order created: id=${savedOrder.id}, total_amount=${savedOrder.total_amount}`,
      );

      return {
        id: savedOrder.id,
        status_id: savedOrder.status_id,
        total_amount: savedOrder.total_amount,
        pickup_code: savedOrder.pickup_code,
        pickup_qr_payload: savedOrder.pickup_qr_payload,
        pickup_location_id: savedOrder.pickup_location_id,
        customer_phone: savedOrder.customer_phone,
        created_at: savedOrder.created_at,
      };
    } catch (e) {
      this.logger.error('createOrder failed', e as any);
      throw e;
    }
  }

  // последний заказ пользователя
  async getLastOrderForUser(userId: number) {
    if (!userId) {
      return null;
    }

    const order = await this.orderRepo.findOne({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
      // при желании можно фильтровать только по активным статусам:
      // where: { user_id: userId, status_id: In([1, 2]) },
    });

    if (!order) return null;

    return {
      id: order.id,
      status_id: order.status_id,
      total_amount: order.total_amount,
      pickup_code: order.pickup_code,
      pickup_location_id: order.pickup_location_id,
      created_at: order.created_at,
    };
  }

  // история заказов пользователя
  async getOrdersForUser(userId: number) {
    if (!userId) {
      return [];
    }

    const orders = await this.orderRepo.find({
      where: { user_id: userId },
      order: { created_at: 'DESC' },
    });

    return orders.map((o) => ({
      id: o.id,
      status_id: o.status_id,
      total_amount: o.total_amount,
      pickup_code: o.pickup_code,
      pickup_location_id: o.pickup_location_id,
      created_at: o.created_at,
    }));
  }
}