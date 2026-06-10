// src/pages/HomePage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';
import { apiRequest } from '../api/client';
import { useCart } from '../components/cart/CartContext';

type MenuSize = {
  id: number;
  cupSizeId: number;
  cupSizeName: string;
  cupSizeCode: string;
  price: number;
};

type MenuTopping = {
  id: number;
  name: string;
  price: number;
};

type Product = {
  id: number;
  name: string;
  base_price: number;
  description?: string | null;
  image_url?: string | null;
  category?: {
    id: number;
    name: string;
  };
  sizes: MenuSize[];
  toppings: MenuTopping[];
};

type CategoryWithItems = {
  id: number;
  name: string;
  items: Product[];
};

type Topping = {
  id: number;
  name: string;
  price: number;
};

type CartItemInput = {
  menuItemId: number;
  menuItemSizeId: number;
  cupSizeId: number;
  cupSizeName: string;
  cupSizeCode: string;
  name: string;
  unitPrice: number;
  quantity: number;
  toppings: Topping[];
};

const HomePage: React.FC = () => {
  const { user, loading } = useAuth();
  const { addToCart } = useCart();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const [menuLoading, setMenuLoading] = useState(true);
  const [menu, setMenu] = useState<CategoryWithItems[]>([]);
  const [featured, setFeatured] = useState<Product | null>(null);

  const navigate = useNavigate();

  // состояние модалки выбора напитка
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [selectedSizeId, setSelectedSizeId] = useState<number | null>(null);
  const [selectedToppings, setSelectedToppings] = useState<number[]>([]);
  const [quantity, setQuantity] = useState<number>(1);

  // мягкий пуш к авторизации
  useEffect(() => {
    if (!loading && !user) {
      const hide = localStorage.getItem('beango_hide_auth_prompt');
      if (!hide) {
        setShowAuthPrompt(true);
      }
    }
  }, [loading, user]);

  // загрузка данных главной (меню)
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setMenuLoading(true);

        // предполагаем, что бэк отдаёт категории с товарами по GET /menu
        const data = await apiRequest<CategoryWithItems[]>('/menu', {
          method: 'GET',
        });

        if (cancelled) return;

        setMenu(data);

        // выбираем один "featured" товар: первый элемент первой категории
        const firstCategoryWithItems = data.find(
          (c) => c.items && c.items.length > 0,
        );
        const firstItem = firstCategoryWithItems?.items[0] ?? null;
        setFeatured(firstItem ?? null);
      } catch (e) {
        console.error('Failed to load home data', e);
        if (!cancelled) {
          setMenu([]);
          setFeatured(null);
        }
      } finally {
        if (!cancelled) {
          setMenuLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLoginClick = () => {
    setShowAuthPrompt(false);
    navigate('/auth');
  };

  const handleLaterClick = () => {
    setShowAuthPrompt(false);
    localStorage.setItem('beango_hide_auth_prompt', '1');
  };

  const handleGoToMenu = () => {
    navigate('/menu');
  };

  // открыть модалку выбора опций
  const handleAddToCartClick = (product: Product) => {
    setActiveProduct(product);
    // по умолчанию — первый размер, если есть
    setSelectedSizeId(product.sizes[0]?.id ?? null);
    setSelectedToppings([]);
    setQuantity(1);
  };

  const closeProductModal = () => {
    setActiveProduct(null);
    setSelectedSizeId(null);
    setSelectedToppings([]);
    setQuantity(1);
  };

  const toggleTopping = (toppingId: number) => {
    setSelectedToppings((prev) =>
      prev.includes(toppingId)
        ? prev.filter((id) => id !== toppingId)
        : [...prev, toppingId],
    );
  };

  const handleConfirmAddToCart = () => {
    if (!activeProduct) return;
    const size = activeProduct.sizes.find((s) => s.id === selectedSizeId);
    if (!size) return;

    const toppings = activeProduct.toppings
      .filter((t) => selectedToppings.includes(t.id))
      .map<Topping>((t) => ({
        id: t.id,
        name: t.name,
        price: t.price,
      }));

    const item: CartItemInput = {
      menuItemId: activeProduct.id,
      menuItemSizeId: size.id,
      cupSizeId: size.cupSizeId,
      cupSizeName: size.cupSizeName,
      cupSizeCode: size.cupSizeCode,
      name: activeProduct.name,
      unitPrice: size.price, // базовая цена за выбранный размер
      quantity,
      toppings,
    };

    addToCart(item);
    closeProductModal();
  };

  const userName = user?.display_name || user?.email || 'гость';

  return (
    <main className="home">
      {/* Герой-блок */}
      <section className="home-hero">
        <div className="home-hero__inner container">
          <div className="home-hero__text">
            <h1 className="home-hero__title">
              {featured
                ? featured.name
                : 'Кофе и выпечка BeanGo — быстро и без очереди'}
            </h1>
            <p className="home-hero__subtitle">
              {featured?.description ||
                'Соберите заказ в пару кликов, выберите кофейню и заберите напитки без лишнего ожидания.'}
            </p>

            <div className="home-hero__actions">
              <button
                className="btn btn-primary"
                onClick={handleGoToMenu}
              >
                Перейти к меню
              </button>
              {!user && (
                <button
                  className="btn btn-outline"
                  onClick={handleLoginClick}
                >
                  Войти, чтобы сохранять заказы
                </button>
              )}
            </div>

            {featured && (
              <div className="home-hero__meta">
                <span className="home-hero__price">
                  от {featured.sizes[0]?.price ?? featured.base_price} ₽
                </span>
                {featured.category && (
                  <span className="home-hero__tag">
                    {featured.category.name}
                  </span>
                )}
              </div>
            )}

            {user && (
              <div className="home-hero__welcome">
                Добро пожаловать, {userName}
              </div>
            )}
          </div>

          <div className="home-hero__visual">
            {featured?.image_url ? (
              <div className="home-hero__image-wrapper">
                <img
                  src={featured.image_url}
                  alt={featured.name}
                  className="home-hero__image-img"
                />
              </div>
            ) : (
              <div className="home-hero__image home-hero__image--placeholder">
                BeanGo
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Основное меню */}
      <section className="home-section home-menu">
        <div className="container">
          <header className="home-section__header">
            <h2 className="home-section__title">Меню BeanGo</h2>
            <p className="home-section__subtitle">
              Выберите напиток, размер и допинги — мы приготовим к вашему приходу.
            </p>
          </header>

          {menuLoading && menu.length === 0 ? (
            <div className="home-section__state">Загружаем меню…</div>
          ) : menu.length === 0 ? (
            <div className="home-section__state">
              Меню не загружено. Проверьте данные в базе или обновите страницу.
            </div>
          ) : (
            <div className="home-menu__categories">
              {menu.map((category) => (
                <section
                  key={category.id}
                  className="home-menu-category"
                >
                  <h3 className="home-menu-category__title">
                    {category.name}
                  </h3>
                  <div className="home-menu-category__grid">
                    {category.items.map((item) => (
                      <article
                        key={item.id}
                        className="menu-item-card"
                      >
                        {/* Картинка товара */}
                        {item.image_url ? (
                          <div
                            className="menu-item-card__image"
                            style={{ backgroundImage: `url(${item.image_url})` }}
                          />
                        ) : (
                          <div className="menu-item-card__image" />
                        )}

                        {/* Тело карточки */}
                        <div className="menu-item-card__body">
                          <h4 className="menu-item-card__title">
                            {item.name}
                          </h4>
                          {item.description && (
                            <p className="menu-item-card__description">
                              {item.description}
                            </p>
                          )}

                          <div className="menu-item-card__bottom">
                            <span className="menu-item-card__price">
                              от {item.sizes[0]?.price ?? item.base_price} ₽
                            </span>
                            <button
                              className="btn btn-small btn-primary"
                              type="button"
                              onClick={() => handleAddToCartClick(item)}
                            >
                              В корзину
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Модалка выбора размера / допингов */}
      {activeProduct && (
        <div className="modal-backdrop">
          <div className="modal card">
            <h2 className="modal__title">{activeProduct.name}</h2>
            {activeProduct.description && (
              <p className="modal__subtitle">{activeProduct.description}</p>
            )}

            <form
              className="modal__form"
              onSubmit={(e) => {
                e.preventDefault();
                handleConfirmAddToCart();
              }}
            >
              {/* Размер */}
              <div className="modal__section">
                <div className="modal__section-header">
                  <span className="modal__label">Размер</span>
                </div>
                {activeProduct.sizes.map((size) => (
                  <label key={size.id} className="modal__topping">
                    <input
                      type="radio"
                      name="size"
                      checked={selectedSizeId === size.id}
                      onChange={() => setSelectedSizeId(size.id)}
                    />
                    <div className="modal__topping-text">
                      <span>
                        {size.cupSizeName} ({size.cupSizeCode} л)
                      </span>
                      <span className="modal__topping-price">
                        {size.price} ₽
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              {/* Допинги */}
              {activeProduct.toppings.length > 0 && (
                <div className="modal__section">
                  <div className="modal__section-header">
                    <span className="modal__label">Дополнительно</span>
                  </div>
                  <div className="modal__toppings">
                    {activeProduct.toppings.map((top) => (
                      <label key={top.id} className="modal__topping">
                        <input
                          type="checkbox"
                          checked={selectedToppings.includes(top.id)}
                          onChange={() => toggleTopping(top.id)}
                        />
                        <div className="modal__topping-text">
                          <span>{top.name}</span>
                          <span className="modal__topping-price">
                            + {top.price} ₽
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Кол-во */}
              <div className="modal__section">
                <span className="modal__label">Количество</span>
                <div className="qty-control">
                  <button
                    type="button"
                    className="qty-control__btn"
                    onClick={() =>
                      setQuantity((q) => Math.max(1, q - 1))
                    }
                  >
                    −
                  </button>
                  <span className="qty-control__value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-control__btn"
                    onClick={() => setQuantity((q) => q + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="modal__footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={closeProductModal}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!selectedSizeId}
                >
                  Добавить в корзину
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Мягкий баннер про авторизацию */}
      {showAuthPrompt && (
        <div className="auth-prompt-overlay">
          <div className="auth-prompt card">
            <h2 className="auth-prompt__title">
              Сохраните историю заказов
            </h2>
            <p className="auth-prompt__text">
              Войдите по ссылке на почту, чтобы видеть свои заказы и любимые
              комбинации на всех устройствах.
            </p>
            <div className="auth-prompt__actions">
              <button
                className="btn btn-primary"
                type="button"
                onClick={handleLoginClick}
              >
                Войти / зарегистрироваться
              </button>
              <button
                className="btn btn-outline"
                type="button"
                onClick={handleLaterClick}
              >
                Потом
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default HomePage;