import { Feather } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import styles from '@/styles/picker-field.styles';
import {
  parseDateInput,
  parseTimeInput,
  toISODate,
  toISOTime,
} from '@/utils/datetime';

export type PickerFieldProps = {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  mode: 'date' | 'time';
  value: Date;
  onChange: (value: Date) => void;
};

/** Web variant: a real <input type="date" | "time"> so the browser picker opens. */
export function PickerField({ label, icon, mode, value, onChange }: PickerFieldProps) {
  const iso = mode === 'date' ? toISODate(value) : toISOTime(value);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.box}>
        <Feather name={icon} size={18} color={Colors.textMuted} />
        <input
          type={mode}
          value={iso}
          aria-label={label}
          onChange={(event) => {
            const next =
              mode === 'date'
                ? parseDateInput(event.target.value)
                : parseTimeInput(event.target.value);
            if (next) {
              onChange(next);
            }
          }}
          style={{
            flex: 1,
            minWidth: 0,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: Colors.text,
            fontSize: 16,
            fontFamily: 'inherit',
          }}
        />
      </View>
    </View>
  );
}
