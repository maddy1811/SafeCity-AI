export const stats = [
  { label: 'Active Incidents', value: '247', change: '+12', trend: 'up', color: 'danger' },
  { label: 'Resolved Today', value: '1,842', change: '+8.3%', trend: 'up', color: 'success' },
  { label: 'Safety Score', value: '84.2', change: '+2.1', trend: 'up', color: 'electric' },
  { label: 'Response Time', value: '4.8m', change: '-0.6m', trend: 'down', color: 'cyan' },
];

export const incidents = [
  { id: 1, type: 'Theft', location: 'Downtown Market, Sector 4', time: '2 min ago', severity: 'high', status: 'active', coords: [40.7128, -74.0060], ai_tag: 'Pickpocket' },
  { id: 2, type: 'Traffic Accident', location: 'Highway 7, Near Exit 12', time: '8 min ago', severity: 'critical', status: 'responding', coords: [40.7200, -74.0100], ai_tag: 'Multi-vehicle collision' },
  { id: 3, type: 'Suspicious Activity', location: 'Park Avenue, Block 3', time: '15 min ago', severity: 'medium', status: 'active', coords: [40.7148, -74.0038], ai_tag: 'Unattended package' },
  { id: 4, type: 'Vandalism', location: 'East Side Mall', time: '32 min ago', severity: 'low', status: 'resolved', coords: [40.7050, -74.0120], ai_tag: 'Graffiti' },
  { id: 5, type: 'Medical Emergency', location: 'Central Station', time: '45 min ago', severity: 'critical', status: 'resolved', coords: [40.7520, -73.9770], ai_tag: 'Cardiac event' },
  { id: 6, type: 'Fire Hazard', location: 'Industrial Zone, Block 9', time: '1 hr ago', severity: 'high', status: 'resolved', coords: [40.7300, -74.0050], ai_tag: 'Electrical fire' },
];

export const weeklyData = [
  { day: 'Mon', incidents: 48, resolved: 44 },
  { day: 'Tue', incidents: 62, resolved: 58 },
  { day: 'Wed', incidents: 55, resolved: 53 },
  { day: 'Thu', incidents: 70, resolved: 65 },
  { day: 'Fri', incidents: 89, resolved: 82 },
  { day: 'Sat', incidents: 95, resolved: 88 },
  { day: 'Sun', incidents: 72, resolved: 69 },
];

export const categoryData = [
  { name: 'Theft', value: 35, color: '#EF4444' },
  { name: 'Traffic', value: 25, color: '#F59E0B' },
  { name: 'Vandalism', value: 18, color: '#A855F7' },
  { name: 'Assault', value: 12, color: '#EC4899' },
  { name: 'Other', value: 10, color: '#0EA5E9' },
];

export const hourlyData = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i.toString().padStart(2,'0')}:00`,
  risk: Math.round(20 + Math.sin((i - 6) * 0.5) * 15 + (i > 20 || i < 4 ? 30 : 0) + Math.random() * 10),
}));

export const notifications = [
  { id: 1, type: 'alert', title: 'Critical incident nearby', body: 'Traffic accident on Hwy 7 – emergency services dispatched', time: '2m ago', unread: true },
  { id: 2, type: 'info', title: 'AI Safety Insight', body: 'Downtown sector risk elevated due to event crowd', time: '18m ago', unread: true },
  { id: 3, type: 'success', title: 'Report resolved', body: 'Your report #1041 has been resolved by authorities', time: '1h ago', unread: false },
  { id: 4, type: 'warning', title: 'High risk zone active', body: 'East Market area flagged for increased patrol coverage', time: '2h ago', unread: false },
];

export const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'City Safety Director',
    org: 'Metro City Council',
    text: 'SafeCity AI has transformed how we respond to incidents. Response times have dropped 40% in six months.',
    avatar: 'SC',
    rating: 5,
  },
  {
    name: 'Marcus Williams',
    role: 'Police Chief',
    org: 'Downtown Precinct',
    text: 'The AI risk analysis gives our officers unprecedented situational awareness. This is the future of public safety.',
    avatar: 'MW',
    rating: 5,
  },
  {
    name: 'Priya Patel',
    role: 'Urban Planner',
    org: 'Smart City Initiative',
    text: 'Real-time heatmaps and predictive analytics have helped us redesign our entire patrol infrastructure.',
    avatar: 'PP',
    rating: 5,
  },
];

export const features = [
  {
    icon: 'Brain',
    title: 'AI-Powered Risk Analysis',
    description: 'Machine learning models analyze patterns across thousands of data points to predict and prevent incidents before they happen.',
    color: 'electric',
    metric: '94.2% accuracy',
  },
  {
    icon: 'Map',
    title: 'Real-Time Safety Map',
    description: 'Live heatmaps and incident markers across your entire city, updated every 30 seconds with verified reports.',
    color: 'cyan',
    metric: '30s refresh rate',
  },
  {
    icon: 'Zap',
    title: 'Emergency Response',
    description: 'One-tap SOS with automatic location sharing to all nearby emergency services simultaneously.',
    color: 'purple',
    metric: '< 90s dispatch',
  },
  {
    icon: 'Shield',
    title: 'Community Reports',
    description: 'Crowdsourced incident reporting with AI verification to filter noise and surface genuine threats.',
    color: 'success',
    metric: '3.2M reports/month',
  },
  {
    icon: 'BarChart3',
    title: 'Analytics Dashboard',
    description: 'Deep-dive analytics for city officials with trend analysis, hotspot detection, and predictive forecasting.',
    color: 'warning',
    metric: 'Real-time data',
  },
  {
    icon: 'Bell',
    title: 'Smart Alerts',
    description: 'Personalized notifications based on your location, travel routes, and risk tolerance preferences.',
    color: 'electric',
    metric: '< 3s alert time',
  },
];

export const emergencyContacts = [
  { name: 'Police', number: '911', icon: 'Shield', color: '#3B82F6', eta: '4 min' },
  { name: 'Fire Dept.', number: '911', icon: 'Flame', color: '#EF4444', eta: '6 min' },
  { name: 'Ambulance', number: '911', icon: 'Heart', color: '#10B981', eta: '5 min' },
  { name: 'Crisis Line', number: '988', icon: 'Phone', color: '#A855F7', eta: 'Immediate' },
];

export const nearbyServices = [
  { name: 'Metro General Hospital', distance: '0.4 mi', type: 'Hospital', open: true },
  { name: 'Police Station – 4th Precinct', distance: '0.7 mi', type: 'Police', open: true },
  { name: 'Fire Station #12', distance: '1.1 mi', type: 'Fire', open: true },
  { name: 'Urgent Care Center', distance: '1.3 mi', type: 'Medical', open: true },
];
