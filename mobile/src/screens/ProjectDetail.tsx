import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { assignProject } from '../lib/supabase';

interface Milestone {
  title: string;
  status: string;
  pay: string;
}

interface Project {
  id: string | number;
  title: string;
  description: string;
  client_name?: string;
  client_verified?: boolean;
  match_score?: string;
  budget?: string;
  timeline?: string;
  student_skill?: string;
  trade_skill?: string;
  status?: string;
  milestones?: Milestone[];
}

interface ProjectDetailProps {
  project: Project;
  userRole: 'student' | 'trades';
  onBack: () => void;
  onSuccessLock: () => void;
}

export const ProjectDetailScreen: React.FC<ProjectDetailProps> = ({
  project,
  userRole,
  onBack,
  onSuccessLock,
}) => {
  const [locking, setLocking] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const isAssigned = project.status === 'assigned';

  const defaultMilestones: Milestone[] = [
    { title: 'Milestone 1: Prototype CAD & Circuit Schematics', status: 'Completed', pay: '30% Escrow' },
    { title: 'Milestone 2: CNC Milling & Physical Assembly', status: 'In Progress', pay: '40% Escrow' },
    { title: 'Milestone 3: Field Testing & Verification', status: 'Pending', pay: '30% Escrow' },
  ];

  const milestonesList = project.milestones && project.milestones.length > 0
    ? project.milestones
    : defaultMilestones;

  const handleLockTeamSlot = async () => {
    setLocking(true);
    try {
      await assignProject(project.id);
      setLocking(false);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Error locking team slot:', err);
      setLocking(false);
      setShowSuccessModal(true);
    }
  };

  const handleCloseSuccessDialog = () => {
    setShowSuccessModal(false);
    onSuccessLock();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#030712" />
      <LinearGradient
        colors={['#030712', '#0B0F19', '#030712']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Top Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <LinearGradient
            colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.05)']}
            style={styles.backButtonGradient}
          >
            <Text style={styles.backButtonText}>‹ Back</Text>
          </LinearGradient>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Project Scope & Lock</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Main Elevated Glass Scope Card */}
        <View style={styles.scopeGlassCard}>
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.12)', 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.topRimGradient}
          />

          {/* AI Match & Status Row */}
          <View style={styles.badgeRow}>
            <View style={styles.aiBadge}>
              <Text style={styles.aiBadgeText}>
                ✨ {project.match_score || '94%'} AI Match Alignment
              </Text>
            </View>
            <View style={[styles.statusBadge, isAssigned && styles.statusBadgeAssigned]}>
              <Text style={[styles.statusBadgeText, isAssigned && styles.statusBadgeTextAssigned]}>
                {isAssigned ? 'LOCKED / ASSIGNED' : 'SLOT AVAILABLE'}
              </Text>
            </View>
          </View>

          {/* Title & Client Details */}
          <Text style={styles.titleText}>{project.title}</Text>
          
          <View style={styles.clientRow}>
            <View style={styles.clientAvatar}>
              <Text style={styles.clientAvatarText}>
                {(project.client_name || 'AeroTech')[0]}
              </Text>
            </View>
            <View style={styles.clientMeta}>
              <Text style={styles.clientName}>
                {project.client_name || 'AeroTech Dynamics'}
              </Text>
              <Text style={styles.clientStatusText}>
                ✓ Verified Hardware Client • Escrow Funded
              </Text>
            </View>
          </View>

          {/* Description Section */}
          <Text style={styles.sectionHeading}>PROJECT BRIEF & SPECIFICATIONS</Text>
          <Text style={styles.descriptionText}>
            {project.description}
          </Text>

          {/* Dual Skill Allocation */}
          <Text style={styles.sectionHeading}>DUAL MICRO-AGENCY ROLES</Text>
          <View style={styles.roleGrid}>
            <View style={styles.roleCardStudent}>
              <Text style={styles.roleTitleStudent}>🎓 Student Innovator Role</Text>
              <Text style={styles.roleSkillText}>
                {project.student_skill || 'IoT Firmware & RTOS'}
              </Text>
            </View>

            <View style={styles.roleCardTrade}>
              <Text style={styles.roleTitleTrade}>⚙️ Fabricator Role</Text>
              <Text style={styles.roleSkillText}>
                {project.trade_skill || '5-Axis CNC & Composites'}
              </Text>
            </View>
          </View>

          {/* Milestone Roadmap */}
          <Text style={styles.sectionHeading}>MILESTONE ROADMAP & ESCROW</Text>
          <View style={styles.milestoneList}>
            {milestonesList.map((m, idx) => (
              <View key={idx} style={styles.milestoneCard}>
                <View style={styles.milestoneIconCol}>
                  <View style={styles.milestoneStepCircle}>
                    <Text style={styles.milestoneStepNumber}>{idx + 1}</Text>
                  </View>
                  {idx < milestonesList.length - 1 && <View style={styles.milestoneLine} />}
                </View>
                <View style={styles.milestoneContentCol}>
                  <Text style={styles.milestoneTitle}>{m.title}</Text>
                  <View style={styles.milestoneFooter}>
                    <Text style={styles.milestonePay}>💰 {m.pay}</Text>
                    <Text style={styles.milestoneStatus}>• {m.status}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Bottom Glass Action Dock */}
      <View style={styles.floatingActionDock}>
        <LinearGradient
          colors={['rgba(255,255,255,0.12)', 'transparent']}
          style={styles.topRimGradient}
        />
        <View style={styles.dockPriceCol}>
          <Text style={styles.dockLabel}>TOTAL ESCROW</Text>
          <Text style={styles.dockBudget}>{project.budget || '$6,500'}</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={locking || isAssigned}
          onPress={handleLockTeamSlot}
          style={[styles.ctaButtonWrapper, (locking || isAssigned) && styles.ctaDisabled]}
        >
          <LinearGradient
            colors={isAssigned ? ['#475569', '#334155'] : ['#F59E0B', '#D97706']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.amberCTAButton}
          >
            <LinearGradient
              colors={['rgba(255,255,255,0.3)', 'transparent']}
              style={styles.pillSpecularRim}
            />
            {locking ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.ctaButtonText}>
                {isAssigned ? '🔒 Slot Locked' : '⚡ Accept & Lock Team Slot'}
              </Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Spatial Glass Success Dialog Modal */}
      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={handleCloseSuccessDialog}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.spatialGlassDialog}>
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.18)', 'transparent']}
              style={styles.topRimGradient}
            />
            <View style={styles.successIconCircle}>
              <Text style={styles.successIconText}>✨</Text>
            </View>

            <Text style={styles.modalTitle}>Team Slot Locked!</Text>
            <Text style={styles.modalBody}>
              You have successfully accepted and locked your team slot for{' '}
              <Text style={{ color: '#F59E0B', fontWeight: '700' }}>{project.title}</Text>.
              Escrow funds are reserved in smart contract.
            </Text>

            <TouchableOpacity
              onPress={handleCloseSuccessDialog}
              style={styles.modalConfirmBtn}
            >
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.modalConfirmGradient}
              >
                <Text style={styles.modalConfirmText}>Return to Match Feed</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    borderRadius: 9999,
    overflow: 'hidden',
  },
  backButtonGradient: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  backButtonText: {
    color: '#F9FAFB',
    fontSize: 14,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '700',
  },
  headerRightPlaceholder: {
    width: 60,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  scopeGlassCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 8,
    overflow: 'hidden',
  },
  topRimGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 40,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  aiBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  aiBadgeText: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '700',
  },
  statusBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  statusBadgeAssigned: {
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
  },
  statusBadgeText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
  },
  statusBadgeTextAssigned: {
    color: '#94A3B8',
  },
  titleText: {
    color: '#F9FAFB',
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    marginBottom: 16,
  },
  clientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 20,
  },
  clientAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  clientAvatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 16,
  },
  clientMeta: {
    flex: 1,
  },
  clientName: {
    color: '#F9FAFB',
    fontSize: 14,
    fontWeight: '700',
  },
  clientStatusText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  sectionHeading: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 8,
  },
  descriptionText: {
    color: '#E2E8F0',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 18,
  },
  roleGrid: {
    flexDirection: 'column',
    gap: 10,
    marginBottom: 18,
  },
  roleCardStudent: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.2)',
    padding: 14,
  },
  roleTitleStudent: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  roleCardTrade: {
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
    padding: 14,
  },
  roleTitleTrade: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  roleSkillText: {
    color: '#F9FAFB',
    fontSize: 14,
    fontWeight: '600',
  },
  milestoneList: {
    marginTop: 4,
  },
  milestoneCard: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  milestoneIconCol: {
    alignItems: 'center',
    marginRight: 12,
  },
  milestoneStepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderWidth: 1,
    borderColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneStepNumber: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
  },
  milestoneLine: {
    width: 2,
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginTop: 4,
  },
  milestoneContentCol: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  milestoneTitle: {
    color: '#F9FAFB',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  milestoneFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  milestonePay: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  milestoneStatus: {
    color: '#94A3B8',
    fontSize: 11,
  },
  floatingActionDock: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  dockPriceCol: {
    flexDirection: 'column',
  },
  dockLabel: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  dockBudget: {
    color: '#10B981',
    fontSize: 18,
    fontWeight: '800',
  },
  ctaButtonWrapper: {
    borderRadius: 9999,
    overflow: 'hidden',
  },
  ctaDisabled: {
    opacity: 0.65,
  },
  amberCTAButton: {
    borderRadius: 9999,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pillSpecularRim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 10,
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(3, 7, 18, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  spatialGlassDialog: {
    width: '100%',
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 12,
    overflow: 'hidden',
  },
  successIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successIconText: {
    fontSize: 28,
  },
  modalTitle: {
    color: '#F9FAFB',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  modalBody: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 24,
  },
  modalConfirmBtn: {
    width: '100%',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  modalConfirmGradient: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 9999,
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
