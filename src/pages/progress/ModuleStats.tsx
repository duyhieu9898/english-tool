import React from 'react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Activity } from 'lucide-react';
import { useProgressData } from './useProgressData';
import {
  ProgressSummaryCards,
  CompletedModulesCard,
  RetentionLevelsCard,
} from './components/ProgressWidgets';

const ModuleStats: React.FC = () => {
  const { stats, masteredWords, totalWordsActive, byLevel, completedModules } = useProgressData();

  return (
    <PageContainer className="space-y-8">
      <div>
        <h2 className="text-3xl font-black mb-2 flex items-center gap-3">
          <Activity className="w-8 h-8 text-blue-500" /> Thống kê luyện thêm
        </h2>
        <p className="text-gray-500 text-lg">Các mức ghi nhớ từ tách riêng với cấp độ A1–B2.</p>
      </div>

      <ProgressSummaryCards stats={stats} masteredWords={masteredWords} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RetentionLevelsCard totalWordsActive={totalWordsActive} byLevel={byLevel} />
        <CompletedModulesCard completedModules={completedModules} />
      </div>
    </PageContainer>
  );
};
export default ModuleStats;
