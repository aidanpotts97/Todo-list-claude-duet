import AsyncStorage from '@react-native-async-storage/async-storage';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { MarkReady } from '@/components/mark-ready';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  STORAGE_KEY,
  addTodo,
  clearDone,
  countLeft,
  deleteTodo,
  filterTodos,
  parseTodos,
  toggleTodo,
  type Filter,
  type Todo,
} from '@/lib/todos';

const ACCENT = '#208AEF';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'To do' },
  { key: 'done', label: 'Done' },
];

export default function TodoScreen() {
  const theme = useTheme();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  // Load saved tasks once, then save after every change.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => setTodos(parseTodos(raw)))
      .catch(() => setTodos([]))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos)).catch(() => {});
  }, [todos, loaded]);

  const submit = () => {
    setTodos((list) => addTodo(list, draft));
    setDraft('');
    inputRef.current?.focus();
  };

  const visible = filterTodos(todos, filter);
  const left = countLeft(todos);
  const doneCount = todos.length - left;

  return (
    <ThemedView style={styles.screen}>
      <MarkReady />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
        <FlatList
          style={styles.flex}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          data={visible}
          keyExtractor={(t) => t.id}
          ListHeaderComponent={
            <View style={styles.header}>
              <View style={[styles.inputRow, { backgroundColor: theme.backgroundElement }]}>
                <TextInput
                  ref={inputRef}
                  testID="new-todo-input"
                  value={draft}
                  onChangeText={setDraft}
                  onSubmitEditing={submit}
                  placeholder="Add a task"
                  placeholderTextColor={theme.textSecondary}
                  returnKeyType="done"
                  submitBehavior="submit"
                  style={[styles.input, { color: theme.text }]}
                  accessibilityLabel="New task"
                />
                <Pressable
                  testID="add-todo-button"
                  onPress={submit}
                  disabled={!draft.trim()}
                  accessibilityRole="button"
                  accessibilityLabel="Add task"
                  style={({ pressed }) => [
                    styles.addButton,
                    { opacity: !draft.trim() ? 0.4 : pressed ? 0.7 : 1 },
                  ]}>
                  <Text style={styles.addButtonText}>Add</Text>
                </Pressable>
              </View>

              <View style={[styles.filters, { backgroundColor: theme.backgroundElement }]}>
                {FILTERS.map((f) => {
                  const active = f.key === filter;
                  return (
                    <Pressable
                      key={f.key}
                      onPress={() => setFilter(f.key)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.filter,
                        active && { backgroundColor: theme.background },
                      ]}>
                      <ThemedText
                        type="smallBold"
                        themeColor={active ? 'text' : 'textSecondary'}>
                        {f.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          }
          ItemSeparatorComponent={() => (
            <View style={[styles.separator, { backgroundColor: theme.backgroundSelected }]} />
          )}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Pressable
                onPress={() => setTodos((list) => toggleTodo(list, item.id))}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.done }}
                accessibilityLabel={item.title}
                hitSlop={8}
                style={styles.rowMain}>
                <View
                  style={[
                    styles.check,
                    { borderColor: item.done ? ACCENT : theme.textSecondary },
                    item.done && { backgroundColor: ACCENT },
                  ]}>
                  {item.done && <Text style={styles.checkMark}>✓</Text>}
                </View>
                <ThemedText
                  style={[styles.title, item.done && styles.titleDone]}
                  themeColor={item.done ? 'textSecondary' : 'text'}>
                  {item.title}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => setTodos((list) => deleteTodo(list, item.id))}
                accessibilityRole="button"
                accessibilityLabel={`Delete ${item.title}`}
                hitSlop={8}
                style={({ pressed }) => [styles.delete, { opacity: pressed ? 0.5 : 1 }]}>
                <ThemedText type="small" themeColor="textSecondary">
                  Delete
                </ThemedText>
              </Pressable>
            </View>
          )}
          ListEmptyComponent={
            loaded ? (
              <View style={styles.empty}>
                <ThemedText type="smallBold">
                  {todos.length === 0
                    ? 'Nothing to do yet'
                    : filter === 'done'
                      ? 'Nothing done yet'
                      : 'All done'}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {todos.length === 0 ? 'Type a task above and tap Add.' : 'Nice work.'}
                </ThemedText>
              </View>
            ) : undefined
          }
          ListFooterComponent={
            todos.length > 0 ? (
              <View style={styles.footer}>
                <ThemedText type="small" themeColor="textSecondary">
                  {left === 1 ? '1 task left' : `${left} tasks left`}
                </ThemedText>
                {doneCount > 0 && (
                  <Pressable
                    onPress={() => setTodos((list) => clearDone(list))}
                    accessibilityRole="button"
                    hitSlop={8}>
                    <Text style={styles.clear}>Clear done</Text>
                  </Pressable>
                )}
              </View>
            ) : undefined
          }
        />
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
  },
  header: { gap: Spacing.three, paddingTop: Spacing.two, paddingBottom: Spacing.three },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.one,
    minHeight: 52,
  },
  input: { flex: 1, fontSize: 17, paddingVertical: Spacing.two },
  addButton: {
    backgroundColor: ACCENT,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  addButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  filters: { flexDirection: 'row', borderRadius: 10, padding: 3 },
  filter: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: Spacing.two },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { color: '#ffffff', fontSize: 14, fontWeight: '700', lineHeight: 16 },
  title: { flex: 1, fontSize: 17 },
  titleDone: { textDecorationLine: 'line-through' },
  delete: { paddingHorizontal: Spacing.one },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 36 },
  empty: { alignItems: 'center', gap: Spacing.one, paddingVertical: Spacing.six },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.three,
  },
  clear: { color: ACCENT, fontSize: 14, fontWeight: '600' },
});
