// __mocks__/react-native.ts
export const View = 'View';
export const Text = 'Text';
export const TextInput = 'TextInput';
export const TouchableOpacity = 'TouchableOpacity';
export const ActivityIndicator = 'ActivityIndicator';
export const StyleSheet = { create: (s: unknown) => s, flatten: (s: unknown) => s };
export const Platform = { OS: 'ios', select: (obj: Record<string, unknown>) => obj.ios };
