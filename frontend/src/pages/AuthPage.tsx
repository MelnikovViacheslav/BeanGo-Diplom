// src/pages/AuthPage.tsx
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';
import { requestMagicLink, verifyMagicLink } from '../api/auth';

type Mode = 'request' | 'verify';

const AuthPage = () => {
  const [mode, setMode] = useState<Mode>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const urlToken = searchParams.get('token');

  // авто-верификация по ссылке
  useEffect(() => {
    if (!urlToken) return;

    (async () => {
      setError(null);
      setStatus('Проверяем ссылку из письма…');
      setLoading(true);
      setMode('verify');

      try {
        const user = await verifyMagicLink(urlToken);
        setUser(user);
        setStatus('Вы успешно вошли. Перенаправляем в профиль…');
        navigate('/profile');
      } catch (err: any) {
        console.error(err);
        setError(err?.message || 'Не удалось подтвердить ссылку.');
        setStatus(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [urlToken, setUser, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);
    setLoading(true);

    try {
      if (mode === 'request') {
        await requestMagicLink(email);
        setStatus('Мы отправили ссылку для входа на ваш email.');
        setMode('verify');
      } else {
        const finalToken = token || urlToken || '';
        if (!finalToken) {
          setError('Введите код или воспользуйтесь ссылкой из письма.');
          return;
        }
        const user = await verifyMagicLink(finalToken);
        setUser(user);
        setStatus('Добро пожаловать в BeanGo!');
        navigate('/profile');
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Не удалось выполнить запрос. Проверьте подключение.');
    } finally {
      setLoading(false);
    }
  };

  const handleTabClick = (nextMode: Mode) => {
    setError(null);
    setStatus(null);
    setMode(nextMode);
  };

  return (
    <main className="auth-page">
      <div className="container auth-page__container">
        <section className="auth-card">
          <h1 className="auth-card__title">Ваш BeanGo аккаунт</h1>
          <p className="auth-card__subtitle">
            Войдите по ссылке из письма или введите код из параметра token.
          </p>

          {/* переключатель режимов */}
          <div className="auth-tabs">
            <button
              type="button"
              onClick={() => handleTabClick('request')}
              className={
                'auth-tabs__tab' +
                (mode === 'request' ? ' auth-tabs__tab--active' : '')
              }
            >
              Получить ссылку
            </button>
            <button
              type="button"
              onClick={() => handleTabClick('verify')}
              className={
                'auth-tabs__tab' +
                (mode === 'verify' ? ' auth-tabs__tab--active' : '')
              }
            >
              Ввести код
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'request' && (
              <label className="auth-form__field">
                <span className="auth-form__label">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="auth-form__input"
                />
              </label>
            )}

            {mode === 'verify' && (
              <label className="auth-form__field">
                <span className="auth-form__label">Код / токен</span>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Вставьте код или параметр token из ссылки"
                  className="auth-form__input"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary auth-form__submit"
            >
              {loading
                ? 'Загрузка…'
                : mode === 'request'
                ? 'Отправить ссылку'
                : 'Подтвердить вход'}
            </button>
          </form>

          {error && (
            <div className="auth-message auth-message--error">
              {error}
            </div>
          )}

          {status && !error && (
            <div className="auth-message auth-message--success">
              {status}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default AuthPage;