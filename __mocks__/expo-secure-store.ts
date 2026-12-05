// __mocks__/expo-secure-store.ts
export const WHEN_UNLOCKED_THIS_DEVICE_ONLY = 6;
export const getItemAsync = jest.fn();
export const setItemAsync = jest.fn();
export const deleteItemAsync = jest.fn();
export const canUseBiometricAuthentication = jest.fn(() => true);
