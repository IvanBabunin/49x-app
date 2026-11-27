import { http } from '@/helpers/api/client';
import { ENDPOINTS } from '@/helpers/api/endpoints';
import type {
  AcknowledgeRequest,
  Assignment,
  AssignmentStatusUpdate,
} from '@/types/models/assignment';

export const assignmentsApi = {
  list: () => http.get<Assignment[]>(ENDPOINTS.ASSIGNMENTS.ROOT),
  get: (id: string) => http.get<Assignment>(ENDPOINTS.ASSIGNMENTS.DETAIL(id)),
  setStatus: (id: string, body: AssignmentStatusUpdate) =>
    http.post<Assignment>(ENDPOINTS.ASSIGNMENTS.STATUS(id), { body }),
  acknowledge: (id: string, body: AcknowledgeRequest) =>
    http.post<Assignment>(ENDPOINTS.ASSIGNMENTS.ACKNOWLEDGE(id), { body }),
};
