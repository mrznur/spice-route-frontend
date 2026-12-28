import { BarChart3, GitBranch, MessageSquare, QrCode } from "lucide-react";

export const features = [
  { eyebrow: "COLLECT FEEDBACK", title: "QR feedback at each table", description: "Guests scan a table QR code and leave a rating and optional comment in their browser.", icon: QrCode },
  { eyebrow: "REVIEW RESPONSES", title: "Guest comments in one place", description: "Read guest ratings and comments from the restaurant dashboard.", icon: MessageSquare },
  { eyebrow: "TRACK PERFORMANCE", title: "Ratings and activity", description: "Review feedback volume, average ratings and changes over time.", icon: BarChart3 },
  { eyebrow: "REVIEW COMMON TOPICS", title: "Feedback summaries", description: "See positive comments, recurring concerns and topics worth reviewing.", icon: MessageSquare },
  { eyebrow: "MANAGE LOCATIONS", title: "Manage every branch", description: "Review branch activity and keep manager access tied to assigned locations.", icon: GitBranch },
];

export const feedbackRows = [
  ["Guest visit", "Positive", "5.0"],
  ["Food quality", "Positive", "4.8"],
];

export const insightRows = [
  ["Positive feedback", "Guests appreciate friendly service."],
  ["Common concern", "Some guests mention waiting time."],
  ["Worth reviewing", "Check waiting times during busy hours."],
];

export const branches = [
  ["Main branch", "Feedback overview"],
  ["Uttara branch", "Branch performance"],
  ["Dhanmondi branch", "Branch performance"],
];

export const chartBars = [35, 55, 42, 72, 60, 88, 68, 95, 75, 100, 83, 92];
