import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BrutalCard from '../components/BrutalCard';
import BrutalButton from '../components/BrutalButton';
import { BrutalTheme } from '../constants/brutalTheme';
import { useProfile } from '../context/ProfileContext';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, updateProfile } = useProfile();
  const [draft, setDraft] = useState(profile);
  const isWeb = Platform.OS === 'web';
  const insets = useSafeAreaInsets();

  useEffect(() => { setDraft(profile); }, [profile]);

  const fields = [
    { key: 'fullName', label: 'Full name' },
    { key: 'unit', label: 'Unit / apartment' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'moveInDate', label: 'Move-in date' },
    { key: 'leaseEnd', label: 'Lease end date' },
    { key: 'emergencyName', label: 'Emergency contact' },
    { key: 'emergencyPhone', label: 'Emergency phone' },
    { key: 'propertyManager', label: 'Property manager' },
    { key: 'gateCode', label: 'Gate / access code' },
  ];

  const save = () => {
    updateProfile(draft);
    router.back();
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <BrutalButton variant="white" size="sm" onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={16} color="#000" style={{ marginRight: 4 }} />
          <Text style={{ fontWeight: '800', fontSize: 13 }}>Back</Text>
        </BrutalButton>
        <Text style={styles.heading}>Tenant Profile</Text>
        <Text style={styles.subheading}>
          Contact and tenancy details used across your case ledger.
        </Text>
      </View>

      <BrutalCard style={styles.card}>
        {fields.map((field) => (
          <View key={field.key} style={styles.fieldGroup}>
            <Text style={styles.label}>{field.label}</Text>
            <TextInput
              style={styles.input}
              value={draft[field.key] || ''}
              onChangeText={(value) =>
                setDraft((prev) => ({ ...prev, [field.key]: value }))
              }
              autoCapitalize={field.key === 'email' ? 'none' : 'sentences'}
              keyboardType={
                field.key === 'phone' || field.key === 'emergencyPhone'
                  ? 'phone-pad'
                  : 'default'
              }
            />
          </View>
        ))}
      </BrutalCard>

      <BrutalButton
        variant="yellow"
        size="lg"
        tilted
        style={styles.saveButton}
        onPress={save}
      >
        <Text style={{ fontWeight: '900', fontSize: 16 }}>Save Profile</Text>
      </BrutalButton>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BrutalTheme.colors.canvas,
  },
  content: {
    padding: 20,
    paddingBottom: 48,
  },
  header: {
    marginBottom: 18,
    alignItems: 'flex-start',
  },
  heading: {
    marginTop: 16,
    fontSize: 28,
    fontWeight: '900',
    color: '#000000',
  },
  subheading: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(0,0,0,0.6)',
  },
  card: {
    marginBottom: 16,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
    fontSize: 12,
    fontWeight: '800',
    color: '#000000',
  },
  input: {
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    ...Platform.select({
      web: { outlineStyle: 'none' },
    }),
  },
  saveButton: {
    alignSelf: 'stretch',
  },
});
