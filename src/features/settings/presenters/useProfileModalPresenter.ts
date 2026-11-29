// src/features/settings/presenters/useProfileModalPresenter.ts
// Headless presenter for the full-screen Edit Profile modal page.

import { useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthContext } from '../../../providers/AuthProvider';
import { useUpdateProfileMutation } from '../../auth/hooks/useAuthMutations';
import { triggerSuccessHaptic, triggerErrorHaptic } from '../../../shared/utils/haptics.utils';

export function useProfileModalPresenter(onCloseProp?: () => void) {
  const router = useRouter();
  const { user } = useAuthContext();
  const updateProfileMutation = useUpdateProfileMutation();
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    setDisplayName(user?.display_name ?? user?.first_name ?? '');
  }, [user]);

  const onSave = useCallback(async () => {
    try {
      await updateProfileMutation.mutateAsync({ display_name: displayName.trim() || null });
      triggerSuccessHaptic();
      if (onCloseProp) {
        onCloseProp();
      } else {
        router.back();
      }
    } catch (err) {
      triggerErrorHaptic();
      Alert.alert(
        'Could not update profile',
        err instanceof Error ? err.message : 'Please try again.',
      );
    }
  }, [displayName, updateProfileMutation, onCloseProp, router]);

  return {
    email: user?.email ?? '',
    displayName,
    isSaving: updateProfileMutation.isPending,
    onChangeDisplayName: setDisplayName,
    onSave,
  };
}
