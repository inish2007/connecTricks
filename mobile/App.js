import 'react-native-url-polyfill/auto';
import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { registerRootComponent } from 'expo';
import { LoginScreen } from './src/screens/Login';
import { FeedScreen } from './src/screens/Feed';
import { ProjectDetailScreen } from './src/screens/ProjectDetail';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('Login');
  const [userRole, setUserRole] = useState('student');
  const [selectedProject, setSelectedProject] = useState(null);

  const handleSelectRole = (role) => {
    setUserRole(role);
    setCurrentScreen('Feed');
  };

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setCurrentScreen('ProjectDetail');
  };

  const handleBackToFeed = () => {
    setCurrentScreen('Feed');
  };

  const handleSuccessLock = () => {
    // Refresh project status locally
    if (selectedProject) {
      setSelectedProject({
        ...selectedProject,
        status: 'assigned',
      });
    }
    setCurrentScreen('Feed');
  };

  const handleSwitchRole = () => {
    setCurrentScreen('Login');
  };

  return (
    <View style={styles.appContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#030712" />

      {currentScreen === 'Login' && (
        <LoginScreen onSelectRole={handleSelectRole} />
      )}

      {currentScreen === 'Feed' && (
        <FeedScreen
          userRole={userRole}
          onSelectProject={handleSelectProject}
          onSwitchRole={handleSwitchRole}
        />
      )}

      {currentScreen === 'ProjectDetail' && selectedProject && (
        <ProjectDetailScreen
          project={selectedProject}
          userRole={userRole}
          onBack={handleBackToFeed}
          onSuccessLock={handleSuccessLock}
        />
      )}
    </View>
  );
}

registerRootComponent(App);

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: '#030712',
  },
});
