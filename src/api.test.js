import MockAdapter from 'axios-mock-adapter';

import API from './api';

const mock = new MockAdapter(API);

beforeEach(() => {
  localStorage.clear();
  mock.reset();
  delete window.location;
  window.location = { href: '' };
  Object.defineProperty(navigator, 'onLine', { value: true, writable: true, configurable: true });
});

describe('Request interceptor', () => {
  test('injects Authorization header when token exists in localStorage', async () => {
    localStorage.setItem('auth', JSON.stringify({ token: 'test-token' }));
    mock.onGet('/test').reply((config) => {
      expect(config.headers.Authorization).toBe('Bearer test-token');
      return [200, {}];
    });

    await API.get('/test');
  });

  test('does not inject Authorization header when no token in localStorage', async () => {
    mock.onGet('/test').reply((config) => {
      expect(config.headers.Authorization).toBeUndefined();
      return [200, {}];
    });

    await API.get('/test');
  });
});

describe('Response interceptor', () => {
  test('passes through successful responses unchanged', async () => {
    mock.onGet('/test').reply(200, { data: 'ok' });

    const res = await API.get('/test');
    expect(res.data).toEqual({ data: 'ok' });
  });

  test('clears auth and redirects to / on 401 error', async () => {
    localStorage.setItem('auth', JSON.stringify({ token: 'expired' }));
    mock.onGet('/test').reply(401);

    await expect(API.get('/test')).rejects.toBeTruthy();

    expect(localStorage.getItem('auth')).toBeNull();
    expect(window.location.href).toBe('/');
  });

  test('rejects with isOffline flag when navigator is offline', async () => {
    Object.defineProperty(navigator, 'onLine', { value: false, writable: true, configurable: true });
    mock.onGet('/test').networkError();

    await expect(API.get('/test')).rejects.toMatchObject({
      isOffline: true,
      message: 'Tidak ada koneksi internet. Data akan dimuat dari cache.'
    });
  });

  test('rejects with isNetworkError flag on ERR_NETWORK when online', async () => {
    mock.onGet('/test').networkError();

    await expect(API.get('/test')).rejects.toMatchObject({
      isNetworkError: true,
      message: 'Terjadi kesalahan jaringan. Silakan coba lagi.'
    });
  });

  test('rejects with original error for other errors', async () => {
    mock.onGet('/test').reply(500, { message: 'Server error' });

    await expect(API.get('/test')).rejects.toMatchObject({
      response: expect.objectContaining({ status: 500 })
    });
  });
});
