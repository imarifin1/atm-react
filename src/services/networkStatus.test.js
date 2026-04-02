import NetworkStatus from './networkStatus';

beforeEach(() => {
  // Clear all listeners before each test
  NetworkStatus.listeners = [];
});

describe('NetworkStatus', () => {
  test('constructor initializes listeners array', () => {
    expect(NetworkStatus.listeners).toBeDefined();
    expect(Array.isArray(NetworkStatus.listeners)).toBe(true);
  });

  test('constructor sets isOnline from navigator.onLine', () => {
    expect(NetworkStatus.isOnline).toBe(navigator.onLine);
  });

  test('subscribe adds callback to listeners and returns unsubscribe function', () => {
    const callback = jest.fn();
    const initialLength = NetworkStatus.listeners.length;
    
    const unsubscribe = NetworkStatus.subscribe(callback);

    expect(NetworkStatus.listeners.length).toBe(initialLength + 1);
    expect(NetworkStatus.listeners).toContain(callback);
    expect(typeof unsubscribe).toBe('function');
  });

  test('unsubscribe function removes callback from listeners', () => {
    const callback = jest.fn();
    const unsubscribe = NetworkStatus.subscribe(callback);
    const lengthAfterSubscribe = NetworkStatus.listeners.length;

    unsubscribe();

    expect(NetworkStatus.listeners.length).toBe(lengthAfterSubscribe - 1);
    expect(NetworkStatus.listeners).not.toContain(callback);
  });

  test('notifyListeners calls all callbacks with isOnline status', () => {
    const callback1 = jest.fn();
    const callback2 = jest.fn();
    
    NetworkStatus.subscribe(callback1);
    NetworkStatus.subscribe(callback2);
    NetworkStatus.isOnline = true;

    NetworkStatus.notifyListeners();

    expect(callback1).toHaveBeenCalledWith(true);
    expect(callback2).toHaveBeenCalledWith(true);
  });

  test('notifyListeners calls callbacks with false when offline', () => {
    const callback = jest.fn();
    
    NetworkStatus.subscribe(callback);
    NetworkStatus.isOnline = false;

    NetworkStatus.notifyListeners();

    expect(callback).toHaveBeenCalledWith(false);
  });

  test('getStatus returns current isOnline status', () => {
    NetworkStatus.isOnline = true;
    expect(NetworkStatus.getStatus()).toBe(true);

    NetworkStatus.isOnline = false;
    expect(NetworkStatus.getStatus()).toBe(false);
  });

  test('notifies listeners when online event is dispatched', () => {
    const callback = jest.fn();
    NetworkStatus.subscribe(callback);
    NetworkStatus.isOnline = false;

    window.dispatchEvent(new Event('online'));

    expect(NetworkStatus.isOnline).toBe(true);
    expect(callback).toHaveBeenCalledWith(true);
  });

  test('notifies listeners when offline event is dispatched', () => {
    const callback = jest.fn();
    NetworkStatus.subscribe(callback);
    NetworkStatus.isOnline = true;

    window.dispatchEvent(new Event('offline'));

    expect(NetworkStatus.isOnline).toBe(false);
    expect(callback).toHaveBeenCalledWith(false);
  });

  test('multiple subscribers receive all notifications', () => {
    const callback1 = jest.fn();
    const callback2 = jest.fn();
    const callback3 = jest.fn();

    NetworkStatus.subscribe(callback1);
    NetworkStatus.subscribe(callback2);
    NetworkStatus.subscribe(callback3);
    NetworkStatus.isOnline = true;

    NetworkStatus.notifyListeners();

    expect(callback1).toHaveBeenCalledWith(true);
    expect(callback2).toHaveBeenCalledWith(true);
    expect(callback3).toHaveBeenCalledWith(true);
  });
});
