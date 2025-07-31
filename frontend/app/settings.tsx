import React from 'react';
import { AuthWrapper } from '../src/wrappers/AuthWrapper';
import SettingsScreen from './screens/SettingsScreen';

export default function Settings() {
  return (
    <AuthWrapper>
      <SettingsScreen />
    </AuthWrapper>
  );
}