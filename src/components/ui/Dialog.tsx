import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStill } from '../../hooks/useStill';
import { SoftCard } from './SoftCard';
import { UiText } from './UiText';

interface Props {
  title: string;
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

// Fenêtre posée sur la page. Toucher à côté la referme.
export function Dialog({ title, visible, onClose, children }: Props) {
  const { c } = useBerryStyle();
  const still = useStill();
  return (
    <Modal visible={visible} transparent animationType={still ? 'none' : 'fade'} onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={onClose} accessible={false} tabIndex={-1} />
        <SoftCard style={styles.card}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <UiText variant="title" style={{ textAlign: 'center', color: c.ink }}>{title}</UiText>
            {children}
          </ScrollView>
        </SoftCard>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  backdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(70, 21, 28, 0.38)' },
  card: { width: '100%', maxWidth: 420, maxHeight: '92%', borderRadius: 32, paddingVertical: 0, paddingHorizontal: 0 },
  content: { padding: 20, gap: 12 },
});
