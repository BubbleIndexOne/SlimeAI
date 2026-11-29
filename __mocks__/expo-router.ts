// __mocks__/expo-router.ts
export const useRouter = jest.fn(() => ({
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
}));
export const useLocalSearchParams = jest.fn(() => ({}));
export const Link = 'a';
export const Stack = { Screen: 'div' };
export const Tabs = { Screen: 'div' };
export const Slot = 'div';
