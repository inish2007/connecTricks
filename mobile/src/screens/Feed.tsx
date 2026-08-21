import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getProjects } from '../lib/supabase';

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
  milestones?: Array<{ title: string; status: string; pay: string }>;
}

interface FeedProps {
  userRole: 'student' | 'trades';
  onSelectProject: (project: Project) => void;
  onSwitchRole: () => void;
}

export const FeedScreen: React.FC<FeedProps> = ({
  userRole,
  onSelectProject,
  onSwitchRole,
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFeedProjects = async () => {
    try {
      const data = await getProjects();
      setProjects(data);
    } catch (err) {
      console.error('Feed error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchFeedProjects();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchFeedProjects();
  };

  const renderProjectCard = ({ item }: { item: Project }) => {
    const matchScore = item.match_score || '94%';
    const budget = item.budget || '$5,000';
    const timeline = item.timeline || '2 Weeks';
    const studentSkill = item.student_skill || 'IoT Firmware';
    const tradeSkill = item.trade_skill || 'CNC Fabrication';
    const isAssigned = item.status === 'assigned';

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onSelectProject(item)}
        style={styles.cardTouchWrapper}
      >
        <View style={styles.glassCard}>
          {/* Top Specular Rim Light Layer */}
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.12)', 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.topRimGradient}
          />

          {/* Card Header Row */}
          <View style={styles.cardHeaderRow}>
            {/* Glowing AI Match Badge */}
            <View style={styles.matchBadge}>
              <Text style={styles.matchBadgeText}>✨ {matchScore} Match</Text>
            </View>

            {/* Status Pill */}
            <View style={[styles.statusPill, isAssigned && styles.statusAssignedPill]}>
              <View style={[styles.statusDot, isAssigned && styles.statusAssignedDot]} />
              <Text style={[styles.statusText, isAssigned && styles.statusAssignedText]}>
                {isAssigned ? 'LOCKED' : 'OPEN'}
              </Text>
            </View>
          </View>

          {/* Project Title */}
          <Text style={styles.projectTitle}>{item.title}</Text>

          {/* Project Description */}
          <Text style={styles.projectDescription} numberOfLines={2}>
            {item.description}
          </Text>

          {/* Dual Skill Tags (Frosted Pills) */}
          <View style={styles.skillTagsContainer}>
            <View style={styles.skillPillStudent}>
              <Text style={styles.skillPillStudentText}>🎓 {studentSkill}</Text>
            </View>
            <View style={styles.skillPillTrade}>
              <Text style={styles.skillPillTradeText}>⚙️ {tradeSkill}</Text>
            </View>
          </View>

          {/* Metadata Row */}
          <View style={styles.metaDivider} />
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>BUDGET</Text>
              <Text style={styles.metaValueBudget}>{budget}</Text>
            </View>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>TIMELINE</Text>
              <Text style={styles.metaValueText}>⏱️ {timeline}</Text>
            </View>
            <TouchableOpacity 
              onPress={() => onSelectProject(item)}
              style={styles.viewDetailCTA}
            >
              <Text style={styles.viewDetailCTAText}>Inspect ➔</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#030712" />
      <LinearGradient
        colors={['#030712', '#0B0F19', '#030712']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Floating Top App Bar */}
      <View style={styles.topAppBarWrapper}>
        <View style={styles.floatingAppBar}>
          <LinearGradient
            colors={['rgba(255,255,255,0.1)', 'transparent']}
            style={styles.pillSpecularRim}
          />
          <View style={styles.appBarTitleRow}>
            <Text style={styles.brandWordmark}>ConnecTricks</Text>
            <View style={styles.dividerDot} />
            <Text style={styles.appBarSubtitle}>Match Feed</Text>
          </View>

          {/* Realtime Live Dot Indicator */}
          <View style={styles.liveIndicatorPill}>
            <View style={styles.liveGreenDot} />
            <Text style={styles.liveIndicatorText}>AI Realtime Active</Text>
          </View>
        </View>
      </View>

      {/* Role Context Bar */}
      <View style={styles.roleSubHeader}>
        <Text style={styles.roleSubHeaderText}>
          Active Workspace:{' '}
          <Text style={styles.activeRoleHighlight}>
            {userRole === 'student' ? '🎓 Student Innovator' : '⚙️ Skilled Trade Fabricator'}
          </Text>
        </Text>
        <TouchableOpacity onPress={onSwitchRole}>
          <Text style={styles.switchRoleButtonText}>Switch Role</Text>
        </TouchableOpacity>
      </View>

      {/* Feed Main Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
          <Text style={styles.loadingText}>Initializing Spatial Match Neural Grid...</Text>
        </View>
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderProjectCard}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#F59E0B"
            />
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  topAppBarWrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  floatingAppBar: {
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
  },
  pillSpecularRim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 10,
  },
  appBarTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandWordmark: {
    color: '#F9FAFB',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  dividerDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#94A3B8',
    marginHorizontal: 8,
  },
  appBarSubtitle: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '500',
  },
  liveIndicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  liveGreenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  liveIndicatorText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
  },
  roleSubHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  roleSubHeaderText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  activeRoleHighlight: {
    color: '#F59E0B',
    fontWeight: '700',
  },
  switchRoleButtonText: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  cardTouchWrapper: {
    marginBottom: 16,
  },
  glassCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 18,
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
    height: 36,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  matchBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  matchBadgeText: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '700',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
  },
  statusAssignedPill: {
    backgroundColor: 'rgba(148, 163, 184, 0.1)',
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10B981',
    marginRight: 5,
  },
  statusAssignedDot: {
    backgroundColor: '#94A3B8',
  },
  statusText: {
    color: '#10B981',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statusAssignedText: {
    color: '#94A3B8',
  },
  projectTitle: {
    color: '#F9FAFB',
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 6,
  },
  projectDescription: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  skillTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  skillPillStudent: {
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  skillPillStudentText: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '600',
  },
  skillPillTrade: {
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.25)',
  },
  skillPillTradeText: {
    color: '#F59E0B',
    fontSize: 11,
    fontWeight: '600',
  },
  metaDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'column',
  },
  metaLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  metaValueBudget: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '700',
  },
  metaValueText: {
    color: '#F9FAFB',
    fontSize: 13,
    fontWeight: '600',
  },
  viewDetailCTA: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  viewDetailCTAText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    color: '#94A3B8',
    marginTop: 12,
    fontSize: 13,
    fontWeight: '500',
  },
});
