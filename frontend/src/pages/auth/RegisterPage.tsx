import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../../context/AuthContext';
import { RegisterData } from '../../types';
import './AuthPages.css';

const schema = yup.object({
  firstName: yup
    .string()
    .min(2, 'Ad en az 2 karakter olmalı')
    .required('Ad gerekli'),
  lastName: yup
    .string()
    .min(2, 'Soyad en az 2 karakter olmalı')
    .required('Soyad gerekli'),
  email: yup
    .string()
    .email('Geçerli bir e-posta adresi girin')
    .required('E-posta adresi gerekli'),
  phone: yup
    .string()
    .matches(/^(\+90|0)?[5][0-9]{9}$/, 'Geçerli bir telefon numarası girin')
    .optional(),
  password: yup
    .string()
    .min(6, 'Şifre en az 6 karakter olmalı')
    .required('Şifre gerekli'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Şifreler eşleşmiyor')
    .required('Şifre tekrarı gerekli'),
  acceptTerms: yup
    .boolean()
    .oneOf([true], 'Kullanım şartlarını kabul etmelisiniz')
    .required(),
});

type RegisterFormData = RegisterData & {
  confirmPassword: string;
  acceptTerms: boolean;
};

const RegisterPage: React.FC = () => {
  const { register: registerUser, isAuthenticated, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<any>({
    resolver: yupResolver(schema) as any,
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const onSubmit = async (data: any) => {
    try {
      setIsLoading(true);
      const { confirmPassword, acceptTerms, ...registerData } = data;
      await registerUser(registerData);
    } catch (err) {
      // Error is handled by the auth context
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <h1>Kayıt Ol</h1>
              <p>Yeni hesap oluşturun</p>
            </div>

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
              <div className="row">
                <div className="col-6">
                  <div className="form-group">
                    <label htmlFor="firstName" className="form-label">
                      Ad
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                      placeholder="Adınız"
                      {...register('firstName')}
                    />
                    {errors.firstName && (
                      <div className="invalid-feedback">
                        {String(errors.firstName?.message)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="col-6">
                  <div className="form-group">
                    <label htmlFor="lastName" className="form-label">
                      Soyad
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                      placeholder="Soyadınız"
                      {...register('lastName')}
                    />
                    {errors.lastName && (
                      <div className="invalid-feedback">
                        {String(errors.lastName?.message)}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  E-posta Adresi
                </label>
                <input
                  type="email"
                  id="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="ornek@email.com"
                  {...register('email')}
                />
                {errors.email && (
                  <div className="invalid-feedback">
                    {String(errors.email?.message)}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Telefon Numarası (Opsiyonel)
                </label>
                <input
                  type="tel"
                  id="phone"
                  className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                  placeholder="05XX XXX XX XX"
                  {...register('phone')}
                />
                {errors.phone && (
                  <div className="invalid-feedback">
                    {String(errors.phone?.message)}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Şifre
                </label>
                <input
                  type="password"
                  id="password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Şifrenizi girin"
                  {...register('password')}
                />
                {errors.password && (
                  <div className="invalid-feedback">
                    {String(errors.password?.message)}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  Şifre Tekrarı
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                  placeholder="Şifrenizi tekrar girin"
                  {...register('confirmPassword')}
                />
                {errors.confirmPassword && (
                  <div className="invalid-feedback">
                    {String(errors.confirmPassword?.message)}
                  </div>
                )}
              </div>

              <div className="form-group">
                <div className="form-check">
                  <input
                    type="checkbox"
                    id="acceptTerms"
                    className={`form-check-input ${errors.acceptTerms ? 'is-invalid' : ''}`}
                    {...register('acceptTerms')}
                  />
                  <label htmlFor="acceptTerms" className="form-check-label">
                    <Link to="/terms" target="_blank" className="auth-link">
                      Kullanım Şartları
                    </Link>{' '}
                    ve{' '}
                    <Link to="/privacy" target="_blank" className="auth-link">
                      Gizlilik Politikası
                    </Link>
                    'nı kabul ediyorum
                  </label>
                </div>
                {errors.acceptTerms && (
                  <div className="invalid-feedback">
                    {String(errors.acceptTerms?.message)}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary btn-lg auth-submit-btn"
              >
                {isLoading ? (
                  <>
                    <span className="spinner"></span>
                    Kayıt oluşturuluyor...
                  </>
                ) : (
                  'Kayıt Ol'
                )}
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Zaten hesabınız var mı?{' '}
                <Link to="/login" className="auth-link">
                  Giriş yapın
                </Link>
              </p>
            </div>

            <div className="auth-divider">
              <span>veya</span>
            </div>

            <div className="social-login">
              <button className="btn btn-outline-secondary social-btn">
                <span className="social-icon">📘</span>
                Facebook ile Kayıt Ol
              </button>
              <button className="btn btn-outline-secondary social-btn">
                <span className="social-icon">🔍</span>
                Google ile Kayıt Ol
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

