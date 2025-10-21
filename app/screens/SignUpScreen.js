import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../supabaseClient';

export default function SignUpScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSignUp = async () => {
    if (!email || !password) return Alert.alert('Please enter email and password');
    if (password.length < 6) return Alert.alert('Password must be at least 6 characters');
    if (password !== confirm) return Alert.alert('Passwords do not match');
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      // Log the full response for debugging (avoid leaking in production logs)
      if (error) {
        // eslint-disable-next-line no-console
        console.error('SignUp error', { error, data });
        // Show a more detailed alert so you can paste it when debugging
        Alert.alert('Sign up failed', error.message || JSON.stringify(error));
      } else {
        // eslint-disable-next-line no-console
        console.debug('SignUp success', data);
        Alert.alert('Sign up', 'Check your email to confirm your account. You can now sign in after confirmation.');
        navigation.navigate('Login');
      }
    } catch (e) {
      Alert.alert('Error', String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.card}>
        <View style={styles.logoContainer}>
          <Ionicons name="person-add" size={72} color="#b7cdb7" />
        </View>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Create an account to start using Pathfinder</Text>

        <View style={styles.inputGroup}>
          <Ionicons name="person" size={20} color="#7a8b7a" style={styles.inputIcon} />
          <TextInput style={styles.input} placeholder="Full name (optional)" value={fullName} onChangeText={setFullName} />
        </View>

        <View style={styles.inputGroup}>
          <Ionicons name="mail" size={20} color="#7a8b7a" style={styles.inputIcon} />
          <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        </View>

        <View style={styles.inputGroup}>
          <Ionicons name="lock-closed" size={20} color="#7a8b7a" style={styles.inputIcon} />
          <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} />
          <TouchableOpacity style={styles.eyeButton} onPress={() => setShowPassword(p => !p)}>
            <MaterialIcons name={showPassword ? 'visibility' : 'visibility-off'} size={20} color="#7a8b7a" />
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Ionicons name="lock-closed" size={20} color="#7a8b7a" style={styles.inputIcon} />
          <TextInput style={styles.input} placeholder="Confirm Password" value={confirm} onChangeText={setConfirm} secureTextEntry={!showPassword} />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSignUp} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign Up</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}> 
          <Text style={styles.linkText}>Back to Login</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#294133', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  card: { width: '100%', maxWidth: 420, backgroundColor: '#f7faf7', borderRadius: 28, paddingVertical: 28, paddingHorizontal: 22, alignItems: 'center', elevation: 6 },
  logoContainer: { backgroundColor: '#e0e3e0', borderRadius: 48, padding: 12, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: '800', color: '#294133', marginBottom: 6, textAlign: 'center' },
  subtitle: { color: '#7a8b7a', marginBottom: 14, textAlign: 'center' },
  inputGroup: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 24, marginBottom: 12, borderWidth: 1, borderColor: '#e0e3e0', width: '100%', paddingHorizontal: 12, paddingVertical: 2 },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, backgroundColor: 'transparent', paddingVertical: 10, fontSize: 16, color: '#294133' },
  eyeButton: { padding: 6 },
  button: { backgroundColor: '#294133', paddingVertical: 14, paddingHorizontal: 44, borderRadius: 32, marginTop: 8, width: '100%', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  linkText: { color: '#294133', marginTop: 12, textDecorationLine: 'underline' },
});
