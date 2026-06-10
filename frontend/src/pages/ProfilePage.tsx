// src/pages/ProfilePage.tsx
import { useState } from 'react';
import { useAuth } from '../components/auth/AuthContext';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const { user, loading, setUser } = useAuth() as any;
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [displayNameDraft, setDisplayNameDraft] = useState(
    user?.display_name ?? '',
  );
  const [phoneDraft, setPhoneDraft] = useState(user?.phone ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return (
      <main className="auth-page">
        <div className="container auth-page__container">
          <section className="auth-card">
            <p className="auth-card__subtitle">Загружаем профиль…</p>
          </section>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="auth-page">
        <div className="container auth-page__container">
          <section className="auth-card">
            <h1 className="auth-card__title">Профиль</h1>
            <p className="auth-card__subtitle">
              Войдите по ссылке на почту, чтобы сохранять историю заказов и
              настройки профиля.
            </p>
            <button
              className="btn btn-primary auth-form__submit"
              type="button"
              onClick={() => navigate('/auth')}
            >
              Войти / зарегистрироваться
            </button>
          </section>
        </div>
      </main>
    );
  }

  // ----- Роли -----
  const roleNames: Record<string, string> = {
    user: 'Пользователь',
    employee: 'Сотрудник',
    manager: 'Менеджер',
    admin: 'Администратор',
  };

  const roles: string[] = user.roles || [];

  const rolesLabel =
    roles.length > 0
      ? roles.map((r) => roleNames[r] || r).join(', ')
      : roleNames.user;

  const isManager = roles.includes('manager');
  const isEmployee = roles.includes('employee');
  const isAdmin = roles.includes('admin');

  // админ / менеджер / сотрудник имеют рабочий кабинет
  const canGoToWorkspace = isAdmin || isManager || isEmployee;

  // ----- Остальное -----
  const initials =
    (user.display_name || user.email || 'G')[0]?.toUpperCase() ?? 'G';

  const handleEditClick = () => {
    setDisplayNameDraft(user.display_name ?? '');
    setPhoneDraft(user.phone ?? '');
    setError(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDisplayNameDraft(user.display_name ?? '');
    setPhoneDraft(user.phone ?? '');
    setError(null);
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const body = {
        display_name: displayNameDraft.trim() || null,
        phone: phoneDraft.trim() || null,
      };

      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          data?.message || 'Не удалось сохранить изменения профиля',
        );
      }

      const data = await res.json();
      const updatedUser = data;

      setUser(updatedUser);
      setIsEditing(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Не удалось сохранить изменения');
    } finally {
      setSaving(false);
    }
  };

  // Логика перехода:
  // - админ -> /admin
  // - менеджер -> /manager
  // - сотрудник -> /employee
  const handleGoToWorkspace = () => {
    if (isAdmin) {
      navigate('/admin');      // панель администратора
    } else if (isManager) {
      navigate('/manager');    // панель менеджера
    } else if (isEmployee) {
      navigate('/employee');   // страница сотрудника
    }
  };

  return (
    <main className="profile-page">
      <div className="container profile-page__container">
        <section className="profile-card card">
          <header className="profile-card__header">
            <div className="profile-card__avatar">
              <span className="profile-card__avatar-initials">
                {initials}
              </span>
            </div>
            <div className="profile-card__heading">
              <h1 className="profile-card__title">Профиль</h1>
              <p className="profile-card__subtitle">
                Управляйте личными данными и настройками аккаунта BeanGo.
              </p>
            </div>
            <button
              type="button"
              onClick={isEditing ? handleCancel : handleEditClick}
              className="btn btn-outline btn-small profile-card__edit-btn"
            >
              {isEditing ? 'Отмена' : 'Редактировать'}
            </button>
          </header>

          <form className="profile-form" onSubmit={handleSave}>
            {/* Email (read-only) */}
            <div className="profile-form__field">
              <div className="profile-form__label-caption">Email</div>
              <div className="profile-form__value">
                {user.email ?? 'Не указан'}
              </div>
            </div>

            {/* Имя */}
            <div className="profile-form__field">
              <div className="profile-form__label-caption">Имя</div>

              {!isEditing && (
                <div className="profile-form__value">
                  {user.display_name ?? 'Не указано'}
                </div>
              )}

              {isEditing && (
                <input
                  type="text"
                  value={displayNameDraft}
                  onChange={(e) => setDisplayNameDraft(e.target.value)}
                  placeholder="Введите, как к вам обращаться"
                  className="auth-form__input"
                />
              )}
            </div>

            {/* Телефон */}
            <div className="profile-form__field">
              <div className="profile-form__label-caption">Телефон</div>

              {!isEditing && (
                <div className="profile-form__value">
                  {user.phone ?? 'Не указан'}
                </div>
              )}

              {isEditing && (
                <input
                  type="tel"
                  value={phoneDraft}
                  onChange={(e) => setPhoneDraft(e.target.value)}
                  placeholder="+7 900 123-45-67"
                  className="auth-form__input"
                />
              )}
            </div>

            {/* Роли */}
            <div className="profile-form__field">
              <div className="profile-form__label-caption">Роли</div>
              <div className="profile-form__value">{rolesLabel}</div>
            </div>

            {/* Ошибка и кнопка сохранения */}
            {isEditing && (
              <div className="profile-form__footer">
                {error && (
                  <div className="auth-message auth-message--error">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  {saving ? 'Сохранение…' : 'Сохранить'}
                </button>
              </div>
            )}
          </form>

          {/* Кнопка перехода в рабочий интерфейс по роли */}
          {canGoToWorkspace && (
            <div className="profile-card__workspace">
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleGoToWorkspace}
              >
                {isAdmin
                  ? 'Перейти в панель администратора'
                  : isManager
                  ? 'Перейти в панель менеджера'
                  : 'Перейти в рабочий кабинет'}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default ProfilePage;