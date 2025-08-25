import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors, Typography, Spacing } from '../../constants/design';

const { width, height } = Dimensions.get('window');

interface TypingAnimationProps {
  isMobile?: boolean;
}

export const TypingAnimation: React.FC<TypingAnimationProps> = ({ isMobile = true }) => {
  const [displayText, setDisplayText] = useState('');
  const [currentPhase, setCurrentPhase] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const [showCursor, setShowCursor] = useState(true);

  // Animation sequence
  const sequence = [
    'Welcome to Sweeny',
    'What can I help with?',
    'Create personal webpage',
    'Help me pick an appropriate car for my needs',
    'Explain nostalgia to a kindergartener',
    'Design a database schema for an online merch store'
  ];

  // Randomize suggestions after the first two fixed messages
  const getRandomizedSequence = useCallback(() => {
    const fixedMessages = sequence.slice(0, 2); // "Welcome to Sweeny" and "What can I help with?"
    const suggestions = sequence.slice(2); // The suggestion messages
    
    // Shuffle suggestions
    const shuffledSuggestions = [...suggestions].sort(() => Math.random() - 0.5);
    
    return [...fixedMessages, ...shuffledSuggestions];
  }, []);

  const [animationSequence, setAnimationSequence] = useState(getRandomizedSequence());

  // Cursor blinking effect
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 530);

    return () => clearInterval(cursorInterval);
  }, []);

  // Main typing animation logic
  useEffect(() => {
    if (currentPhase >= animationSequence.length) {
      // Restart the sequence with new randomized suggestions
      setAnimationSequence(getRandomizedSequence());
      setCurrentPhase(0);
      setDisplayText('');
      setIsTyping(true);
      return;
    }

    const currentText = animationSequence[currentPhase];
    let timeoutId: NodeJS.Timeout;

    if (isTyping) {
      // Typing phase
      if (displayText.length < currentText.length) {
        timeoutId = setTimeout(() => {
          setDisplayText(currentText.slice(0, displayText.length + 1));
        }, Math.random() * 100 + 50); // 50-150ms between characters for natural feel
      } else {
        // Finished typing, pause before erasing
        timeoutId = setTimeout(() => {
          setIsTyping(false);
        }, currentPhase === 1 ? 2000 : 1500); // Longer pause after "What can I help with?"
      }
    } else {
      // Erasing phase
      if (displayText.length > 0) {
        timeoutId = setTimeout(() => {
          setDisplayText(displayText.slice(0, -1));
        }, Math.random() * 50 + 30); // 30-80ms between character deletions
      } else {
        // Finished erasing, move to next phase
        timeoutId = setTimeout(() => {
          setCurrentPhase(prev => prev + 1);
          setIsTyping(true);
        }, 300); // Brief pause before starting next message
      }
    }

    return () => clearTimeout(timeoutId);
  }, [displayText, currentPhase, isTyping, animationSequence, getRandomizedSequence]);

  return (
    <View style={[styles.container, isMobile ? styles.mobileContainer : styles.desktopContainer]}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={[styles.mainText, isMobile ? styles.mobileText : styles.desktopText]}>
            {displayText}
            <Text style={[styles.cursor, { opacity: showCursor ? 1 : 0 }]}>|</Text>
          </Text>
          
          {/* Subtle glow effect background */}
          <View style={styles.glowEffect} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  mobileContainer: {
    paddingHorizontal: Spacing.md,
    minHeight: 200,
  },
  desktopContainer: {
    paddingHorizontal: Spacing.xl,
    minHeight: 400,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: width * 0.9,
    width: '100%',
  },
  textContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  mainText: {
    fontWeight: Typography.fontWeights.bold,
    color: Colors.foreground,
    fontFamily: Typography.fontFamilies.primary,
    letterSpacing: -0.5,
    lineHeight: 1.2,
    textAlign: 'center',
  },
  mobileText: {
    fontSize: 24,
    minHeight: 30,
  },
  desktopText: {
    fontSize: 36,
    minHeight: 48,
  },
  cursor: {
    color: Colors.primary, // Purple accent color to match theme
    marginLeft: 2,
  },
  glowEffect: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.primary,
    opacity: 0.1,
    borderRadius: 50,
    transform: [{ scale: 2 }],
    zIndex: -1,
  },
});
