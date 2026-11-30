const ThemeConfig = require('../models/ThemeConfig');
const { logActivity } = require('../utils/activityLogger');

const THEME_PRESETS = {
  'Cream & Dark Green': {
    presetName: 'Cream & Dark Green',
    colors: {
      mainBg: '#FAF7F0',
      secondaryBg: '#F0E7D6',
      headerBg: '#FAF7F0',
      footerBg: '#2C1E19',
      announcementBg: '#1A3025',
      announcementText: '#E8DFC8',
      accentGold: '#C49338',
      textPrimary: '#2D211C',
      textSecondary: '#74685F',
      cardBg: '#FFFFFF',
      borderColor: '#DDD4C0',
      buttonBg: '#1A3025',
      buttonText: '#E8DFC8',
      buttonHoverBg: '#132419',
    },
    typography: {
      headingFont: 'Playfair Display, serif',
      bodyFont: 'Montserrat, sans-serif',
      headingWeight: '400',
      bodyWeight: '300',
    },
    layout: {
      borderRadius: '16px',
      containerWidth: '1440px',
      sectionSpacing: '64px',
    },
  },
  'Royal Black & Gold': {
    presetName: 'Royal Black & Gold',
    colors: {
      mainBg: '#121212',
      secondaryBg: '#1E1E1E',
      headerBg: '#181818',
      footerBg: '#0A0A0A',
      announcementBg: '#C49338',
      announcementText: '#121212',
      accentGold: '#D4AF37',
      textPrimary: '#F5F5F5',
      textSecondary: '#A0A0A0',
      cardBg: '#242424',
      borderColor: '#383838',
      buttonBg: '#D4AF37',
      buttonText: '#121212',
      buttonHoverBg: '#B39129',
    },
    typography: {
      headingFont: 'Playfair Display, serif',
      bodyFont: 'Montserrat, sans-serif',
      headingWeight: '500',
      bodyWeight: '300',
    },
    layout: {
      borderRadius: '12px',
      containerWidth: '1440px',
      sectionSpacing: '64px',
    },
  },
  'Ivory & Champagne': {
    presetName: 'Ivory & Champagne',
    colors: {
      mainBg: '#FDFCFA',
      secondaryBg: '#F5EFE6',
      headerBg: '#FFFFFF',
      footerBg: '#362B28',
      announcementBg: '#E8DFC8',
      announcementText: '#362B28',
      accentGold: '#B8860B',
      textPrimary: '#1E1A16',
      textSecondary: '#6B6055',
      cardBg: '#FFFFFF',
      borderColor: '#E8DFD5',
      buttonBg: '#362B28',
      buttonText: '#FAF7F0',
      buttonHoverBg: '#251D1A',
    },
    typography: {
      headingFont: 'Cormorant Garamond, serif',
      bodyFont: 'Inter, sans-serif',
      headingWeight: '400',
      bodyWeight: '300',
    },
    layout: {
      borderRadius: '20px',
      containerWidth: '1440px',
      sectionSpacing: '72px',
    },
  },
};

// @desc    Get active theme settings (Public for public website)
// @route   GET /api/theme
// @access  Public
const getActiveTheme = async (req, res) => {
  try {
    let theme = await ThemeConfig.findOne({ isPublished: true }).sort({ version: -1 });
    if (!theme) {
      theme = await ThemeConfig.create(THEME_PRESETS['Cream & Dark Green']);
    }
    res.json({
      success: true,
      theme,
      presets: Object.keys(THEME_PRESETS),
    });
  } catch (error) {
    res.json({
      success: true,
      theme: THEME_PRESETS['Cream & Dark Green'],
      isFallback: true,
    });
  }
};

// @desc    Update and publish theme appearance
// @route   PUT /api/theme
// @access  Protected (Admin)
const updateTheme = async (req, res) => {
  try {
    const { presetName, colors, typography, layout, branding } = req.body;

    let currentTheme = await ThemeConfig.findOne({ isPublished: true }).sort({ version: -1 });
    const nextVersion = currentTheme ? currentTheme.version + 1 : 1;

    // Apply preset if selected
    let newThemeData = {};
    if (presetName && THEME_PRESETS[presetName] && presetName !== 'Custom') {
      newThemeData = { ...THEME_PRESETS[presetName] };
    }

    if (colors) newThemeData.colors = { ...(newThemeData.colors || currentTheme?.colors || {}), ...colors };
    if (typography) newThemeData.typography = { ...(newThemeData.typography || currentTheme?.typography || {}), ...typography };
    if (layout) newThemeData.layout = { ...(newThemeData.layout || currentTheme?.layout || {}), ...layout };
    if (branding) newThemeData.branding = { ...(newThemeData.branding || currentTheme?.branding || {}), ...branding };

    newThemeData.presetName = presetName || currentTheme?.presetName || 'Custom';
    newThemeData.version = nextVersion;
    newThemeData.isPublished = true;
    newThemeData.updatedBy = req.admin?.name || 'Admin';

    const savedTheme = await ThemeConfig.create(newThemeData);

    await logActivity(req, 'THEME_UPDATE', `Theme v${nextVersion} (${newThemeData.presetName})`, {
      preset: newThemeData.presetName,
      colors: newThemeData.colors,
    });

    res.json({
      success: true,
      message: `Website appearance theme (v${nextVersion}) published successfully. Changes are now live on public website!`,
      theme: savedTheme,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get theme version history
// @route   GET /api/theme/versions
// @access  Protected (Admin)
const getThemeVersions = async (req, res) => {
  try {
    const history = await ThemeConfig.find()
      .sort({ version: -1 })
      .limit(10)
      .select('version presetName colors branding updatedBy createdAt');

    res.json({
      success: true,
      history,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Rollback to previous theme version
// @route   POST /api/theme/rollback/:version
// @access  Protected (Admin)
const rollbackTheme = async (req, res) => {
  try {
    const targetVersion = parseInt(req.params.version);
    const targetTheme = await ThemeConfig.findOne({ version: targetVersion });

    if (!targetTheme) {
      return res.status(404).json({ success: false, message: `Version ${targetVersion} not found.` });
    }

    // Clone as latest version
    const latest = await ThemeConfig.findOne().sort({ version: -1 });
    const newVersion = (latest ? latest.version : 0) + 1;

    const rolledBack = await ThemeConfig.create({
      presetName: targetTheme.presetName,
      colors: targetTheme.colors,
      typography: targetTheme.typography,
      layout: targetTheme.layout,
      branding: targetTheme.branding,
      isPublished: true,
      version: newVersion,
      updatedBy: req.admin?.name || 'Admin',
    });

    await logActivity(req, 'THEME_ROLLBACK', `Restored v${targetVersion} as v${newVersion}`);

    res.json({
      success: true,
      message: `Theme successfully rolled back to Version ${targetVersion}!`,
      theme: rolledBack,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getActiveTheme,
  updateTheme,
  getThemeVersions,
  rollbackTheme,
  THEME_PRESETS,
};
