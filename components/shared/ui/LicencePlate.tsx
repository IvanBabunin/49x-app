import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { makeStyles } from '@/theme';

import { Text } from './Text';

type LicencePlateProps = {
  plate: string;
};

const STAR_COUNT = 12;
const STARS = Array.from({ length: STAR_COUNT }, (_, i) => (i / STAR_COUNT) * 2 * Math.PI);

/** EU-style plate: white field, blue band with the ring of stars. Spoken character by character. */
export function LicencePlate({ plate }: LicencePlateProps) {
  const { t } = useTranslation();
  const styles = useStyles();
  const spoken = plate
    .replace(/[^a-z0-9]/gi, '')
    .split('')
    .join(' ');

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={t('plate.a11y', { plate: spoken })}
      style={styles.root}
    >
      <View style={styles.band}>
        <View style={styles.ring}>
          {STARS.map((angle) => (
            <View
              key={angle}
              style={[
                styles.star,
                {
                  transform: [
                    { translateX: Math.cos(angle) * RING_RADIUS },
                    { translateY: Math.sin(angle) * RING_RADIUS },
                  ],
                },
              ]}
            />
          ))}
        </View>
      </View>
      <Text
        variant="plate"
        color="onPlate"
        style={styles.text}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {plate.toUpperCase()}
      </Text>
    </View>
  );
}

const RING_RADIUS = 5;
const STAR_SIZE = 2;

const useStyles = makeStyles((t) => ({
  root: {
    flexDirection: 'row',
    alignItems: 'stretch',
    alignSelf: 'flex-start',
    borderRadius: t.radius.md,
    borderWidth: 1.5,
    borderColor: t.colors.onPlate,
    backgroundColor: t.colors.plate,
    overflow: 'hidden',
  },
  band: {
    width: t.spacing.lg + t.spacing.xs,
    backgroundColor: t.colors.plateBand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: RING_RADIUS * 2 + STAR_SIZE,
    height: RING_RADIUS * 2 + STAR_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  star: {
    position: 'absolute',
    width: STAR_SIZE,
    height: STAR_SIZE,
    borderRadius: STAR_SIZE / 2,
    backgroundColor: t.colors.plateStars,
  },
  text: {
    paddingHorizontal: t.spacing.sm,
    paddingVertical: t.spacing.xs / 2,
  },
}));
