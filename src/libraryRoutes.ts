export const tabs = {
  listen: 'Listening',
  read: 'Reading',
  music: 'Music',
  vocab: 'Word sets',
  grammar: 'Grammar',
  saved: 'Saved',
} as const;
export type Tab = keyof typeof tabs;
export const tabKeys = Object.keys(tabs) as Tab[];
export const levels = ['a1', 'a2', 'b1', 'b2', 'c1'];
export const modes = {
  listen: ['dictation', 'Free listening', 'Dictation'],
  read: ['quiz', 'Free reading', 'With questions'],
  saved: ['phrases', 'Materials', 'Phrases'],
} as const;
const legacyTabLabels: Record<Tab, string> = {
  listen: 'Nghe',
  read: 'Đọc',
  music: 'Nhạc',
  vocab: 'Bộ từ',
  grammar: 'Ngữ pháp',
  saved: 'Đã lưu',
};
export function tabKey(value: string | null): Tab {
  return tabKeys.find((key) => key === value || tabs[key] === value || legacyTabLabels[key] === value) ?? 'listen';
}
export const skills = {
  vocabulary: ['vocab', 'vocab'],
  grammar: ['grammar', 'grammar'],
  reading: ['quiz', 'read'],
  listening: ['dictation', 'listen'],
} as const;
export type Skill = keyof typeof skills;
export const skillKeys = Object.keys(skills) as Skill[];
export function skillList(skill: Skill, level?: string, search = '') {
  const [kind, tab] = skills[skill];
  const params = new URLSearchParams(search);
  params.set('tab', tab);
  if (kind !== tab) params.set('mode', kind);
  else params.delete('mode');
  if (level) params.set('level', level.toLowerCase());
  return '/library?' + params;
}
export function skillUrl(skill: Skill, level: string, id: string) {
  return (
    '/library/' +
    skills[skill][0] +
    '/' +
    encodeURIComponent(level.toLowerCase()) +
    '/' +
    encodeURIComponent(id)
  );
}
export const listenUrl = (id: string) => '/library/listen/' + encodeURIComponent(id);
export const trialUrl = (id: string) => '/progress/trials/listening/' + encodeURIComponent(id);

export function migrateLibraryUrl(url: string) {
  if (url.startsWith('https://lyrloop.com/?song='))
    return '/library/music/' + encodeURIComponent(url.slice('https://lyrloop.com/?song='.length));
  const [path, query = ''] = url.split('?');
  const [, root, level, id] = path.replace(/\/+$/, '').split('/');
  const params = new URLSearchParams(query);
  if (root?.toLowerCase() === 'listening' && level?.toLowerCase() === 'podcasts') {
    const task = params.get('task');
    if (params.get('practice') === 'today') return task ? trialUrl(task) : '/curriculum';
    const episode = params.get('episode');
    if (episode) return listenUrl(episode);
    params.set('tab', 'listen');
    return '/library?' + params;
  }
  const skill = skillKeys.find((k) => k === root?.toLowerCase());
  if (!skill) return url;
  if (id) {
    try {
      return skillUrl(skill, level, decodeURIComponent(id)) + (query ? '?' + query : '');
    } catch {
      return skillList(skill, level);
    }
  }
  return skillList(skill, level, query);
}

// Keep the same time-series key for a lesson opened via either URL.
export function practiceKey(path: string) {
  const match = /^\/library\/([a-z]+)\/([\w-]+)\/([\w.-]+)\/?$/.exec(path);
  const skill = skillKeys.find((k) => skills[k][0] === match?.[1]);
  if (match && skill) return 'practice:/' + skill + '/' + match[2] + '/' + match[3];
  if (/^\/(?:grammar|vocabulary|listening|reading)\/[\w-]+\/[\w-]+$/.test(path))
    return 'practice:' + path;
}
export function libraryBack(
  state: { origin?: string; librarySearch?: string } | null,
  fallback: string,
) {
  if (state?.origin === 'today') return { url: '/', label: 'Back to Today' };
  const url =
    typeof state?.librarySearch === 'string' ? '/library?' + state.librarySearch : fallback;
  const tab = tabKey(new URLSearchParams(url.split('?')[1]).get('tab'));
  return { url, label: 'Back to ' + tabs[tab] };
}
