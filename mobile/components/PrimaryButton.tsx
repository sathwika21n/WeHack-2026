import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

type Props = PressableProps & {
  title: string;
  variant?: 'primary' | 'ghost';
};

export function PrimaryButton({ title, variant = 'primary', style, disabled, ...rest }: Props) {
  const scheme = useColorScheme() ?? 'light';
  const tint = Colors[scheme].tint;
  const textColor = variant === 'primary' ? '#fff' : tint;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={(state) => {
        const extra = typeof style === 'function' ? style(state) : style;
        return [
          styles.base,
          variant === 'primary' ? { backgroundColor: tint } : styles.ghost,
          state.pressed && styles.pressed,
          disabled && styles.disabled,
          extra,
        ];
      }}
      {...rest}>
      <Text style={[styles.label, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(183, 110, 121, 0.35)',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.45,
  },
});
