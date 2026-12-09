import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import styles from '@/styles/picker-field.styles';
import { formatDate, formatTime } from '@/utils/datetime';

export type PickerFieldProps = {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  mode: 'date' | 'time';
  value: Date;
  onChange: (value: Date) => void;
};

/** Native date/time field: tap to open the OS picker, no typing. */
export function PickerField({ label, icon, mode, value, onChange }: PickerFieldProps) {
  const [visible, setVisible] = useState(false);
  const display = mode === 'date' ? formatDate(value) : formatTime(value);

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') {
      setVisible(false);
    }
    if (!selected || event.type === 'dismissed') {
      return;
    }
    onChange(selected);
  }

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${display}`}
        onPress={() => setVisible(true)}
        style={({ pressed }) => [styles.box, pressed && styles.boxPressed]}>
        <Feather name={icon} size={18} color={Colors.textMuted} />
        <Text style={styles.value}>{display}</Text>
        <Feather name="chevron-down" size={18} color={Colors.textMuted} />
      </Pressable>

      {visible && Platform.OS === 'ios' ? (
        <View style={styles.panel}>
          <DateTimePicker
            value={value}
            mode={mode}
            display="spinner"
            is24Hour={false}
            onChange={handleChange}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => setVisible(false)}
            style={styles.doneRow}>
            <Text style={styles.done}>Done</Text>
          </Pressable>
        </View>
      ) : null}

      {visible && Platform.OS === 'android' ? (
        <DateTimePicker
          value={value}
          mode={mode}
          display="default"
          is24Hour={false}
          onChange={handleChange}
        />
      ) : null}
    </View>
  );
}
