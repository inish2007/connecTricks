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

const AVAILABLE_SKILLS = [
  'IoT Firmware',
  'FreeRTOS',
  'Embedded C++',
  'TinyML Anomaly',
  'ROS2 Robotics',
  'KiCAD PCB',
  'SolidWorks CAD',
  'Python / Edge AI',
];

interface StudentOnboardingProps {
  userEmail?: string;
  onComplete: () => void;
  onBack: () => void;
}

export const StudentOnboardingScreen: React.FC<StudentOnboardingProps> = ({
  userEmail,
  onComplete,
  onBack,
}) => {
  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('');
  const [major, setMajor] = useState('Mechatronics & Robotics');
  const [gradYear, setGradYear] = useState('2026');

  // Selected Skills
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'IoT Firmware',
    'Embedded C++',
  ]);
  const [customSkill, setCustomSkill] = useState('');

  // Projects
  const [proj1Title, setProj1Title] = useState('');
  const [proj1Desc, setProj1Desc] = useState('');
  const [proj1Link, setProj1Link] = useState('');

  const [proj2Title, setProj2Title] = useState('');
  const [proj2Desc, setProj2Desc] = useState('');

  // Target Career Role & Links
  const [targetRole, setTargetRole] = useState('Robotics Firmware Engineer');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');

  const [loading, setLoading] = useState(false);

  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const addCustomSkill = () => {
    if (customSkill.trim() && !selectedSkills.includes(customSkill.trim())) {
      setSelectedSkills([...selectedSkills, customSkill.trim()]);
      setCustomSkill('');
    }
  };

  const handleProfileSubmit = async () => {
    if (!fullName.trim()) {
      Alert.alert('Required Info', 'Please enter your Full Name.');
      return;
    }

    setLoading(true);

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUserId = sessionData?.session?.user?.id || `stud_${Date.now()}`;

      // Upsert student profile in Supabase
      const { error: dbErr } = await supabase.from('student_profiles').upsert({
        user_id: currentUserId,
        full_name: fullName,
        university: university || 'VIT Vellore',
        major: major,
        graduation_year: gradYear,
        skills: selectedSkills,
        bio: `${targetRole} passionate about hardware prototyping and embedded compute.`,
        resume_url: portfolioUrl || githubUrl || 'https://github.com/innovator',
        extracted_skills: selectedSkills,
        extracted_projects: [
          { title: proj1Title || 'Autonomous Drone Telemetry', desc: proj1Desc, link: proj1Link },
          { title: proj2Title || 'TinyML Vibration Sensor Monitor', desc: proj2Desc },
        ].filter((p) => p.title),
        updated_at: new Date().toISOString(),
      });

      if (dbErr) {
        console.warn('[Supabase student_profiles Notice]:', dbErr.message);
      }

      // Ensure user role is written to users table
      await supabase.from('users').upsert({
        id: currentUserId,
        email: userEmail || 'student@university.edu',
        role: 'student',
        proof_status: 'pending',
        updated_at: new Date().toISOString(),
      });

      Alert.alert('Profile Complete!', 'Your Student Innovator Hub is now live.');
      onComplete();
    } catch (err: any) {
      console.warn('[Onboarding Exception]:', err?.message);
      onComplete();
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#030712" />

      {/* Deep Space Background */}
      <LinearGradient
        colors={['#030712', '#0B0F19', '#030712']}
        style={StyleSheet.absoluteFillObject}
      />

      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        {/* Navigation Header */}
        <View style={styles.navBar}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backButtonText}>‹ Back</Text>
          </TouchableOpacity>
          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>STUDENT ONBOARDING</Text>
          </View>
        </View>

        {/* Spatial Glass Form Card */}
        <View style={styles.glassCard}>
          {/* Top Specular Edge Highlight */}
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.16)', 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.topSpecularHighlight}
          />

          <Text style={styles.formTitle}>🎓 Student Innovator Setup</Text>
          <Text style={styles.formSubtitle}>
            Configure your technical expertise to get matched with MSME hardware projects and CNC fabricators.
          </Text>

          {/* Section 1: Basic Info */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>1. BASIC INFORMATION</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>FULL NAME *</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Rohan Sharma"
                placeholderTextColor="#64748B"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>COLLEGE / UNIVERSITY</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. VIT Vellore / IIT Madras"
                placeholderTextColor="#64748B"
                value={university}
                onChangeText={setUniversity}
              />
            </View>

            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1.5 }]}>
                <Text style={styles.inputLabel}>DEGREE & MAJOR</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Mechatronics & Robotics"
                  placeholderTextColor="#64748B"
                  value={major}
                  onChangeText={setMajor}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>YEAR OF STUDY</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="2026"
                  placeholderTextColor="#64748B"
                  value={gradYear}
                  onChangeText={setGradYear}
                />
              </View>
            </View>
          </View>

          {/* Section 2: Technical Skills */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>2. TECHNICAL SKILLS & DOMAINS</Text>
            <View style={styles.skillChipsContainer}>
              {AVAILABLE_SKILLS.map((skill) => {
                const isSelected = selectedSkills.includes(skill);
                return (
                  <TouchableOpacity
                    key={skill}
                    onPress={() => toggleSkill(skill)}
                    style={[
                      styles.skillChip,
                      isSelected && styles.skillChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.skillChipText,
                        isSelected && styles.skillChipTextActive,
                      ]}
                    >
                      {isSelected ? '✓ ' : '+ '}
                      {skill}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.addSkillRow}>
              <TextInput
                style={[styles.textInput, { flex: 1 }]}
                placeholder="Add custom skill (e.g. STM32, KiCAD)"
                placeholderTextColor="#64748B"
                value={customSkill}
                onChangeText={setCustomSkill}
              />
              <TouchableOpacity onPress={addCustomSkill} style={styles.addSkillBtn}>
                <Text style={styles.addSkillBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Section 3: Projects & Work */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>3. HARDWARE & SOFTWARE PROJECTS</Text>

            <View style={styles.projectBox}>
              <Text style={styles.subHeading}>PROJECT 1 (PRIMARY)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Project Title (e.g. Autonomous Drone Telemetry)"
                placeholderTextColor="#64748B"
                value={proj1Title}
                onChangeText={setProj1Title}
              />
              <TextInput
                style={[styles.textInput, { marginTop: 8 }]}
                placeholder="1-line description of firmware / hardware built"
                placeholderTextColor="#64748B"
                value={proj1Desc}
                onChangeText={setProj1Desc}
              />
              <TextInput
                style={[styles.textInput, { marginTop: 8 }]}
                placeholder="GitHub or Demo Link URL"
                placeholderTextColor="#64748B"
                value={proj1Link}
                onChangeText={setProj1Link}
                autoCapitalize="none"
              />
            </View>

            <View style={[styles.projectBox, { marginTop: 12 }]}>
              <Text style={styles.subHeading}>PROJECT 2 (OPTIONAL)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Project Title (e.g. TinyML Vibration Monitor)"
                placeholderTextColor="#64748B"
                value={proj2Title}
                onChangeText={setProj2Title}
              />
              <TextInput
                style={[styles.textInput, { marginTop: 8 }]}
                placeholder="1-line description"
                placeholderTextColor="#64748B"
                value={proj2Desc}
                onChangeText={setProj2Desc}
              />
            </View>
          </View>

          {/* Section 4: Target Career Role */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>4. TARGET CAREER ROLE & SPECIALTY</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Robotics Firmware Engineer / IoT Edge Architect"
              placeholderTextColor="#64748B"
              value={targetRole}
              onChangeText={setTargetRole}
            />
          </View>

          {/* Section 5: Profile Links / Resume */}
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>5. PROFILE LINKS & PORTFOLIO</Text>
            <TextInput
              style={styles.textInput}
              placeholder="GitHub Profile URL (e.g. https://github.com/username)"
              placeholderTextColor="#64748B"
              value={githubUrl}
              onChangeText={setGithubUrl}
              autoCapitalize="none"
            />
            <TextInput
              style={[styles.textInput, { marginTop: 8 }]}
              placeholder="LinkedIn Profile URL"
              placeholderTextColor="#64748B"
              value={linkedinUrl}
              onChangeText={setLinkedinUrl}
              autoCapitalize="none"
            />
            <TextInput
              style={[styles.textInput, { marginTop: 8 }]}
              placeholder="Portfolio / Resume Doc Link"
              placeholderTextColor="#64748B"
              value={portfolioUrl}
              onChangeText={setPortfolioUrl}
              autoCapitalize="none"
            />
          </View>

          {/* Submit CTA */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleProfileSubmit}
            disabled={loading}
            style={styles.submitBtnWrapper}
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
                <Text style={styles.submitBtnText}>
                  Complete Student Profile & Launch Feed →
                </Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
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
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  navBar: {
    width: width - 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  backButtonText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  stepBadge: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  stepBadgeText: {
    color: '#38BDF8',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  glassCard: {
    width: width - 32,
    maxWidth: 500,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 22,
    overflow: 'hidden',
  },
  topSpecularHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 40,
  },
  formTitle: {
    color: '#F9FAFB',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  formSubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 20,
  },
  section: {
    marginBottom: 22,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: 16,
  },
  sectionHeading: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },
  subHeading: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 8,
  },
  inputGroup: {
    marginBottom: 12,
    gap: 5,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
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
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: '#F9FAFB',
    fontSize: 13,
  },
  skillChipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  skillChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  skillChipActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
    borderColor: '#38BDF8',
  },
  skillChipText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  skillChipTextActive: {
    color: '#F9FAFB',
    fontWeight: '700',
  },
  addSkillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  addSkillBtn: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    borderWidth: 1,
    borderColor: '#38BDF8',
    borderRadius: 14,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addSkillBtnText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
  },
  projectBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 14,
  },
  submitBtnWrapper: {
    borderRadius: 9999,
    overflow: 'hidden',
    marginTop: 10,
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
  submitBtnText: {
    color: '#030712',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
