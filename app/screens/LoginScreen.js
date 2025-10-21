import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../supabaseClient';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }) {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);


  const { signInAsGuest } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing credentials', 'Please enter email and password');
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        // For common errors show friendly message
        Alert.alert('Login failed', error.message || 'Unable to sign in');
      } else if (data?.user) {
        // Successful login - auth state listener will switch stacks, no direct navigate here
        return;
      } else {
        Alert.alert('Login', 'Unexpected response from authentication');
      }
    } catch (err) {
      Alert.alert('Error', String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <View style={styles.logoContainer}>
          <Ionicons name="person-circle" size={90} color="#b7cdb7" />
        </View>
        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to continue to Pathfinder</Text>
        <View style={styles.inputGroup}>
          <Ionicons name="mail" size={22} color="#7a8b7a" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#888"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>
        <View style={styles.inputGroup}>
          <Ionicons name="lock-closed" size={22} color="#7a8b7a" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#888"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity
            style={styles.eyeButton}
            onPress={() => setShowPassword((prev) => !prev)}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <MaterialIcons
              name={showPassword ? 'visibility' : 'visibility-off'}
              size={22}
              color="#7a8b7a"
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.forgotButton} onPress={() => navigation.navigate('ForgotPassword')}> 
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginText}>Login</Text>
          )}
        </TouchableOpacity>
        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.divider} />
        </View>
        <TouchableOpacity style={styles.signUpLink} onPress={() => navigation.navigate('SignUp')}>
          <Text style={styles.signUpText}>Don't have an account? Create one</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.guestButton}
          onPress={() => {
            Alert.alert('Continue as Guest', 'You will be signed in as a guest and some features may be restricted. Continue?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Continue', onPress: () => signInAsGuest() },
            ]);
          }}
        >
          <Ionicons name="person" size={20} color="#294133" style={{ marginRight: 8 }} />
          <Text style={styles.guestText}>Continue as Guest</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#294133',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  card: {
    width: '100%',
    maxWidth: 370,
    backgroundColor: '#f7faf7',
    borderRadius: 32,
    paddingVertical: 36,
    paddingHorizontal: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  logoContainer: {
    backgroundColor: '#e0e3e0',
    borderRadius: 60,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // logo: {
  //   width: 80,
  //   height: 80,
  //   borderRadius: 40,
  // },
  title: {
    fontSize: 30,
    color: '#294133',
    fontWeight: 'bold',
    marginBottom: 6,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#7a8b7a',
    marginBottom: 28,
    textAlign: 'center',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e3e0',
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  inputIcon: {
    marginRight: 6,
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    borderRadius: 24,
    paddingHorizontal: 8,
    paddingVertical: 12,
    fontSize: 16,
    color: '#294133',
  },
  eyeButton: {
    padding: 4,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: 18,
  },
  forgotText: {
    color: '#7a8b7a',
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  loginButton: {
    backgroundColor: '#294133',
    paddingVertical: 16,
    paddingHorizontal: 64,
    borderRadius: 32,
    marginBottom: 22,
    elevation: 2,
    width: '100%',
    alignItems: 'center',
  },
  loginText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 10,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#e0e3e0',
  },
  orText: {
    marginHorizontal: 10,
    color: '#7a8b7a',
    fontWeight: 'bold',
    fontSize: 14,
  },
  guestButton: {
    backgroundColor: '#e0e3e0',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 32,
    elevation: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginTop: 2,
  },
  guestText: {
    color: '#294133',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  signUpLink: {
    marginTop: 10,
  },
  signUpText: {
    color: '#294133',
    textDecorationLine: 'underline',
  },
});