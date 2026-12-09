function safeCssUrl(value) {
  const str = String(value || '').trim();
  if (!str) return 'none';
  if (/^(https?:|data:image\/)/i.test(str)) {
    const escaped = str.replace(/["\\\r\n]/g, '');
    return `url("${escaped}")`;
  }
  return 'none';
}

export function toTintRgba(color, alpha = 0.16) {
  const s = String(color || '').trim();
  if (!s) return 'transparent';
  const hex6 = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(s);
  if (hex6) {
    const n = parseInt(hex6[1], 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  const hex3 = /^#([0-9a-f]{3})$/i.exec(s);
  if (hex3) {
    const [r, g, b] = hex3[1].split('').map((c) => parseInt(c + c, 16));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  const rgb = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*[\d.]+)?\s*\)$/i.exec(s);
  if (rgb) {
    return `rgba(${rgb[1]}, ${rgb[2]}, ${rgb[3]}, ${alpha})`;
  }
  return 'transparent';
}

function setBoxVars(style, prefix, cfgPrefix, config) {
  style.setProperty(`${prefix}-bg-color`, config[`${cfgPrefix}BackgroundColor`]);
  style.setProperty(`${prefix}-bg-image`, safeCssUrl(config[`${cfgPrefix}BackgroundImage`]));
  style.setProperty(`${prefix}-border-color`, config[`${cfgPrefix}BorderColor`]);
  style.setProperty(`${prefix}-border-radius`, `${config[`${cfgPrefix}BorderRadius`]}px`);
  style.setProperty(`${prefix}-border-width`, `${config[`${cfgPrefix}BorderWidth`]}px`);
  style.setProperty(`${prefix}-border-image`, safeCssUrl(config[`${cfgPrefix}BorderImage`]));
  style.setProperty(`${prefix}-slice`, String(config[`${cfgPrefix}SliceWidth`]));
  style.setProperty(`${prefix}-border-repeat`, config[`${cfgPrefix}BorderRepeat`]);
}

function ensureLink(doc, id, href) {
  if (!href) return;
  let link = doc.getElementById(id);
  if (!link) {
    link = doc.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    doc.head.appendChild(link);
  }
  if (link.href !== href) link.href = href;
}

export function applyOverlayStyles(doc, config) {
  const root = doc.documentElement.style;
  const font = config.fontName || 'Montserrat';

  root.setProperty('--ctc-font-name', `'${font.replace(/['\\\r\n]/g, '')}', sans-serif`);
  root.setProperty('--ctc-font-color', config.fontColor);
  root.setProperty('--ctc-font-weight', config.fontWeight);
  root.setProperty('--ctc-text-shadow', config.textShadow);
  root.setProperty('--ctc-font-size', `${config.fontSize}px`);
  root.setProperty('--ctc-emote-size', `${config.emoteSize}px`);
  root.setProperty('--ctc-emote-solo-size', `${config.emoteSoloSize}px`);
  root.setProperty('--ctc-gif-max-height', `${config.gifMaxHeight ?? 150}px`);
  root.setProperty('--ctc-avatar-size', `${config.avatarSize}px`);
  root.setProperty('--ctc-avatar-round', `${config.avatarRound}%`);
  root.setProperty('--ctc-show-avatar', config.showAvatar);
  root.setProperty('--ctc-display-badges', config.displayBadges);
  root.setProperty('--ctc-align-messages', config.alignMessages);
  root.setProperty('--ctc-text-same-line', config.textInSameLine);

  setBoxVars(root, '--ctc-msg', 'message', config);
  setBoxVars(root, '--ctc-user', 'userName', config);
  setBoxVars(root, '--ctc-text', 'text', config);

  root.setProperty('--ctc-sub-color', config.subColor);
  root.setProperty('--ctc-cheer-color', config.cheerColor);
  root.setProperty('--ctc-points-color', config.pointsColor);
  root.setProperty('--ctc-raid-color', config.raidColor);
  root.setProperty('--ctc-streak-color', config.streakColor);
  root.setProperty('--ctc-follow-color', config.followColor);
  root.setProperty('--ctc-highlight-color', config.highlightColor);
  root.setProperty('--ctc-first-color', config.firstMsgColor);
  const roleDefs = [
    ['vip', config.showVipHighlight, config.vipColor || 'rgba(224,5,185,1)'],
    ['mod', config.showModHighlight, config.modColor || 'rgba(0,173,3,1)'],
    ['broadcaster', config.showBroadcasterHighlight, config.broadcasterColor || 'rgba(233,25,22,1)'],
  ];
  for (const [role, enabled, color] of roleDefs) {
    doc.documentElement.dataset[`hl${role[0].toUpperCase()}${role.slice(1)}`] = enabled === 'no' ? 'no' : 'yes';
    root.setProperty(`--ctc-${role}-color`, color);
    root.setProperty(`--ctc-${role}-bg`, toTintRgba(color, 0.16));
  }

  ensureLink(
    doc,
    'ctc-google-font',
    `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@100;300;400;500;700;900&display=swap`
  );

  if (config.animationIn !== 'none' || config.animationOut !== 'none') {
    ensureLink(doc, 'ctc-animate-css', 'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css');
  }

  let customStyle = doc.getElementById('ctc-custom-css');
  if (!customStyle) {
    customStyle = doc.createElement('style');
    customStyle.id = 'ctc-custom-css';
    doc.head.appendChild(customStyle);
  }
  customStyle.textContent = config.customCSS || '';
}
