import {
  BarChart3,
  BrainCircuit,
  GitBranch,
  MessageSquare,
  QrCode,
} from 'lucide-react';

export const features = [
  {
    eyebrow: 'COLLECT FEEDBACK',
    title: 'QR-based guest feedback',
    description:
      'Guests scan a table QR code and share their experience without installing an app.',
    icon: QrCode,
  },
  {
    eyebrow: 'MONITOR FEEDBACK',
    title: 'Every response in one place',
    description:
      'Review customer ratings, comments, and sentiment from a centralized workspace.',
    icon: MessageSquare,
  },
  {
    eyebrow: 'UNDERSTAND PERFORMANCE',
    title: 'Restaurant analytics',
    description:
      'Follow feedback activity, customer sentiment, and restaurant performance.',
    icon: BarChart3,
  },
  {
    eyebrow: 'AI-POWERED INSIGHTS',
    title: 'Understand what matters',
    description:
      'Discover recurring complaints, positive feedback, and practical improvement ideas.',
    icon: BrainCircuit,
  },
  {
    eyebrow: 'MULTI-BRANCH MANAGEMENT',
    title: 'Every branch connected',
    description:
      'Bring branch operations and customer feedback together in one restaurant workspace.',
    icon: GitBranch,
  },
];

export const feedbackRows = [
  ['Guest experience', 'Positive', '5.0'],
  ['Food quality', 'Positive', '4.8'],
];

export const insightRows = [
  ['Positive feedback', 'Guests appreciate staff friendliness.'],
  ['Recurring issue', 'Some guests mention waiting time.'],
  ['Suggested action', 'Review peak-hour staffing.'],
];

export const branches = [
  ['Main branch', 'Feedback overview'],
  ['Uttara branch', 'Branch performance'],
  ['Dhanmondi branch', 'Branch performance'],
];

export const chartBars = [35, 55, 42, 72, 60, 88, 68, 95, 75, 100, 83, 92];
