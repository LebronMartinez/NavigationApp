import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { supabase } from '../supabaseClient';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email) return Alert.alert('Please enter your email');
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: '' });
      if (error) Alert.alert('Error', error.message);
      else {
        Alert.alert('Reset email sent', 'Check your inbox for a password reset link.');
        navigation.goBack();
      }
    } catch (e) {
      Alert.alert('Error', String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reset password</Text>
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <TouchableOpacity style={styles.button} onPress={handleReset} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Sending...' : 'Send reset email'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#f7faf7' },
  title: { fontSize: 22, fontWeight: '700', color: '#294133', marginBottom: 12 },
  input: { padding: 12, borderWidth: 1, borderColor: '#e0e3e0', borderRadius: 8, marginBottom: 12 },
  button: { backgroundColor: '#294133', padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
});
