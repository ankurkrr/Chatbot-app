import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Keyboard } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ChatWindow } from './ChatWindow';
import { Colors, Layout } from '../../constants/design';

const { width, height } = Dimensions.get('window');

export const ChatLayout: React.FC = () => {
  const navigation = useNavigation();
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(height);

  // Handle keyboard events
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (event) => {
        setIsKeyboardOpen(true);
        setViewportHeight(height - event.endCoordinates.height);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setIsKeyboardOpen(false);
        setViewportHeight(height);
      }
    );

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  const openDrawer = () => {
    navigation.openDrawer();
  };

  const closeKeyboard = () => {
    Keyboard.dismiss();
  };

  const forceCloseKeyboard = () => {
    Keyboard.dismiss();
    setIsKeyboardOpen(false);
  };

  return (
    <View style={[styles.container, { height: viewportHeight }]}>
      <ChatWindow
        onMobileMenuToggle={openDrawer}
        onSidebarToggle={openDrawer}
        isSidebarOpen={false} // Not used in React Native drawer context
        isMobile={true} // Always true for React Native
        isMobileSidebarOpen={false} // Handled by drawer
        isKeyboardOpen={isKeyboardOpen}
        closeKeyboard={closeKeyboard}
        forceCloseKeyboard={forceCloseKeyboard}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    position: 'relative',
  },
});
