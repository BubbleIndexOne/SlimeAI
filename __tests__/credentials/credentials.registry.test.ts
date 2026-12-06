// __tests__/credentials/credentials.registry.test.ts
// Unit tests for config-driven ProviderRegistry, custom OpenAI-compatible endpoints & DirectProviderClient.

import { providerRegistry } from '../../src/features/credentials/services/ProviderRegistry';
import { directProviderClient } from '../../src/features/credentials/services/DirectProviderClient';
import { credentialResolver } from '../../src/features/credentials/services/CredentialResolver';

describe('Universal ProviderRegistry & DirectProviderClient', () => {
  it('includes deepseek in built-in providers with openai-chat protocol', () => {
    const deepseek = providerRegistry.getProvider('deepseek');
    expect(deepseek).not.toBeNull();
    expect(deepseek?.protocol).toBe('openai-chat');
    expect(deepseek?.baseUrl).toBe('https://api.deepseek.com/v1');

    const target = directProviderClient.buildDirectStreamTarget(
      'deepseek',
      'deepseek-chat',
      'Be helpful',
      [{ role: 'user', content: 'Hi' }],
      'sk-test-1234567890123',
      { temperature: 0.4 },
    );
    expect(target.url).toBe('https://api.deepseek.com/v1/chat/completions');
    expect(target.headers.Authorization).toBe('Bearer sk-test-1234567890123');
    expect(target.body.temperature).toBe(0.4);
  });

  it('registers a keyless custom OpenAI-compatible provider (e.g. Ollama) and builds stream targets', async () => {
    const created = await providerRegistry.registerCustomProvider({
      label: 'Ollama Local',
      protocol: 'openai-chat',
      baseUrl: 'http://192.168.1.50:11434/v1/',
      models: ['llama3.2', 'qwen2.5-coder'],
      requiresKey: false,
    });

    expect(created.id).toBe('ollama-local');
    expect(created.baseUrl).toBe('http://192.168.1.50:11434/v1');
    expect(created.supportsAccountVault).toBe(false);

    expect(credentialResolver.hasAnyCredential('ollama-local', [])).toBe(true);
    const cred = await credentialResolver.resolveForExecution('ollama-local', []);
    expect(cred).toEqual({ status: 'ready', mode: 'session', apiKey: '' });

    const target = directProviderClient.buildDirectStreamTarget(
      'ollama-local',
      'llama3.2',
      '',
      [{ role: 'user', content: 'Ping' }],
      '',
    );
    expect(target.url).toBe('http://192.168.1.50:11434/v1/chat/completions');
    expect(target.headers.Authorization).toBeUndefined();

    await providerRegistry.removeCustomProvider('ollama-local');
    expect(providerRegistry.getProvider('ollama-local')).toBeNull();
  });
});
