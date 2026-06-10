// src/pages/AuthCallbackPage.tsx
import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { verifyMagicLink } from '../api/auth';
import { useAuth } from '../components/auth/AuthContext';

const AuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  const [message, setMessage] = useState<string>('Проверяем магическую ссылку…');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Отсутствует токен в ссылке.');
      return;
    }

    (async () => {
      try {
        const user = await verifyMagicLink(token);
        setUser(user);

        setStatus('ok');
        setMessage('Вы успешно вошли. Сейчас перенаправим…');
        setTimeout(() => navigate('/'), 1500);
      } catch (e: any) {
        setStatus('error');
        setMessage(
          e?.message || 'Ссылка недействительна, устарела или произошла ошибка.',
        );
      }
    })();
  }, [searchParams, navigate, setUser]);

  const isError = status === 'error';
  const isOk = status === 'ok';

  return (
    <main className="auth-page">
      <div className="container auth-page__container">
        <section className="auth-card">
          <h1 className="auth-card__title">Вход по ссылке</h1>
          <p className="auth-card__subtitle">
            Проверяем токен и авторизуем вас в системе.
          </p>

          <div className="auth-form">
            <div className="auth-message auth-message--success">
              {status === 'loading' && 'Проверяем ссылку…'}
              {isOk && message}
            </div>

            {isError && (
              <div className="auth-message auth-message--error">{message}</div>
            )}

            <button
              type="button"
              className="btn btn-outline auth-form__submit"
              onClick={() => navigate('/')}
            >
              На главную
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AuthCallbackPage;