import { MaterialIcons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  buildCustomInstitution,
  DEFAULT_INSTITUTION_OPTIONS,
} from '../constants/institutions';
import { brand, colors, radius, sizes, spacing } from '../theme';
import type { InstitutionOption } from '../types';
import { AppInput } from './AppInput';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

export interface InstitutionPickerProps {
  label?: string;
  placeholder?: string;
  helperText?: string;
  value: InstitutionOption | null;
  options?: InstitutionOption[];
  error?: string;
  disabled?: boolean;
  onSelect: (institution: InstitutionOption) => void;
}

function normalizeText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function InstitutionPicker({
  label = 'Institución educativa',
  placeholder = brand.institutionPlaceholder,
  helperText = brand.institutionHelper,
  value,
  options = DEFAULT_INSTITUTION_OPTIONS,
  error,
  disabled = false,
  onSelect,
}: InstitutionPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [query, setQuery] = useState('');

  const normalizedQuery = normalizeText(query);

  const filteredOptions = useMemo(() => {
    if (!normalizedQuery) {
      return options;
    }

    return options.filter((item) => {
      const target = normalizeText(`${item.name} ${item.level ?? ''} ${item.shortName ?? ''}`);
      return target.includes(normalizedQuery);
    });
  }, [options, normalizedQuery]);

  const hasExactMatch = useMemo(() => {
    if (!normalizedQuery) {
      return true;
    }
    return options.some((item) => normalizeText(item.name) === normalizedQuery);
  }, [options, normalizedQuery]);

  const canUseCustom = query.trim().length >= 3 && !hasExactMatch;

  const handleOpen = () => {
    if (disabled) {
      return;
    }
    setQuery('');
    setModalVisible(true);
  };

  const handleClose = () => {
    setModalVisible(false);
    setQuery('');
  };

  const handleSelectOption = (option: InstitutionOption) => {
    onSelect(option);
    handleClose();
  };

  const handleSelectCustom = () => {
    const custom = buildCustomInstitution(query);
    onSelect(custom);
    handleClose();
  };

  const borderColor = error ? colors.error : colors.outlineVariant;

  return (
    <View style={styles.container}>
      <AppText variant="labelMd" color="onSurface">
        {label}
      </AppText>

      <Pressable
        onPress={handleOpen}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={
          value ? `${label}: ${value.name}. Toca para cambiar.` : `${label}. ${placeholder}`
        }
        style={({ pressed }) => [
          styles.trigger,
          {
            borderColor: pressed && !disabled ? colors.primary : borderColor,
            borderWidth: error || pressed ? 1.5 : 1,
          },
          disabled && styles.disabled,
        ]}
      >
        <MaterialIcons
          name="search"
          size={20}
          color={error ? colors.error : colors.outline}
        />
        <AppText
          variant="bodyLg"
          color={value ? 'onSurface' : 'outline'}
          numberOfLines={1}
          style={styles.triggerText}
        >
          {value ? value.name : placeholder}
        </AppText>
        <MaterialIcons name="expand-more" size={22} color={colors.outline} />
      </Pressable>

      {error ? (
        <AppText variant="bodySm" color="error">
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="bodySm" color="onSurfaceVariant">
          {helperText}
        </AppText>
      ) : null}

      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={handleClose}
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalSafeArea} edges={['top', 'bottom']}>
          <KeyboardAvoidingView
            style={styles.modalContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderTitles}>
                <AppText variant="headlineMd" color="onSurface">
                  Selecciona tu institución
                </AppText>
                <AppText variant="bodySm" color="onSurfaceVariant">
                  Busca un plantel o escribe el nombre de tu escuela o campus.
                </AppText>
              </View>
              <IconButton
                icon="close"
                onPress={handleClose}
                accessibilityLabel="Cerrar selector de institución"
              />
            </View>

            <View style={styles.searchSection}>
              <AppInput
                label="Buscar institución"
                placeholder="Ej. Preparatoria, facultad o nombre del plantel"
                value={query}
                onChangeText={setQuery}
                leftIcon="search"
                rightIcon={query ? 'close' : undefined}
                onRightIconPress={query ? () => setQuery('') : undefined}
                rightIconAccessibilityLabel="Limpiar búsqueda"
                autoFocus
                returnKeyType="search"
              />
            </View>

            <FlatList
              data={filteredOptions}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.listContent}
              ListHeaderComponent={
                canUseCustom ? (
                  <Pressable
                    onPress={handleSelectCustom}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.customOption,
                      pressed && styles.optionPressed,
                    ]}
                  >
                    <View style={styles.customIconBox}>
                      <MaterialIcons name="add" size={20} color={colors.onPrimary} />
                    </View>
                    <View style={styles.optionTextGroup}>
                      <AppText variant="labelLg" color="primary">
                        Usar «{query.trim()}»
                      </AppText>
                      <AppText variant="bodySm" color="onSurfaceVariant">
                        Registrar esta institución educativa
                      </AppText>
                    </View>
                  </Pressable>
                ) : undefined
              }
              renderItem={({ item }) => {
                const isSelected = value?.id === item.id || value?.name === item.name;
                return (
                  <Pressable
                    onPress={() => handleSelectOption(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={({ pressed }) => [
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                      pressed && styles.optionPressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.optionIconBox,
                        isSelected && styles.optionIconBoxSelected,
                      ]}
                    >
                      <MaterialIcons
                        name="apartment"
                        size={20}
                        color={isSelected ? colors.onPrimary : colors.primary}
                      />
                    </View>
                    <View style={styles.optionTextGroup}>
                      <AppText variant="titleMd" color="onSurface">
                        {item.name}
                      </AppText>
                      {item.level ? (
                        <AppText variant="bodySm" color="onSurfaceVariant">
                          {item.level}
                        </AppText>
                      ) : null}
                    </View>
                    {isSelected ? (
                      <MaterialIcons name="check" size={20} color={colors.primary} />
                    ) : null}
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                !canUseCustom ? (
                  <View style={styles.emptyList}>
                    <AppText variant="bodyMd" color="onSurfaceVariant" align="center">
                      Escribe al menos 3 caracteres para buscar o registrar tu institución.
                    </AppText>
                  </View>
                ) : undefined
              }
            />
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  trigger: {
    minHeight: sizes.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceContainerLowest,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 10,
  },
  triggerText: {
    flex: 1,
  },
  disabled: {
    opacity: 0.55,
  },
  modalSafeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterMd,
    backgroundColor: colors.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  modalHeaderTitles: {
    flex: 1,
    gap: 2,
  },
  searchSection: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.gutterSm,
  },
  listContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterSm,
    gap: spacing.gutterSm,
  },
  optionRow: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    padding: spacing.gutterMd,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  optionRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceContainerLow,
  },
  optionPressed: {
    opacity: 0.85,
  },
  optionIconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconBoxSelected: {
    backgroundColor: colors.primary,
  },
  customOption: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    padding: spacing.gutterMd,
    borderRadius: radius.lg,
    backgroundColor: colors.secondaryContainer,
    borderWidth: 1,
    borderColor: colors.primary,
    marginBottom: spacing.gutterSm,
  },
  customIconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTextGroup: {
    flex: 1,
    gap: 2,
  },
  emptyList: {
    paddingVertical: spacing.gutterXl,
    paddingHorizontal: spacing.gutterLg,
  },
});
