
// Campo de texto conectado a react-hook-form, con su mensaje de error debajo.
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from 'react-hook-form';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

type Props<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  placeholder: string;
  error?: string;
} & Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur' | 'placeholder'>;

export function CampoTexto<T extends FieldValues>({
  control,
  name,
  placeholder,
  error,
  ...resto
}: Props<T>) {
  return (
    <View style={styles.contenedor}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <TextInput
            style={[styles.input, error ? styles.inputConError : null]}
            placeholder={placeholder}
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            {...resto}
          />
        )}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputConError: {
    borderColor: '#C62828',
  },
  error: {
    color: '#C62828',
    fontSize: 13,
  },
});
