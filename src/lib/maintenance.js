export const DEFAULT_MAINTENANCE_CONFIG = {
  enabled: false,
  mode: 'default', // 'default' | 'image_only' | 'image_with_text'
  image_url: null,
  image_fit: 'contain', // 'contain' | 'cover'
  headline: 'A NEW CONCEPT,\nCOMING SOON',
  script_text: 'Stay Tuned!',
  show_contact: true,
};

export function parseMaintenanceConfig(settings) {
  if (!Array.isArray(settings)) {
    return { ...DEFAULT_MAINTENANCE_CONFIG };
  }
  const setting = settings.find((s) => s.setting_key === 'maintenance_config');
  if (!setting?.setting_value) {
    return { ...DEFAULT_MAINTENANCE_CONFIG };
  }
  try {
    const parsed = JSON.parse(setting.setting_value);
    return {
      ...DEFAULT_MAINTENANCE_CONFIG,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
  } catch {
    return { ...DEFAULT_MAINTENANCE_CONFIG };
  }
}
