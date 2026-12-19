import type { WordStage } from '../types';

const stageClass: Record<WordStage, string> = {
  小学: 'stage-badge--primary',
  初中: 'stage-badge--junior',
  高中: 'stage-badge--senior',
  大学: 'stage-badge--college',
  其他: 'stage-badge--other',
};

interface StageBadgeProps {
  stage?: WordStage;
  className?: string;
}

export function StageBadge({ stage, className = '' }: StageBadgeProps) {
  if (!stage) return null;
  return (
    <span
      className={`stage-badge ${stageClass[stage]} ${className}`.trim()}
      title={`所属学段：${stage}`}
    >
      {stage}
    </span>
  );
}
