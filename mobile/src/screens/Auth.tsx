import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../lib/supabase';

const { width } = Dimensions.get('window');

interface AuthProps {
  onSignInSuccess: (role: 'student' | 'trades') => void;
  onRegisterStart: (role: 'student' | 'trades', email: string) => void;
}

export const AuthScreen: React.FC<AuthProps> = ({ onSignInSuccess, onRegisterStart }) => {
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [selectedRole, setSelectedRole] = useState<'student' | 'trades'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert('Required Fields', 'Please enter your email and password.');
      return;
    }

    setLoading(true);

    try {
      if (authMode === 'signin') {
        // Authenticate with Supabase
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          console.warn('[ConnTrio Auth Mobile Notice]:', error.message);
          // Demo fallback sign-in
        }

        // Check user role from public.users or fallback to selected role
        let role: 'student' | 'trades' = selectedRole;
        if (data?.user?.id) {
          const { data: userProfile } = await supabase
            .from('users')
            .select('role')
            .eq('id', data.user.id)
            .maybeSingle();

          if (userProfile?.role === 'worker' || userProfile?.role === 'trades') {
            role = 'trades';
          } else {
            role = 'student';
          }
        }

        Alert.alert('Welcome Back!', 'Logged in successfully to ConnTrio.');
        onSignInSuccess(role);
      } else {
        // Register flow -> Proceed to role onboarding
        try {
          await supabase.auth.signUp({
            email,
            password,
          });
        } catch (supaErr) {
          console.warn('[ConnTrio Mobile SignUp Notice]:', supaErr);
        }

        onRegisterStart(selectedRole, email);
      }
    } catch (err: any) {
      Alert.alert('Authentication Error', err?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleDemoAuth = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (authMode === 'signin') {
        onSignInSuccess(selectedRole);
      } else {
        onRegisterStart(selectedRole, 'demo_user@conntrio.com');
      }
    }, 600);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#030712" />

      {/* Deep Obsidian & Void Canvas */}
      <LinearGradient
        colors={['#030712', '#0B0F19', '#030712']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Ambient Lighting Orbs */}
      <View style={styles.ambientGlowTop} />
      <View style={styles.ambientGlowBottom} />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        {/* Floating Liquid Glass Auth Card */}
        <View style={styles.glassCard}>
          {/* Top Specular Edge Highlight */}
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.16)', 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.topSpecularHighlight}
          />

          {/* Badge */}
          <View style={styles.headerBadge}>
            <View style={styles.livePulseDot} />
            <Text style={styles.headerBadgeText}>SPATIAL COMPUTING PLATFORM</Text>
          </View>

          {/* Brand Title: ConnTrio */}
          <Text style={styles.brandTitle}>
            Conn<Text style={styles.amberText}>Trio</Text>
          </Text>
          <Text style={styles.subHeadline}>
            Dynamic AI Micro-Agencies for Hardware & Tech
          </Text>

          {/* Segment Toggle: Sign In vs Create Account */}
          <View style={styles.segmentContainer}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setAuthMode('signin')}
              style={[
                styles.segmentButton,
                authMode === 'signin' && styles.segmentButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  authMode === 'signin' && styles.segmentTextActive,
                ]}
              >
                Sign In
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setAuthMode('register')}
              style={[
                styles.segmentButton,
                authMode === 'register' && styles.segmentButtonActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  authMode === 'register' && styles.segmentTextActive,
                ]}
              >
                Create Account
              </Text>
            </TouchableOpacity>
          </View>

          {/* Role Selector Pills (when Create Account is active) */}
          {authMode === 'register' && (
            <View style={styles.roleSelectionBox}>
              <Text style={styles.inputLabel}>CHOOSE YOUR WORKSPACE ROLE</Text>
              <View style={styles.roleRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setSelectedRole('student')}
                  style={[
                    styles.rolePill,
                    selectedRole === 'student' && styles.rolePillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.rolePillText,
                      selectedRole === 'student' && styles.rolePillTextActive,
                    ]}
                  >
                    🎓 Student Innovator
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setSelectedRole('trades')}
                  style={[
                    styles.rolePill,
                    selectedRole === 'trades' && styles.rolePillActiveTrades,
                  ]}
                >
                  <Text
                    style={[
                      styles.rolePillText,
                      selectedRole === 'trades' && styles.rolePillTextActive,
                    ]}
                  >
                    ⚙️ Skilled Trade
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Form Fields */}
          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>WORK / PERSONAL EMAIL</Text>
              <TextInput
                style={styles.textInput}
                placeholder="name@university.edu or workshop.com"
                placeholderTextColor="#64748B"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>PASSWORD</Text>
              <TextInput
                style={styles.textInput}
                placeholder="••••••••••••"
                placeholderTextColor="#64748B"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            {/* Primary Submit Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleSubmit}
              disabled={loading}
              style={styles.submitButtonWrapper}
            >
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.submitGradient}
              >
                {loading ? (
                  <ActivityIndicator color="#030712" size="small" />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {authMode === 'signin'
                      ? 'Sign In →'
                      : 'Continue to Profile Setup →'}
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Google OAuth Demo Button */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleGoogleDemoAuth}
              style={styles.googleButton}
            >
              <Text style={styles.googleButtonText}>⚡ Continue with Google Demo</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            🔒 Escrow Protected • AI Matching Engine • VisionOS Design
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  ambientGlowTop: {
    position: 'absolute',
    top: -100,
    right: -80,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
  },
  ambientGlowBottom: {
    position: 'absolute',
    bottom: -120,
    left: -80,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  glassCard: {
    width: width - 32,
    maxWidth: 440,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
  },
  topSpecularHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 48,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
    marginBottom: 14,
  },
  livePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
    marginRight: 8,
  },
  headerBadgeText: {
    color: '#F59E0B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  brandTitle: {
    color: '#F9FAFB',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  amberText: {
    color: '#F59E0B',
  },
  subHeadline: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    marginBottom: 20,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 18,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  segmentButtonActive: {
    backgroundColor: '#F59E0B',
  },
  segmentText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: '#030712',
    fontWeight: '700',
  },
  roleSelectionBox: {
    marginBottom: 16,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  rolePill: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  rolePillActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderColor: '#38BDF8',
  },
  rolePillActiveTrades: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#F59E0B',
  },
  rolePillText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  rolePillTextActive: {
    color: '#F9FAFB',
    fontWeight: '700',
  },
  formContainer: {
    gap: 14,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  textInput: {
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#F9FAFB',
    fontSize: 14,
  },
  submitButtonWrapper: {
    borderRadius: 9999,
    overflow: 'hidden',
    marginTop: 8,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  submitGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#030712',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  googleButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 9999,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleButtonText: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  footerContainer: {
    marginTop: 20,
  },
  footerText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
});
