import { useCallback, useEffect, useState } from 'react';
import {
  loadStageFilter,
  saveStageFilter,
  STAGE_FILTER_KEY,
} from '../lib/stageFilter';
import type { StageFilter } from '../lib/stageFilter';

export function useStageFilter(): {
  stageFilter: StageFilter;
  setStageFilter: (stage: StageFilter) => void;
} {
  const [stageFilter, setStageFilterState] = useState<StageFilter>(
    loadStageFilter,
  );

  useEffect(() => {
    saveStageFilter(stageFilter);
  }, [stageFilter]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STAGE_FILTER_KEY) {
        setStageFilterState(loadStageFilter());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setStageFilter = useCallback((stage: StageFilter) => {
    setStageFilterState(stage);
  }, []);

  return { stageFilter, setStageFilter };
}
