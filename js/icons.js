/* Shared presentation for icon labels. Translated words remain in the data. */
const Icons = (() => {
  const ns = 'http://www.w3.org/2000/svg';
  const emoji = /(?:\p{Regional_Indicator}{2}|(?![©®™])\p{Extended_Pictographic}[\uFE0E\uFE0F]?(?:\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}[\uFE0E\uFE0F]?(?:\p{Emoji_Modifier})?)*)/gu;
  const groups = {
    'c-1': '✈ 🛬 🛫', 'c-2': '⚡', 'c-3': '🆔 🛂 📄 🪪', 'c-4': '🏠 🏡 🏘 🏢 🏙',
    'c-5': '💰 💵 💶 💳 🏦 💸', 'c-6': '🏥 🩺 💊 🧑‍⚕️ 👨‍⚕️ 👩‍⚕️ 🚑',
    'c-7': '👶 👧 🧒 👨‍👩‍👧‍👦 👪', 'c-8': '🎓 📖 📚 🏫', 'c-9': '💼 👩‍💼',
    'c-10': '🚀 🏗', 'c-11': '🚲 🚴', 'c-12': '🗣 💬 💭', 'c-13': '🕯 🧊',
    'c-14': '❤ 💛 💙 💚 💕 💑', 'c-15': '🌱 🌿 🍃 🧘', 'c-16': '⚖ 🏛 👮',
    'i-bjorn': '🛡 🪖', 'i-check': '✅ ☑ ✓ ✔', 'i-close': '❌ ✕ ×',
    'i-language': '🌐 🌍 🌎 🌏', 'i-warning': '⚠ 🚨 ❗', 'i-info': 'ℹ 💡',
    'i-star': '⭐ 🌟 ✨ ✦ 🎉 🏆 🥇 🥈 🥉 🎊 👑', 'i-search': '🔍 🔎 🤷',
    'i-edit': '✏ 🖊 ✍', 'i-save': '💾', 'i-trash': '🗑', 'i-print': '🖨',
    'i-copy': '📋 📑 📝 📁 📂 📜', 'i-lock': '🔐 🔒 🔑', 'i-phone': '📱 📞 ☎',
    'i-mail': '📬 📮 ✉ 📧', 'i-person': '👤 👥 🧑 🙋 🧍 👴', 'i-target': '🎯',
    'i-clock': '⏱ ⏰ 🕐 🕒 ⌛ ⏳', 'i-download': '⬇',
    'i-sun': '☀ 🔆 🌅 🌇', 'i-cloud': '☁ 🌤 ⛅ 🌫', 'i-rain': '🌧 🌦 ⛈ ☂ ☔ 🌨 ❄',
    'i-wind': '💨 🌬', 'i-temperature': '🌡', 'i-exchange': '💱 📈 📉 📊',
    'i-train': '🚌 🚉 🚆 🚇 🚊 🚍 🚗 🚙 🚕', 'i-calendar': '📅 🗓',
    'i-food': '🥦 🍳 🍝 🍽 🛒 🍞 ☕', 'i-media': '🎬 🎧 🏋 🎵',
    'i-like': '👍', 'i-dislike': '👎', 'i-tools': '⚙ 🔧 🛠', 'i-flag': '🇩🇰',
    't-kommune': '📍', 'i-flower': '🌸', 'i-help': '❓',
    'i-family': '👨‍👩‍👧 👨‍👩‍👶 👫', 'i-bag': '🎒',
    'i-map': '🗺', 'i-tooth': '🦷', 'i-mind': '🧠',
    'i-bottle': '🍼', 'i-handshake': '🤝',
    'i-volume': '🔊', 'i-tent': '🎪', 'i-rainbow': '🌈', 'i-waves': '🌊',
    'i-ball': '⚽', 'i-tree': '🌳', 'i-refresh': '🔄',
    'i-theme': '🌙', 'i-shield': '⚔'
  };
  const lookup = new Map();
  const normal = value => value.replace(/[\uFE0E\uFE0F]/g, '');
  Object.entries(groups).forEach(([id, values]) => values.split(' ').forEach(value => lookup.set(normal(value), id)));
  const svg = (id, flip = false) => {
    const node = document.createElementNS(ns, 'svg');
    node.setAttribute('class', `icon${flip ? ' flip' : ''}`);
    node.setAttribute('aria-hidden', 'true');
    node.setAttribute('focusable', 'false');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', `#${id}`);
    node.append(use);
    return node;
  };
  const strip = text => String(text).replace(new RegExp(`^\\s*(?:${emoji.source})\\s*`, 'u'), '');
  const decorateText = node => {
    const parent = node.parentElement;
    if (!parent || parent.closest('script, style, svg, textarea, .bjorn-bubble, .msg-bubble, .footer-made')) return;
    const text = node.nodeValue;
    if (!text.trim()) return;
    const matches = [...text.matchAll(emoji)];
    if (!matches.length) {
      if (parent.closest('button, .ch-end-arrow, .section-toggle-arrow, .sri-arrow, .check-box, .rail-check, .toast')) {
        const symbols = [...text.matchAll(/[→←▼›‹✕×✓✔✦]/gu)];
        if (!symbols.length) return;
        const fragment = document.createDocumentFragment();
        let cursor = 0;
        for (const match of symbols) {
          fragment.append(document.createTextNode(text.slice(cursor, match.index)));
          const symbol = match[0];
          const id = /[✓✔]/.test(symbol) ? 'i-check' : /[✕×]/.test(symbol) ? 'i-close' : /✦/.test(symbol) ? 'i-star' : /[▼›‹]/.test(symbol) ? 'i-chevron' : 'i-arrow';
          const directional = symbol !== '▼' && (id === 'i-chevron' || id === 'i-arrow');
          const icon = svg(id, directional);
          const rtl = document.documentElement.dir === 'rtl';
          if (directional && ((symbol === '←' || symbol === '‹') !== rtl)) icon.classList.add('icon-back');
          if (symbol === '▼') icon.classList.add('icon-down');
          fragment.append(icon);
          cursor = match.index + symbol.length;
        }
        fragment.append(document.createTextNode(text.slice(cursor)));
        node.replaceWith(fragment);
      }
      return;
    }
    const pure = !text.replace(emoji, '').trim();
    const control = parent.closest('button, option, .xp-rank, .xp-motivate, .toast, .result-hero');
    const first = matches[0];
    if (!pure && !control && text.slice(0, first.index).trim()) return;
    if (parent.closest('option, .lang-btn')) {
      node.nodeValue = strip(text);
      return;
    }
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of matches) {
      if (!pure && !control && match !== first) break;
      fragment.append(document.createTextNode(text.slice(cursor, match.index)));
      let id = lookup.get(normal(match[0])) || (/\p{Regional_Indicator}/u.test(match[0]) ? 'i-language' : 'i-info');
      if (normal(match[0]) === '🛡' && !parent.closest('[class*="bjorn"], [class*="avatar"]')) id = 'i-shield';
      fragment.append(svg(id));
      cursor = match.index + match[0].length;
    }
    fragment.append(document.createTextNode(text.slice(cursor)));
    node.replaceWith(fragment);
  };
  const decorate = root => {
    if (root.nodeType === Node.TEXT_NODE) { decorateText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest('svg, script, style')) return;
    const labels = [...root.querySelectorAll('.callout-warning, .ch-preview-time, .wiz-opt')];
    if (root.matches('.callout-warning, .ch-preview-time, .wiz-opt')) labels.push(root);
    labels.forEach(label => {
      if (label.querySelector(':scope > .icon-leading, :scope > .icon-choice')) return;
      const choice = label.matches('.wiz-opt');
      const id = choice ? 'i-check' : label.matches('.callout-warning') ? 'i-warning' : 'i-clock';
      const mark = svg(id);
      mark.classList.add(choice ? 'icon-choice' : 'icon-leading');
      label.prepend(mark);
    });
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(decorateText);
  };
  // What a direct call has just walked (a chapter drawn in one go) is not walked again when the observer reports it.
  const walked = new WeakSet();
  const decorateNow = root => {
    decorate(root);
    if (root.nodeType === Node.ELEMENT_NODE) root.childNodes.forEach(node => walked.add(node));
  };
  document.addEventListener('DOMContentLoaded', () => {
    decorate(document.body);
    new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') decorate(record.target);
        else record.addedNodes.forEach(node => { if (walked.has(node)) walked.delete(node); else decorate(node); });
      }
    }).observe(document.body, {subtree:true, childList:true, characterData:true});
  });
  return {svg, strip, decorate: decorateNow};
})();
