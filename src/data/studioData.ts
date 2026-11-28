export type TeamIconKey =
  | 'code'
  | 'organizer'
  | 'database'
  | 'palette'
  | 'gamepad'
  | 'brain'
  | 'users'
  | 'megaphone';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  summary: string;
  responsibilities: string[];
  projectImpact: string;
  icon: TeamIconKey;
  isLeader?: boolean;
  accentHue: 'emerald' | 'steel';
}

export interface GameMechanic {
  id: string;
  title: string;
  summary: string;
  nodeHeight: number;
  nodeColor: string;
  coordinates: [number, number];
}

export interface ProjectDetailBlock {
  label: string;
  value: string;
  description: string;
}

export interface SocialChannel {
  id: string;
  platform: 'Facebook' | 'YouTube' | 'Instagram';
  handles: string[];
}

export const STUDIO_INFO = {
  name: 'DRAG',
  subName: 'INNOVATION STUDIO',
  aliases: 'DRAG Innovation Studio (also known as Drag Innovation Studios)',
  tagline: 'Drag -> Drop -> Innovation',
  description:
    'DRAG Innovation Studio (also known as Drag Innovation Studios) is an indie game development and social content creator team focused on turning game concepts into playable titles.',
  overviewPillars: [
    {
      title: 'Game Development',
      detail:
        'The team works across development, design, testing, and ideation to build games, including an announced political strategy title called Kingmaker of Indian Politics.',
    },
    {
      title: 'Social & Gaming Content',
      detail:
        'We post gaming memes, relatable gamer reels, and short-form game development updates across social platforms.',
    },
  ],
  officialChannels: [
    {
      id: 'facebook',
      platform: 'Facebook',
      handles: ['Drag Innovation'],
    },
    {
      id: 'youtube',
      platform: 'YouTube',
      handles: ['Drag Innovation'],
    },
    {
      id: 'instagram',
      platform: 'Instagram',
      handles: ['Drag Innovation Studio', 'Drag Innovation Studios'],
    },
  ] as SocialChannel[],
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'akash-k',
    name: 'Akash K',
    role: 'CEO & Lead Developer',
    summary:
      'Founder and technical director steering DRAG Innovation Studio from concept architecture to playable cross-platform release.',
    responsibilities: [
      'Sets studio vision, game direction, and engineering quality standards.',
      'Builds core interactive rendering, gameplay loops, and multi-device performance pipelines.',
      'Guides coordination across backend, visual art, QA, and strategic advisors.',
    ],
    projectImpact:
      'Architects the tactical constituency engine and zero-lag adaptive runtime for Kingmaker of Indian Politics.',
    icon: 'code',
    isLeader: true,
    accentHue: 'emerald',
  },
  {
    id: 'premjeet-singha',
    name: 'Premjeet Singha',
    role: 'Organizer',
    summary:
      'Studio operations lead keeping sprints structured, deliverables aligned, and team momentum consistent.',
    responsibilities: [
      'Coordinates weekly schedules, task ownership, and milestone reviews.',
      'Aligns engineering, design, testing, and advisory feedback loops.',
      'Tracks release readiness and removes workflow bottlenecks.',
    ],
    projectImpact:
      'Manages production phases and playtest review cycles for King Makers of Indian Politics.',
    icon: 'organizer',
    accentHue: 'steel',
  },
  {
    id: 'millennium-singha',
    name: 'Millennium Singha',
    role: 'Backend Developer',
    summary:
      'Server and data engineer responsible for persistent campaign state, APIs, and reliable synchronization.',
    responsibilities: [
      'Designs scalable backend services, databases, and state persistence.',
      'Builds low-latency endpoints for campaign turns and player telemetry.',
      'Ensures data integrity, fault tolerance, and secure server operations.',
    ],
    projectImpact:
      'Powers faction state storage, campaign history, and multiplayer synchronization infrastructure.',
    icon: 'database',
    accentHue: 'emerald',
  },
  {
    id: 'govi',
    name: 'Govi',
    role: 'Poster Designer',
    summary:
      'Visual poster and key-art creator defining the studio aesthetic and promotional identity.',
    responsibilities: [
      'Designs official studio posters, character/faction key visuals, and banners.',
      'Shapes color hierarchy, emblem treatments, and campaign typography.',
      'Produces launch-ready promotional graphics for social and store fronts.',
    ],
    projectImpact:
      'Creates key promotional posters and faction visual assets for King Makers of Indian Politics.',
    icon: 'palette',
    accentHue: 'steel',
  },
  {
    id: 'raghav',
    name: 'Raghav',
    role: 'Game Tester',
    summary:
      'Quality assurance lead verifying gameplay balance, edge-case behavior, and lag-free frame pacing.',
    responsibilities: [
      'Runs structured playtest passes across desktop, mobile, and low-spec devices.',
      'Identifies logic bugs, UI regressions, and coalition balance exploits.',
      'Verifies touch responsiveness, keyboard controls, and release stability.',
    ],
    projectImpact:
      'Stress-tests constituency mechanics, turn logic, and multi-device responsiveness across builds.',
    icon: 'gamepad',
    accentHue: 'emerald',
  },
  {
    id: 'swapnil-shukla',
    name: 'Swapnil Shukla',
    role: 'Game Advisor',
    summary:
      'Political strategy advisor ensuring gameplay systems reflect authentic coalition dynamics and realism.',
    responsibilities: [
      'Advises on Indian electoral structures, swing dynamics, and alliance incentives.',
      'Reviews political scenarios, crisis events, and policy trade-offs.',
      'Helps translate real-world strategy tension into clear turn-based rules.',
    ],
    projectImpact:
      'Shapes coalition bargaining mechanics, constituency dynamics, and authentic campaign decisions.',
    icon: 'brain',
    accentHue: 'steel',
  },
  {
    id: 'bala',
    name: 'Bala',
    role: 'Game Advisor',
    summary:
      'Player-experience and strategy advisor focused on pacing, onboarding clarity, and replayability.',
    responsibilities: [
      'Evaluates early-game onboarding and strategic readability for new players.',
      'Advises on mid-game tension, comeback mechanics, and progression balance.',
      'Reviews UI clarity so complex political data feels intuitive to command.',
    ],
    projectImpact:
      'Refines player progression loops, strategic pacing, and replayable scenario design.',
    icon: 'users',
    accentHue: 'emerald',
  },
  {
    id: 'abhinav',
    name: 'Abhinav',
    role: 'Social Media',
    summary:
      'Community and outreach lead connecting players, playtesters, and fans with DRAG Innovation Studio.',
    responsibilities: [
      'Manages official studio channels, devlog announcements, and teaser drops.',
      'Gathers player feedback from community discussions to inform updates.',
      'Drives audience growth and launch visibility for studio projects.',
    ],
    projectImpact:
      'Leads community engagement, playtest invitations, and launch campaigns for King Makers of Indian Politics.',
    icon: 'megaphone',
    accentHue: 'steel',
  },
];

