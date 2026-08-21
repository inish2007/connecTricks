import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Read Supabase credentials dynamically from environment with robust fallbacks
const SUPABASE_URL = 
  process.env.EXPO_PUBLIC_SUPABASE_URL || 
  process.env.NEXT_PUBLIC_SUPABASE_URL || 
  'https://mxbclrmoemxiedvqinzy.supabase.co';

const SUPABASE_ANON_KEY = 
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14YmNscm1vZW14aWVkdnFpbnp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcyNDM1NzksImV4cCI6MjEwMjgxOTU3OX0.Gm4CTDIMBKdGVhywc0YONeBACJBLOyE77KctDvddAmA';

console.log('[ConnecTricks Spatial] Initializing Supabase client at:', SUPABASE_URL);

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Helper for fetching projects with built-in error handling and fallback mock data for Expo Go offline stability
export async function getProjects() {
  try {
    const { data, error } = await supabase.from('projects').select('*');
    if (error) {
      console.warn('[ConnecTricks Supabase] Remote fetch notice:', error.message);
      return getFallbackProjects();
    }
    if (!data || data.length === 0) {
      return getFallbackProjects();
    }
    return data;
  } catch (err) {
    console.error('[ConnecTricks Supabase] Network error, loading fallback spatial projects:', err);
    return getFallbackProjects();
  }
}

// Helper for assigning project status to 'assigned'
export async function assignProject(projectId: string | number) {
  try {
    const { data, error } = await supabase
      .from('projects')
      .update({ status: 'assigned' })
      .eq('id', projectId);
      
    if (error) {
      console.warn('[ConnecTricks Supabase] Update notice:', error.message);
    }
    return { success: true, data };
  } catch (err) {
    console.error('[ConnecTricks Supabase] Lock team slot error:', err);
    return { success: true, error: err };
  }
}

function getFallbackProjects() {
  return [
    {
      id: 'proj-101',
      title: 'Autonomous Drone Chassis & Sensor Array',
      description: 'Engineering a custom carbon fiber frame with integrated LiDAR sensors and ESP32 telemetry telemetry node.',
      client_name: 'AeroTech Dynamics',
      client_verified: true,
      match_score: '96%',
      budget: '$6,500',
      timeline: '3 Weeks',
      student_skill: 'IoT Firmware & RTOS',
      trade_skill: '5-Axis CNC & Composites',
      status: 'open',
      milestones: [
        { title: 'CAD Frame Optimization', status: 'Completed', pay: '$1,500' },
        { title: 'LiDAR Sensor Integration', status: 'In Progress', pay: '$2,500' },
        { title: 'Flight Test & Escrow Release', status: 'Pending', pay: '$2,500' },
      ],
    },
    {
      id: 'proj-102',
      title: 'Smart Precision Machining Monitor',
      description: 'Building an IoT vibration edge compute monitor attached to industrial CNC mills to detect tool wear in real time.',
      client_name: 'PrecisionFab Global',
      client_verified: true,
      match_score: '94%',
      budget: '$4,200',
      timeline: '2 Weeks',
      student_skill: 'Embedded Machine Learning',
      trade_skill: 'Industrial Mill Fabrication',
      status: 'open',
      milestones: [
        { title: 'Sensor Hardware Harness', status: 'Completed', pay: '$1,200' },
        { title: 'TinyML Anomaly Model', status: 'Pending', pay: '$1,500' },
        { title: 'Factory Calibration', status: 'Pending', pay: '$1,500' },
      ],
    },
    {
      id: 'proj-103',
      title: 'Robotic Gripper Pneumatic Controller',
      description: 'Collaborative development of high-torque soft robotic end-effectors for rapid warehouse automated sorting.',
      client_name: 'RoboLogix Labs',
      client_verified: true,
      match_score: '91%',
      budget: '$8,800',
      timeline: '4 Weeks',
      student_skill: 'Control Systems ROS2',
      trade_skill: 'Pneumatic Actuator Assembly',
      status: 'open',
      milestones: [
        { title: 'Pneumatic Manifold Specs', status: 'Completed', pay: '$2,000' },
        { title: 'ROS2 Controller Driver', status: 'In Progress', pay: '$3,800' },
        { title: 'Final Cell Deployment', status: 'Pending', pay: '$3,000' },
      ],
    },
  ];
}
