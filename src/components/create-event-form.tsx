import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import DateTimePicker, {
  type DateTimePickerChangeEvent,
} from '@react-native-community/datetimepicker';
import { useState } from 'react';

import { Colors, FontSize, Fonts, Radius, Spacing } from '@/constants/theme';
import { FormField } from '@/components/form-field';

export type CreateEventFormData = {
  title: string;
  date: string;
  time: string;
  venue: string;
  capacity: string;
  description: string;
  category: string;
  registrationDeadline: string;
};

type CreateEventFormProps = {
  organizerName?: string;
  onSave?: (data: CreateEventFormData) => void;
};

const ICONS = {
  title: 'type',
  date: 'calendar',
  time: 'clock',
  venue: 'map-pin',
  capacity: 'users',
  description: 'file-text',
  category: 'folder',
  deadline: 'clock',
} as const;

export function CreateEventForm({ organizerName = 'Organizer', onSave }: CreateEventFormProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');
  const [capacity, setCapacity] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Barangay Events');
  const [registrationDeadline, setRegistrationDeadline] = useState('');

  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [deadlinePickerVisible, setDeadlinePickerVisible] = useState(false);

  const [errors, setErrors] = useState<Partial<CreateEventFormData>>({});

  const parseDate = (value: string): Date => {
    if (!value) return new Date();
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  };

  const parseTime = (value: string): Date => {
    if (!value) return new Date();
    const [hours, minutes] = value.split(':').map(Number);
    const d = new Date();
    if (!Number.isNaN(hours)) d.setHours(hours);
    if (!Number.isNaN(minutes)) d.setMinutes(minutes, 0, 0);
    return d;
  };

  const formatDate = (dateValue: Date): string => {
    const day = dateValue.getDate().toString().padStart(2, '0');
    const month = dateValue.toLocaleString('default', { month: 'short' }).toUpperCase();
    const year = dateValue.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const formatTime = (dateValue: Date): string => {
    return dateValue.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const onDateChange = (_event: DateTimePickerChangeEvent, selectedDate: Date) => {
    setDate(formatDate(selectedDate));
    setDatePickerVisible(false);
  };

  const onTimeChange = (_event: DateTimePickerChangeEvent, selectedDate: Date) => {
    setTime(formatTime(selectedDate));
    setTimePickerVisible(false);
  };

  const onDeadlineChange = (_event: DateTimePickerChangeEvent, selectedDate: Date) => {
    setRegistrationDeadline(formatDate(selectedDate));
    setDeadlinePickerVisible(false);
  };



  const validate = (): boolean => {
    const next: Partial<CreateEventFormData> = {};

    if (!title.trim()) next.title = 'Event title is required.';
    if (!venue.trim()) next.venue = 'Venue is required.';
    if (!category.trim()) next.category = 'Event category is required.';
    if (!registrationDeadline.trim()) next.registrationDeadline = 'Registration deadline is required.';

    const parsedCapacity = Number(capacity);
    if (!capacity.trim() || Number.isNaN(parsedCapacity) || parsedCapacity <= 0) {
      next.capacity = 'Enter a capacity greater than 0.';
    }

    setErrors(next);
    return !next.title && !next.venue && !next.capacity && !next.registrationDeadline && !next.category;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave?.({
      title: title.trim(),
      date,
      time: time.trim() || 'TBA',
      venue: venue.trim(),
      capacity,
      description: description.trim() || 'No description provided.',
      category,
      registrationDeadline,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            style={styles.backButton}
            onPress={() => Alert.alert('Go back', 'Return to the previous screen.')}>
            <Feather name="chevron-left" size={22} color={Colors.navy} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.title}>Create Event</Text>
            <Text style={styles.subtitle}>Organizer: {organizerName}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.form}>
            <FormField
              label="Event Title"
              icon={ICONS.title}
              placeholder="Tech Seminar 2026"
              value={title}
              onChangeText={setTitle}
              error={errors.title}
            />

            <Pressable onPress={() => setDatePickerVisible(true)} style={styles.pickerPressable}>
              <FormField
                label="Date"
                icon={ICONS.date}
                placeholder="DD MMM YYYY"
                value={date}
                editable={false}
                error={errors.date}
              />
            </Pressable>

            <Pressable onPress={() => setTimePickerVisible(true)} style={styles.pickerPressable}>
              <FormField
                label="Time"
                icon={ICONS.time}
                placeholder="9:00 AM - 12:00 PM"
                value={time}
                editable={false}
                error={errors.time}
              />
            </Pressable>

            <FormField
              label="Venue"
              icon={ICONS.venue}
              placeholder="Main Auditorium"
              value={venue}
              onChangeText={setVenue}
              error={errors.venue}
            />

            <FormField
              label="Capacity"
              icon={ICONS.capacity}
              placeholder="200"
              value={capacity}
              keyboardType="number-pad"
              onChangeText={setCapacity}
              error={errors.capacity}
            />

            <FormField
              label="Description"
              icon={ICONS.description}
              placeholder="What is this event about?"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              style={styles.multiline}
            />

            <FormField
              label="Category"
              icon={ICONS.category}
              placeholder="Barangay Events"
              value={category}
              onChangeText={setCategory}
              error={errors.category}
            />

            <Pressable
              onPress={() => setDeadlinePickerVisible(true)}
              style={styles.pickerPressable}>
              <FormField
                label="Registration Deadline"
                icon={ICONS.deadline}
                placeholder="DD MMM YYYY"
                value={registrationDeadline}
                editable={false}
                error={errors.registrationDeadline}
              />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save event"
              style={styles.saveButton}
              onPress={handleSave}>
              <Text style={styles.saveButtonLabel}>Save Event {'\u2713'}</Text>
            </Pressable>
          </View>
        </View>

        {datePickerVisible && (
          <DateTimePicker
            value={parseDate(date)}
            mode="date"
            display="default"
            onValueChange={onDateChange}
            onDismiss={() => setDatePickerVisible(false)}
          />
        )}
        {timePickerVisible && (
          <DateTimePicker
            value={parseTime(time)}
            mode="time"
            display="default"
            onValueChange={onTimeChange}
            onDismiss={() => setTimePickerVisible(false)}
          />
        )}
        {deadlinePickerVisible && (
          <DateTimePicker
            value={parseDate(registrationDeadline)}
            mode="date"
            display="default"
            onValueChange={onDeadlineChange}
            onDismiss={() => setDeadlinePickerVisible(false)}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: Spacing.three,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontFamily: Fonts.sans,
    fontSize: FontSize.xl,
    lineHeight: 32,
    fontWeight: '800',
    color: Colors.navy,
  },
  subtitle: {
    fontFamily: Fonts.sans,
    fontSize: FontSize.sm,
    lineHeight: 20,
    color: Colors.textMuted,
    marginTop: Spacing.half,
  },
  card: {
    width: '100%',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: Spacing.four,
  },
  form: {
    gap: Spacing.five,
  },
  pickerPressable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.one,
  },
  multiline: {
    height: 84,
    paddingTop: Spacing.two,
  },
  saveButton: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
  },
  saveButtonLabel: {
    fontFamily: Fonts.sans,
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.white,
  },
});

export default CreateEventForm;
