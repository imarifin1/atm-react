import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';

import App from './App';
import reportWebVitals from './reportWebVitals';
import store from './app/store';
import { registerSW } from 'virtual:pwa-register';

// Register Service Worker untuk offline caching
registerSW({ 
  immediate: true,
  onNeedRefresh() {
    // eslint-disable-next-line no-restricted-globals
    if (confirm('Update tersedia. Reload aplikasi?')) {
      window.location.reload();
    }
  },
  onOfflineReady() {
    console.log('App siap digunakan secara offline');
  }
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);

reportWebVitals();

