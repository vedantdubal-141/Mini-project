import React from 'react';
import {
  View,
  Image,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useIssues } from '../context/IssueContext';

export default function LoadingOverlay() {
  const { loading } = useIssues();
  if (!loading) return null;

  return (
    <View style={styles.container}>
      <Image source={require('../assets/images/icon.png')} style={styles.logo} />
      <ActivityIndicator size="large" color="#111111" style={styles.spinner} />
      <Text style={styles.text}>Loading your ledger</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  logo: {
    width: 120,
    height: 120,
  },
  spinner: {
    marginTop: 24,
  },
  text: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: '700',
    color: '#333333',
  },
});
