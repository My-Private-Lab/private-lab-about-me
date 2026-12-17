export type CourtCountStageId = 'brackets' | 'schedule' | 'scoring';

export const courtCountProject = {
  id: 'courtcount',
  name: 'CourtCount',
  badge: 'CTO',
  url: 'https://courtcount.ru',
  domain: 'courtcount.ru',
  casePath: '/projects#courtcount',
  howPath: '/projects#courtcount-how',
  howAnchorId: 'courtcount-how',
  stageIds: ['brackets', 'schedule', 'scoring'] as readonly CourtCountStageId[],
} as const;

export const shelflyProject = {
  id: 'shelfly',
  name: 'Shelfly',
  url: 'https://shelfly.ru',
  domain: 'shelfly.ru',
  casePath: '/projects#shelfly',
} as const;
