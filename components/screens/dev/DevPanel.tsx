import { useRouter, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Modal, ScrollView, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Input, Text } from '@/components/shared/ui';
import { useDevMenu } from '@/hooks/ui/useDevMenu';
import { makeStyles } from '@/theme';

import { DevNetworkLog } from './DevNetworkLog';

const INLINE_REQUESTS = 5;

type DevPanelProps = {
  open: boolean;
  onClose: () => void;
};

// Developer-only screen: strings are not translated, and plain RN controls are fine here.
export function DevPanel({ open, onClose }: DevPanelProps) {
  const styles = useStyles();
  const dev = useDevMenu(open);
  const router = useRouter();
  const [crash, setCrash] = useState(false);
  const [route, setRoute] = useState('');
  const [view, setView] = useState<'main' | 'network'>('main');
  const [errorsOnly, setErrorsOnly] = useState(false);
  if (crash) throw new Error('Dev menu: test crash');

  const none = (value: string | null | undefined) => value || '—';

  return (
    <Modal
      visible={open}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView edges={['top', 'bottom']} style={styles.root}>
        <View style={styles.header}>
          {view === 'network' ? (
            <Button title="Back" variant="ghost" onPress={() => setView('main')} />
          ) : null}
          <Text variant="subtitle" style={styles.flex}>
            {view === 'network' ? 'Network' : 'Dev menu'}
          </Text>
          <Button title="Close" variant="ghost" onPress={onClose} />
        </View>

        {view === 'network' ? (
          <>
            <View style={[styles.row, styles.toolbar]}>
              <Text style={styles.flex}>Errors only</Text>
              <Switch
                value={errorsOnly}
                onValueChange={setErrorsOnly}
                accessibilityLabel="Errors only"
              />
              <Button
                title="Clear"
                variant="ghost"
                disabled={dev.requests.length === 0}
                onPress={dev.clearRequests}
              />
            </View>
            <DevNetworkLog requests={dev.requests} errorsOnly={errorsOnly} />
          </>
        ) : (
          <ScrollView contentContainerStyle={styles.body}>
            <Section title="Session">
              <Row label="Status" value={dev.session.status} />
              <Row label="User id" value={none(dev.session.userId)} />
              <Row label="Email" value={none(dev.session.email)} />
              <TokenRow
                label="Access token"
                value={dev.tokens.access}
                onCopy={() => dev.copyToken('access')}
              />
              <TokenRow
                label="Refresh token"
                value={dev.tokens.refresh}
                onCopy={() => dev.copyToken('refresh')}
              />
              <Button
                title="Sign out"
                variant="secondary"
                disabled={dev.session.status !== 'signedIn'}
                loading={dev.signingOut}
                onPress={dev.signOut}
              />
              <Button
                title="Expire access token"
                variant="secondary"
                disabled={dev.session.status !== 'signedIn'}
                onPress={() => void dev.expireAccessToken()}
              />
            </Section>

            <Section title="Open a route">
              <Input
                value={route}
                onChangeText={setRoute}
                placeholder="/assignments/asg-1042"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Button
                title="Open"
                variant="secondary"
                disabled={!route.startsWith('/')}
                onPress={() => {
                  onClose();
                  router.push(route as Href);
                }}
              />
            </Section>

            <Section title="Data">
              <View style={styles.row}>
                <Text style={styles.flex}>Online</Text>
                <Switch
                  value={dev.online}
                  onValueChange={dev.setOnline}
                  accessibilityLabel="Online"
                />
              </View>
              <Button title="Clear query cache" variant="secondary" onPress={dev.clearCache} />
            </Section>

            <Section title="Network">
              <DevNetworkLog requests={dev.requests.slice(0, INLINE_REQUESTS)} inline />
              <Button
                title={`All requests (${dev.requests.length})`}
                variant="secondary"
                disabled={dev.requests.length === 0}
                onPress={() => setView('network')}
              />
            </Section>

            <Section title="Updates">
              <Row label="OTA" value="off while running from Metro" />
              <Row label="Channel" value={none(dev.updates.channel)} />
              <Row label="Runtime" value={none(dev.updates.runtimeVersion)} />
              <Row
                label="Bundle"
                value={dev.updates.embedded ? 'embedded' : (dev.updates.updateId ?? 'Metro')}
              />
            </Section>

            <Section title="Build">
              <Row label="Variant" value={none(dev.build.variant)} />
              <Row label="Version" value={none(dev.build.version)} />
              <Row label="API" value={dev.build.apiUrl} />
            </Section>

            <Section title="Errors">
              <Button
                title="Throw a render error"
                variant="secondary"
                onPress={() => setCrash(true)}
              />
            </Section>
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text variant="label" color="textMuted">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text color="textMuted">{label}</Text>
      <Text style={styles.value} selectable numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

function TokenRow({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string | null;
  onCopy: () => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text color="textMuted">{label}</Text>
      <Text style={styles.value} numberOfLines={1}>
        {value ?? '—'}
      </Text>
      <Button title="Copy" variant="ghost" disabled={!value} onPress={onCopy} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: t.spacing.lg,
    paddingTop: t.spacing.md,
  },
  flex: { flex: 1 },
  body: { padding: t.spacing.lg, gap: t.spacing.xl },
  section: { gap: t.spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing.md },
  value: { flex: 1, textAlign: 'right' },
  toolbar: { paddingHorizontal: t.spacing.lg, paddingTop: t.spacing.md },
}));
