import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import Button from '../../components/common/Button';
import { createRole } from '../../services/rolesApi';
import { buildDefaultPermissions } from '../../data/screenPermissions';
import { notifyValidationError } from '../../utils/validation';
import PermissionMatrix from './components/PermissionMatrix';

const CreateRole = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState(buildDefaultPermissions);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handlePermissionChange = (screenId, actionId, value) => {
    const key = `${screenId}.${actionId}`;
    setPermissions(prev => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    const e = {};
    if (!name.trim()) {
      e.name = 'Role name is required.';
    } else if (name.trim().length < 2) {
      e.name = 'Role name must be at least 2 characters.';
    } else if (name.trim().length > 50) {
      e.name = 'Role name cannot exceed 50 characters.';
    }

    if (!description.trim()) {
      e.description = 'Description is required.';
    } else if (description.trim().length < 5) {
      e.description = 'Description must be at least 5 characters.';
    } else if (description.trim().length > 300) {
      e.description = 'Description cannot exceed 300 characters.';
    }
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) { 
      setErrors(e); 
      notifyValidationError(e);
      return; 
    }
    setSaving(true);
    try {
      const res = await createRole({ name: name.trim(), description: description.trim(), permissions });
      navigate(`/roles/${res.data.id}`);
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 w-full pb-12">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/roles')} 
          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-[#1E2226] rounded-lg shadow-xs border border-[#E2E8F0] dark:border-slate-700/60 hover:bg-[#F5F7FA] dark:hover:bg-slate-800 text-xs font-medium text-[#64748B] dark:text-slate-300 hover:text-[#1C2024] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Roles</span>
        </button>
      </div>

      {/* Role Info */}
      <div className="bg-white dark:bg-[#1E2226] rounded-lg shadow-xs border border-[#E2E8F0] dark:border-[#343A40] p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Role Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={e => { setName(e.target.value); setErrors(prev => ({ ...prev, name: undefined })); }}
            placeholder="e.g. Senior Pharmacist"
            className={`block w-full rounded-md border ${errors.name ? 'border-red-500' : 'border-gray-300 dark:border-slate-600'} bg-white dark:bg-slate-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={description}
            onChange={e => { setDescription(e.target.value); setErrors(prev => ({ ...prev, description: undefined })); }}
            placeholder="Brief description of this role's responsibilities"
            className={`block w-full rounded-md border ${errors.description ? 'border-red-500' : 'border-gray-300 dark:border-slate-600'} bg-white dark:bg-slate-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500`}
          />
          {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
        </div>
      </div>

      {/* Permission Matrix */}
      <div className="bg-white dark:bg-[#1E2226] rounded-lg shadow-xs border border-[#E2E8F0] dark:border-[#343A40] overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">Permission Matrix</h3>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">Control which screens and actions this role can access.</p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => navigate('/roles')} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              <Save className="w-4 h-4 mr-2" /> {saving ? 'Creating...' : 'Create Role'}
            </Button>
          </div>
        </div>

        <PermissionMatrix
          permissions={permissions}
          onChange={handlePermissionChange}
          disabled={false}
          compact={false}
        />
      </div>
    </div>
  );
};

export default CreateRole;
