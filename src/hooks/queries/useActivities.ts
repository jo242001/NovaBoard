import { useQuery } from '@tanstack/react-query';
import { activityService } from '@/services/activityService';
import { queryKeys } from './keys';

export const useActivitiesQuery = () =>
  useQuery({
    queryKey: queryKeys.activities.all,
    queryFn: () => activityService.list(),
  });
