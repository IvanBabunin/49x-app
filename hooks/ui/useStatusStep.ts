import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { isApiError } from '@/helpers/api/errors';
import { queryKeys } from '@/helpers/api/query-keys';
import {
  canUndo,
  currentStep,
  nextStep,
  previousStep,
  sameStep,
  type Step,
} from '@/helpers/assignment/status';
import { shortStopName } from '@/helpers/format/stop-name';
import { useSetStatus } from '@/hooks/api/assignments/useSetStatus';
import type { Assignment } from '@/types/models/assignment';

/** How long a finished step can be undone, and how long any step message stays. */
export const UNDO_WINDOW_MS = 5000;

type Notice =
  | { kind: 'done'; id: string; step: Step; label: string }
  | { kind: 'offline'; id: string; step: Step }
  | { kind: 'message'; message: string };

const ERROR_KEY = {
  ANOTHER_ASSIGNMENT_ACTIVE: 'step.anotherActive',
  CHANGE_NOT_ACKNOWLEDGED: 'step.changeFirst',
  INVALID_TRANSITION: 'step.outdated',
  STALE_STATUS: 'step.outdated',
} as const;

const isKnownError = (code: string): code is keyof typeof ERROR_KEY => code in ERROR_KEY;

/**
 * One status step at a time, with the snackbar that follows it: Undo after a step, Retry when
 * there was no signal (the optimistic status is already rolled back), a reason otherwise.
 */
export function useStatusStep(all: readonly Assignment[]) {
  const { t } = useTranslation(['assignments', 'common']);
  const queryClient = useQueryClient();
  const setStatus = useSetStatus();
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), UNDO_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const latest = (id: string) => all.find((a) => a.id === id);

  // A stop arrival is named by its stop, every other step by its status.
  const stepLabel = (assignment: Assignment, step: Step) => {
    const stop = step.stop ? assignment.itinerary[step.stop]?.stop : undefined;
    return stop
      ? t('step.arrivedAt', { stop: shortStopName(stop) })
      : t(`common:status.${step.status}`);
  };

  const run = (assignment: Assignment, step: Step, undoable: boolean) => {
    setNotice(null);
    setStatus.mutate(
      { assignment, ...step },
      {
        onSuccess: (saved) =>
          setNotice(
            undoable
              ? { kind: 'done', id: saved.id, step, label: stepLabel(saved, step) }
              : {
                  kind: 'message',
                  message: t('step.undone', {
                    status: stepLabel(saved, currentStep(saved)),
                    id: saved.id.toUpperCase(),
                  }),
                },
          ),
        onError: (error) => {
          if (isApiError(error) && error.isNetwork) {
            setNotice({ kind: 'offline', id: assignment.id, step });
            return;
          }
          const code = isApiError(error) ? error.code : '';
          setNotice({
            kind: 'message',
            message: isKnownError(code) ? t(ERROR_KEY[code]) : t('step.failed'),
          });
          // The server knows better: pull its state instead of guessing.
          void queryClient.invalidateQueries({ queryKey: queryKeys.assignments.all() });
        },
      },
    );
  };

  const advance = (assignment: Assignment) => {
    const step = nextStep(assignment);
    if (step) run(assignment, step, true);
  };

  const undo = (id: string, step: Step) => {
    const current = latest(id);
    // Moved on elsewhere since (e.g. another screen): this Undo no longer describes it.
    if (!current || !sameStep(currentStep(current), step)) return setNotice(null);
    const check = canUndo(current, all);
    const target = previousStep(current);
    if (!check.ok || !target) {
      return setNotice({
        kind: 'message',
        message: t('step.cantUndo', { id: check.ok ? '' : check.blockingId?.toUpperCase() }),
      });
    }
    run(current, target, false);
  };

  const retry = (id: string, step: Step) => {
    const current = latest(id);
    if (current) run(current, step, true);
  };

  const snackbar = !notice
    ? { visible: false, message: '' }
    : notice.kind === 'done'
      ? {
          visible: true,
          message: t('step.done', { status: notice.label, id: notice.id.toUpperCase() }),
          actionLabel: t('step.undo'),
          onAction: () => undo(notice.id, notice.step),
        }
      : notice.kind === 'offline'
        ? {
            visible: true,
            message: t('step.noSignal'),
            actionLabel: t('step.retry'),
            onAction: () => retry(notice.id, notice.step),
          }
        : { visible: true, message: notice.message };

  return {
    advance,
    snackbar,
    pendingId: setStatus.isPending ? setStatus.variables?.assignment.id : undefined,
  };
}
