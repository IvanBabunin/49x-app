import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { makeStyles, type Colors } from '@/theme';

import { Text } from './Text';

type BigTimeProps = {
  /** Already formatted `HH:mm` in the operator zone. */
  time: string;
  /** Days after the reference day; above 0 shows a `+N` marker. */
  dayOffset?: number;
  size?: 'hero' | 'row';
  color?: keyof Colors;
  /** Spoken prefix, e.g. "Start". */
  accessibilityLabel?: string;
};

export function BigTime({
  time,
  dayOffset = 0,
  size = 'hero',
  color = 'text',
  accessibilityLabel,
}: BigTimeProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const spoken = [
    accessibilityLabel,
    time,
    dayOffset > 0 ? t('time.laterDay', { count: dayOffset }) : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View accessible accessibilityRole="text" accessibilityLabel={spoken} style={styles.root}>
      <Text
        variant={size === 'hero' ? 'time' : 'timeRow'}
        color={color}
        maxFontSizeMultiplier={1.2}
        numberOfLines={1}
      >
        {time}
      </Text>
      {dayOffset > 0 ? (
        <Text variant="eyebrow" color={color} style={styles.marker} maxFontSizeMultiplier={1.2}>
          {`+${dayOffset}`}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flexDirection: 'row', alignItems: 'flex-start', alignSelf: 'flex-start' },
  marker: { marginLeft: t.spacing.xs / 2, marginTop: t.spacing.xs },
}));
