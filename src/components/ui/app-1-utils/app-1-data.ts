const placeholderAvatar = (initials: string) =>
  `data:image/svg+xml;base64,${btoa(`
<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" fill="#7A0E22" rx="50" ry="50"/>
  <text x="50" y="55" text-anchor="middle" fill="white" font-size="24" font-weight="600" font-family="system-ui">${initials}</text>
</svg>
`)}`;

export const app1User = {
  name: 'John Doe',
  avatar: placeholderAvatar('JD'),
  initials: 'JD',
};

export const app1ChartConfig = {
  opened: {
    label: 'Opened',
    color: 'hsl(var(--chart-1))',
  },
  completed: {
    label: 'Completed',
    color: 'hsl(var(--chart-2))',
  },
};

export const app1Chart = [
  { week: 'Week 1', opened: 12, completed: 8 },
  { week: 'Week 2', opened: 19, completed: 12 },
  { week: 'Week 3', opened: 8, completed: 15 },
  { week: 'Week 4', opened: 22, completed: 18 },
  { week: 'Week 5', opened: 15, completed: 20 },
  { week: 'Week 6', opened: 25, completed: 22 },
  { week: 'Week 7', opened: 18, completed: 25 },
  { week: 'Week 8', opened: 20, completed: 28 },
];

export const app1Projects = [
  {
    id: '1',
    name: 'Website Redesign',
    description: 'Redesign the company website with new branding',
    status: 'In progress',
    progress: 65,
    dueDate: 'Mar 15, 2024',
    team: [
      { name: 'Sarah Chen', initials: 'SC', avatar: placeholderAvatar('SC') },
      { name: 'Mike Johnson', initials: 'MJ', avatar: placeholderAvatar('MJ') },
      { name: 'Emily Davis', initials: 'ED', avatar: placeholderAvatar('ED') },
    ],
  },
  {
    id: '2',
    name: 'Mobile App Launch',
    description: 'Launch the new mobile application for iOS and Android',
    status: 'In review',
    progress: 90,
    dueDate: 'Mar 10, 2024',
    team: [
      { name: 'Alex Wilson', initials: 'AW', avatar: placeholderAvatar('AW') },
      { name: 'Lisa Brown', initials: 'LB', avatar: placeholderAvatar('LB') },
    ],
  },
  {
    id: '3',
    name: 'API Integration',
    description: 'Integrate third-party payment gateway',
    status: 'Planning',
    progress: 25,
    dueDate: 'Mar 25, 2024',
    team: [
      { name: 'David Lee', initials: 'DL', avatar: placeholderAvatar('DL') },
    ],
  },
];

export const app1Activity = [
  {
    id: '1',
    person: { name: 'Sarah Chen', initials: 'SC', avatar: placeholderAvatar('SC') },
    action: 'completed task "Design homepage hero section"',
    time: '2 hours ago',
  },
  {
    id: '2',
    person: { name: 'Mike Johnson', initials: 'MJ', avatar: placeholderAvatar('MJ') },
    action: 'commented on "Mobile App Launch" project',
    time: '4 hours ago',
  },
  {
    id: '3',
    person: { name: 'Emily Davis', initials: 'ED', avatar: placeholderAvatar('ED') },
    action: 'created pull request #247',
    time: '6 hours ago',
  },
  {
    id: '4',
    person: { name: 'Alex Wilson', initials: 'AW', avatar: placeholderAvatar('AW') },
    action: 'merged branch "feature/payment" into main',
    time: 'Yesterday',
  },
  {
    id: '5',
    person: { name: 'Lisa Brown', initials: 'LB', avatar: placeholderAvatar('LB') },
    action: 'assigned to "API Integration" project',
    time: 'Yesterday',
  },
];