// src/features/connectors/presenters/useConnectorSheetPresenter.ts
// Headless presenters for Postgres & Slack connector configuration pages.

import { useState, useCallback, useEffect, useRef, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import {
  useConnectorsList,
  useUpsertConnectorMutation,
  useDeleteConnectorMutation,
  useTestConnectorMutation,
} from '../hooks/useConnectorsList';
import { PostgresCredentialsSchema, SlackCredentialsSchema } from '../schemas/connectors.schemas';
import { parsePostgresConnectionUrl } from '../utils/postgresUrl.utils';
import { MODAL_UX } from '../../../shared/constants/constants';
import { ApiError } from '../../../shared/domain/ApiError';
import { triggerLightHaptic, triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export function usePostgresSheetPresenter(hasExistingProp?: boolean, onCloseProp?: () => void) {
  const router = useRouter();
  const portRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const databaseRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const userRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const [host, setHost] = useState('');
  const [port, setPort] = useState(String(MODAL_UX.POSTGRES_DEFAULT_PORT));
  const [database, setDatabase] = useState('');
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [ssl, setSsl] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { connectors } = useConnectorsList();
  const existing = connectors.find((c) => c.connector_type === 'postgres');
  const hasExisting = hasExistingProp ?? Boolean(existing);

  const upsertMutation = useUpsertConnectorMutation();
  const deleteMutation = useDeleteConnectorMutation();
  const testMutation = useTestConnectorMutation();
  const isBusy = upsertMutation.isPending || deleteMutation.isPending || testMutation.isPending;

  const closeModal = useCallback(() => {
    if (onCloseProp) {
      onCloseProp();
      return;
    }
    router.back();
  }, [onCloseProp, router]);

  const buildPayload = useCallback(() => {
    return PostgresCredentialsSchema.safeParse({
      host: host.trim(),
      port: Number(port) || MODAL_UX.POSTGRES_DEFAULT_PORT,
      database: database.trim(),
      user: user.trim(),
      password,
      ssl,
    });
  }, [host, port, database, user, password, ssl]);

  const onSmartPasteUrl = useCallback(async () => {
    triggerLightHaptic();
    const clip = await Clipboard.getStringAsync();
    const parsed = parsePostgresConnectionUrl(clip ?? '');
    if (!parsed) {
      setFeedback({ type: 'error', text: 'Clipboard does not contain a valid postgresql:// URL.' });
      return;
    }
    setHost(parsed.host);
    setPort(parsed.port);
    setDatabase(parsed.database);
    setUser(parsed.user);
    setPassword(parsed.password);
    setSsl(parsed.ssl);
    setFeedback({ type: 'success', text: 'Connection URL parsed into fields below.' });
  }, []);

  const onTest = useCallback(async () => {
    setFeedback(null);
    const parsed = buildPayload();
    try {
      const res = await testMutation.mutateAsync({
        type: 'postgres',
        credentials: parsed.success ? parsed.data : undefined,
      });
      triggerSuccessHaptic();
      setFeedback({ type: 'success', text: res.message });
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({ type: 'error', text: err instanceof ApiError ? err.message : 'Test failed.' });
    }
  }, [buildPayload, testMutation]);

  const onSave = useCallback(async () => {
    setFeedback(null);
    const parsed = buildPayload();
    if (!parsed.success) {
      setFeedback({ type: 'error', text: parsed.error.issues[0]?.message ?? 'Invalid Postgres config' });
      return;
    }
    try {
      await upsertMutation.mutateAsync({ type: 'postgres', credentials: parsed.data, verify: true });
      triggerSuccessHaptic();
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({ type: 'error', text: err instanceof ApiError ? err.message : 'Save failed.' });
    }
  }, [buildPayload, upsertMutation, closeModal]);

  const onDelete = useCallback(async () => {
    try {
      await deleteMutation.mutateAsync('postgres');
      triggerSuccessHaptic();
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({ type: 'error', text: err instanceof ApiError ? err.message : 'Delete failed.' });
    }
  }, [deleteMutation, closeModal]);

  return {
    host, port, database, user, password, ssl, showPassword, feedback, isBusy, hasExisting,
    preview: existing?.preview ?? null,
    portRef, databaseRef, userRef, passwordRef,
    onFocusPort: () => portRef.current?.focus(),
    onFocusDatabase: () => databaseRef.current?.focus(),
    onFocusUser: () => userRef.current?.focus(),
    onFocusPassword: () => passwordRef.current?.focus(),
    onHostChange: setHost,
    onPortChange: setPort,
    onDatabaseChange: setDatabase,
    onUserChange: setUser,
    onPasswordChange: setPassword,
    onToggleSsl: () => setSsl((s) => !s),
    onToggleShowPassword: () => setShowPassword((s) => !s),
    onSmartPasteUrl,
    onTest,
    onSave,
    onDelete,
  };
}

export function useSlackSheetPresenter(hasExistingProp?: boolean, onCloseProp?: () => void) {
  const router = useRouter();
  const signingSecretRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const [botToken, setBotToken] = useState('');
  const [signingSecret, setSigningSecret] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { connectors } = useConnectorsList();
  const existing = connectors.find((c) => c.connector_type === 'slack');
  const hasExisting = hasExistingProp ?? Boolean(existing);

  const upsertMutation = useUpsertConnectorMutation();
  const deleteMutation = useDeleteConnectorMutation();
  const testMutation = useTestConnectorMutation();

  useEffect(() => {
    setFeedback(null);
  }, [hasExisting]);

  const closeModal = useCallback(() => {
    if (onCloseProp) {
      onCloseProp();
      return;
    }
    router.back();
  }, [onCloseProp, router]);

  const isBusy = upsertMutation.isPending || deleteMutation.isPending || testMutation.isPending;

  const onSmartPasteToken = useCallback(async () => {
    triggerLightHaptic();
    const clip = await Clipboard.getStringAsync();
    if (clip?.trim()) setBotToken(clip.trim());
  }, []);

  const onTest = useCallback(async () => {
    setFeedback(null);
    const parsed = SlackCredentialsSchema.safeParse({
      botToken: botToken.trim(),
      signingSecret: signingSecret.trim() || undefined,
    });
    try {
      const res = await testMutation.mutateAsync({
        type: 'slack',
        credentials: parsed.success ? parsed.data : undefined,
      });
      triggerSuccessHaptic();
      setFeedback({ type: 'success', text: res.message });
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({ type: 'error', text: err instanceof ApiError ? err.message : 'Test failed.' });
    }
  }, [botToken, signingSecret, testMutation]);

  const onSave = useCallback(async () => {
    setFeedback(null);
    const parsed = SlackCredentialsSchema.safeParse({
      botToken: botToken.trim(),
      signingSecret: signingSecret.trim() || undefined,
    });
    if (!parsed.success) {
      setFeedback({ type: 'error', text: parsed.error.issues[0]?.message ?? 'Invalid Slack token' });
      return;
    }
    try {
      await upsertMutation.mutateAsync({ type: 'slack', credentials: parsed.data, verify: true });
      triggerSuccessHaptic();
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({ type: 'error', text: err instanceof ApiError ? err.message : 'Save failed.' });
    }
  }, [botToken, signingSecret, upsertMutation, closeModal]);

  const onDelete = useCallback(async () => {
    try {
      await deleteMutation.mutateAsync('slack');
      triggerSuccessHaptic();
      closeModal();
    } catch (err) {
      triggerErrorHaptic();
      setFeedback({ type: 'error', text: err instanceof ApiError ? err.message : 'Delete failed.' });
    }
  }, [deleteMutation, closeModal]);

  return {
    botToken, signingSecret, showToken, feedback, isBusy, hasExisting,
    preview: existing?.preview ?? null,
    signingSecretRef,
    onFocusSigningSecret: () => signingSecretRef.current?.focus(),
    onBotTokenChange: setBotToken,
    onSigningSecretChange: setSigningSecret,
    onToggleShowToken: () => setShowToken((s) => !s),
    onSmartPasteToken,
    onTest,
    onSave,
    onDelete,
  };
}
