// Network Status Service untuk mendeteksi status koneksi
class NetworkStatus {
  constructor() {
    this.listeners = [];
    this.isOnline = navigator.onLine;
    
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notifyListeners();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notifyListeners();
    });
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(listener => listener !== callback);
    };
  }

  notifyListeners() {
    this.listeners.forEach(listener => listener(this.isOnline));
  }

  getStatus() {
    return this.isOnline;
  }
}

export default new NetworkStatus();
