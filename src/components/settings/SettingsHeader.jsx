import Button from '../common/Button';
import { Save } from 'lucide-react';

const SettingsHeader = ({
  icon: Icon,
  title,
  description: _description,
  onSave,
  saving = false,
  saveDisabled = false,
  hasUnsavedChanges = false,
  children
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#343A40] pb-4 mb-6">
      <div className="flex items-start sm:items-center space-x-3 min-w-0">
        {Icon && (
          <div className="p-2.5 rounded-lg bg-[#FEF2F2] text-[#991B1B] dark:bg-[#991B1B]/25 dark:text-[#FCA5A5] border border-[#FECACA]/70 dark:border-[#991B1B]/40 flex-shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-[#1C2024] dark:text-[#F5F5F5] leading-tight truncate">
            {title}
          </h2>
        </div>
      </div>

      <div className="flex items-center space-x-3 self-end sm:self-center flex-shrink-0">
        {hasUnsavedChanges && (
          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800/60 px-2.5 py-1 rounded-full">
            Unsaved changes
          </span>
        )}
        {children}
        {onSave && (
          <Button 
            type="button"
            onClick={onSave} 
            disabled={saving || saveDisabled}
            className="h-9 px-4 text-xs font-semibold shadow-xs"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default SettingsHeader;
