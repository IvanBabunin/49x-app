import { FlatList, View } from 'react-native';

import { Text } from '@/components/shared/ui';
import type { LoggedRequest } from '@/helpers/api/request-log';
import { makeStyles } from '@/theme';

type DevNetworkLogProps = {
  requests: LoggedRequest[];
  /** In the panel overview: a few rows inside the parent ScrollView, no own scrolling. */
  inline?: boolean;
  errorsOnly?: boolean;
};

const isFailure = (request: LoggedRequest) => request.status === null || request.status >= 400;

export function DevNetworkLog({
  requests,
  inline = false,
  errorsOnly = false,
}: DevNetworkLogProps) {
  const styles = useStyles();

  const renderRow = (request: LoggedRequest) => (
    <View key={request.id} style={styles.row}>
      <Text variant="caption" color={isFailure(request) ? 'danger' : 'text'} style={styles.status}>
        {request.status ?? 'ERR'}
      </Text>
      <Text variant="caption" style={styles.method}>
        {request.method}
      </Text>
      <Text variant="caption" style={styles.path} numberOfLines={2}>
        {request.path}
      </Text>
      <Text variant="caption" color="textMuted">
        {request.durationMs} ms
      </Text>
    </View>
  );

  if (inline) return <View style={styles.inline}>{requests.map(renderRow)}</View>;

  return (
    <FlatList
      data={errorsOnly ? requests.filter(isFailure) : requests}
      keyExtractor={(request) => String(request.id)}
      renderItem={({ item }) => renderRow(item)}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Text color="textMuted">No requests yet.</Text>}
    />
  );
}

const useStyles = makeStyles((t) => ({
  inline: { gap: t.spacing.sm },
  list: { padding: t.spacing.lg, gap: t.spacing.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: t.spacing.sm },
  status: { minWidth: t.spacing.xxl },
  method: { minWidth: t.spacing.xxl },
  path: { flex: 1 },
}));