export const FLAGSHIP_GAME = {
  title: 'Kingmaker of Indian Politics',
  genre: 'Political Strategy & Coalition Simulation',
  status: 'Announced Flagship Title',
  summary:
    'Command alliances, outmaneuver rival fronts across constituencies, and balance public sentiment in an upcoming political strategy title engineered to run smoothly across desktop, mobile, and web.',
  imageSrc: './images/king-makers-keyart.jpg',
  projectDetails: [
    {
      label: 'Core Loop',
      value: 'Turn & Real-Time Strategy',
      description:
        'Plan regional rallies, negotiate ministry shares, react to live media waves, and secure a parliamentary majority.',
    },
    {
      label: 'Target Platforms',
      value: 'PC, Mobile & Web',
      description:
        'Built with adaptive detail scaling and responsive touch + keyboard controls for lag-free play across devices.',
    },
    {
      label: 'Architecture',
      value: 'React + Spatial Engine + Cloud State',
      description:
        'Combines hardware-aware interactive graphics with persistent campaign state and balanced strategic simulation rules.',
    },
  ] as ProjectDetailBlock[],
  mechanics: [
    {
      id: 'coalition',
      title: 'Coalition Diplomacy',
      summary:
        'Negotiate fragile pre-poll and post-poll pacts where every ministry promise shifts faction loyalty.',
      nodeHeight: 1.65,
      nodeColor: '#24DC6D',
      coordinates: [-1.1, 0.35],
    },
    {
      id: 'constituency',
      title: 'Constituency Grid',
      summary:
        'Read regional swing dynamics across tactical constituency zones, deploying rallies and manifesto shifts where seats flip.',
      nodeHeight: 2.1,
      nodeColor: '#137A3D',
      coordinates: [0.0, -0.2],
    },
    {
      id: 'campaign',
      title: 'Media & Momentum',
      summary:
        'Respond to breaking debates, investigative stories, and grassroots waves before polling day locks in.',
      nodeHeight: 1.35,
      nodeColor: '#4ADE80',
      coordinates: [1.15, 0.45],
    },
    {
      id: 'governance',
      title: 'Parliamentary Floor',
      summary:
        'Pass high-stakes bills under coalition pressure while defending your majority against floor tests.',
      nodeHeight: 1.85,
      nodeColor: '#166534',
      coordinates: [0.25, 1.05],
    },
  ] as GameMechanic[],
};
