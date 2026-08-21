import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface LoginProps {
  onSelectRole: (role: 'student' | 'trades') => void;
}

export const LoginScreen: React.FC<LoginProps> = ({ onSelectRole }) => {
  const [activeBtn, setActiveBtn] = useState<'student' | 'trades' | null>(null);

  const handlePress = (role: 'student' | 'trades') => {
    setActiveBtn(role);
    setTimeout(() => {
      onSelectRole(role);
    }, 150);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#030712" />

      {/* Deep Obsidian & Void Canvas */}
      <LinearGradient
        colors={['#030712', '#0B0F19', '#030712']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Ambient Warm Sand Radial Light Accents */}
      <View style={styles.ambientGlowTop} />
      <View style={styles.ambientGlowBottom} />

      <View style={styles.contentContainer}>
        {/* Floating Liquid Glass Hero Card */}
        <View style={styles.heroGlassCard}>
          {/* Top Specular Optical Edge Lighting Layer */}
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.16)', 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.topSpecularHighlight}
          />

          {/* VisionOS Pill Header Badge */}
          <View style={styles.headerBadge}>
            <View style={styles.livePulseDot} />
            <Text style={styles.headerBadgeText}>SPATIAL COMPUTING PLATFORM</Text>
          </View>

          {/* ConnecTricks Brand Title */}
          <Text style={styles.brandTitle}>ConnecTricks</Text>

          {/* Frosted Sub-Headline */}
          <Text style={styles.subHeadline}>
            Dynamic AI Micro-Agencies for Hardware & Tech
          </Text>

          <Text style={styles.descriptionText}>
            Bridging elite student innovators with master trade fabricators to co-build next-generation hardware.
          </Text>

          {/* Role Selection Container */}
          <View style={styles.roleContainer}>
            <Text style={styles.roleSelectionLabel}>SELECT YOUR SPATIAL WORKSPACE</Text>

            {/* Button 1: Student Innovator Hub (Liquid Amber Gradient Pill) */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePress('student')}
              style={[
                styles.rolePillWrapper,
                activeBtn === 'student' && styles.rolePillPressed,
              ]}
            >
              <LinearGradient
                colors={['#F59E0B', '#D97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.amberGradientPill}
              >
                {/* Top Specular Light Rim on Amber Pill */}
                <LinearGradient
                  colors={['rgba(255,255,255,0.3)', 'transparent']}
                  style={styles.pillSpecularRim}
                />
                <Text style={styles.amberButtonText}>
                  🎓 Student Innovator Hub
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Button 2: Skilled Trade Fabricator (Smoked Obsidian Pill) */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePress('trades')}
              style={[
                styles.rolePillWrapper,
                activeBtn === 'trades' && styles.rolePillPressed,
              ]}
            >
              <View style={styles.smokedObsidianPill}>
                {/* Top Specular Light Rim on Obsidian Pill */}
                <LinearGradient
                  colors={['rgba(255,255,255,0.18)', 'transparent']}
                  style={styles.pillSpecularRim}
                />
                <Text style={styles.obsidianButtonText}>
                  ⚙️ Skilled Trade Fabricator
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Security Badge */}
        <View style={styles.footerInfo}>
          <Text style={styles.footerText}>🔒 Escrow Protected • AI Matching Engine • VisionOS Design</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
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
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  heroGlassCard: {
    width: width - 40,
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
    marginBottom: 16,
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
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subHeadline: {
    color: '#F59E0B',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
    marginBottom: 12,
  },
  descriptionText: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 28,
  },
  roleContainer: {
    marginTop: 8,
  },
  roleSelectionLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 14,
  },
  rolePillWrapper: {
    marginBottom: 14,
    borderRadius: 9999,
  },
  rolePillPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  amberGradientPill: {
    borderRadius: 9999,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  amberButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  smokedObsidianPill: {
    borderRadius: 9999,
    backgroundColor: 'rgba(30, 41, 59, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  obsidianButtonText: {
    color: '#F9FAFB',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  pillSpecularRim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 12,
  },
  footerInfo: {
    marginTop: 24,
  },
  footerText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});
