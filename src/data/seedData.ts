import {
  Institution,
  User,
  Department,
  Program,
  Student,
  Faculty,
  Activity,
  Achievement,
  Evidence,
  CriterionMetric,
  ComplianceItem,
  AIInsight,
  NotificationItem,
  AuditLog,
  DocumentRecord,
  VerificationRequest,
  ApprovalStep,
  InstitutionalEvent,
  AccreditationEvidenceRecord
} from '../types';

export const initialInstitution: Institution = {
  id: 'inst-001',
  name: 'Nova Institute of Technology',
  code: 'NIT-2026',
  type: 'Autonomous Engineering Institution',
  location: 'Bengaluru, Karnataka, India',
  academicYear: '2025-2026',
  accreditationStatus: 'NAAC A+ Grade (Cycle 2)',
  readinessScore: 86,
  evidenceCoverage: 84,
  activityCompletionRate: 91,
  verificationRate: 88,
  complianceRate: 82,
  createdAt: '2024-01-15T09:00:00Z'
};

export const demoUsers: User[] = [
  {
    id: 'user-001',
    name: 'Dr. Rajeshwari Sharma',
    email: 'principal@nova.edu.in',
    role: 'principal',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    designation: 'Principal & Professor of CSE'
  },
  {
    id: 'user-002',
    name: 'Dr. Ananth Padmanabhan',
    email: 'registrar@nova.edu.in',
    role: 'registrar',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    designation: 'Registrar & Academic Dean'
  },
  {
    id: 'user-003',
    name: 'Prof. Sunita Venkataraman',
    email: 'iqac@nova.edu.in',
    role: 'iqac_coordinator',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    designation: 'IQAC Chief Coordinator'
  },
  {
    id: 'user-004',
    name: 'Dr. Vikramaditya Kulkarni',
    email: 'hod.cse@nova.edu.in',
    role: 'hod',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    designation: 'HOD, Dept of CSE'
  },
  {
    id: 'user-005',
    name: 'Dr. Meenakshi Sundaram',
    email: 'faculty.aids@nova.edu.in',
    role: 'faculty',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    designation: 'Associate Professor, AI & DS'
  },
  {
    id: 'user-006',
    name: 'Col. Suresh Kumar (Retd)',
    email: 'accreditation@nova.edu.in',
    role: 'accreditation_officer',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    designation: 'Chief Accreditation & Audit Officer'
  },
  {
    id: 'user-007',
    name: 'System Admin',
    email: 'admin@nova.edu.in',
    role: 'super_admin',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    designation: 'Enterprise System Administrator'
  },
  {
    id: 'user-008',
    name: 'Administrative Officer',
    email: 'office@nova.edu.in',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    designation: 'Institutional Admin Officer'
  },
  {
    id: 'user-009',
    name: 'Aarav Ravichandran',
    email: 'aarav.r@student.nova.edu.in',
    role: 'student',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    registerNumber: '1NIT22CS001',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    designation: 'B.Tech CSE (3rd Year)'
  }
];

export const initialDepartments: Department[] = [
  {
    id: 'dept-cse',
    name: 'Computer Science & Engineering',
    code: 'CSE',
    hodName: 'Dr. Vikramaditya Kulkarni',
    hodId: 'user-004',
    facultyCount: 38,
    studentCount: 720,
    activityCount: 42,
    evidenceCompletionRate: 92,
    performanceScore: 94
  },
  {
    id: 'dept-aids',
    name: 'Artificial Intelligence & Data Science',
    code: 'AI&DS',
    hodName: 'Dr. Preeti Deshmukh',
    hodId: 'faculty-aids-hod',
    facultyCount: 24,
    studentCount: 480,
    activityCount: 36,
    evidenceCompletionRate: 88,
    performanceScore: 91
  },
  {
    id: 'dept-ece',
    name: 'Electronics & Communication Engineering',
    code: 'ECE',
    hodName: 'Dr. Ranganathan Swaminathan',
    hodId: 'faculty-ece-hod',
    facultyCount: 32,
    studentCount: 600,
    activityCount: 30,
    evidenceCompletionRate: 84,
    performanceScore: 86
  },
  {
    id: 'dept-me',
    name: 'Mechanical Engineering',
    code: 'ME',
    hodName: 'Dr. Arvind Mahadevan',
    hodId: 'faculty-me-hod',
    facultyCount: 26,
    studentCount: 420,
    activityCount: 24,
    evidenceCompletionRate: 78,
    performanceScore: 80
  },
  {
    id: 'dept-ce',
    name: 'Civil Engineering',
    code: 'CE',
    hodName: 'Dr. Nithya Ramachandran',
    hodId: 'faculty-ce-hod',
    facultyCount: 20,
    studentCount: 300,
    activityCount: 18,
    evidenceCompletionRate: 75,
    performanceScore: 78
  },
  {
    id: 'dept-mba',
    name: 'Management Studies',
    code: 'MBA',
    hodName: 'Dr. Siddharth Merchant',
    hodId: 'faculty-mba-hod',
    facultyCount: 18,
    studentCount: 240,
    activityCount: 28,
    evidenceCompletionRate: 90,
    performanceScore: 89
  }
];

export const initialPrograms: Program[] = [
  {
    id: 'prog-001',
    name: 'B.Tech in Computer Science & Engineering',
    code: 'BT-CSE',
    degree: 'B.Tech',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    duration: '4 Years',
    intake: 180,
    academicYear: '2025-2026'
  },
  {
    id: 'prog-002',
    name: 'B.Tech in Artificial Intelligence & Data Science',
    code: 'BT-AIDS',
    degree: 'B.Tech',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    duration: '4 Years',
    intake: 120,
    academicYear: '2025-2026'
  },
  {
    id: 'prog-003',
    name: 'B.Tech in Electronics & Communication',
    code: 'BT-ECE',
    degree: 'B.Tech',
    departmentId: 'dept-ece',
    departmentName: 'Electronics & Communication Engineering',
    duration: '4 Years',
    intake: 150,
    academicYear: '2025-2026'
  },
  {
    id: 'prog-004',
    name: 'Master of Business Administration',
    code: 'MBA-GEN',
    degree: 'MBA',
    departmentId: 'dept-mba',
    departmentName: 'Management Studies',
    duration: '2 Years',
    intake: 120,
    academicYear: '2025-2026'
  }
];

export const initialStudents: Student[] = [
  {
    id: 'std-101',
    name: 'Aarav Ravichandran',
    registerNumber: '1NIT22CS001',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    programId: 'prog-001',
    programName: 'B.Tech in Computer Science & Engineering',
    academicYear: '3rd Year (2023-2027)',
    semester: 6,
    cgpa: 9.14,
    batch: '2023-2027',
    mentorName: 'Dr. Vikramaditya Kulkarni',
    email: 'aarav.r@student.nova.edu.in',
    phone: '+91 98765 43210',
    activityCount: 8,
    achievementCount: 3,
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'std-102',
    name: 'Ananya Hegde',
    registerNumber: '1NIT22AD014',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    programId: 'prog-002',
    programName: 'B.Tech in Artificial Intelligence & Data Science',
    academicYear: '3rd Year (2023-2027)',
    semester: 6,
    cgpa: 9.42,
    batch: '2023-2027',
    mentorName: 'Dr. Meenakshi Sundaram',
    email: 'ananya.h@student.nova.edu.in',
    phone: '+91 98450 11223',
    activityCount: 12,
    achievementCount: 5,
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'std-103',
    name: 'Rohan Jayasimha',
    registerNumber: '1NIT23EC045',
    departmentId: 'dept-ece',
    departmentName: 'Electronics & Communication Engineering',
    programId: 'prog-003',
    programName: 'B.Tech in Electronics & Communication',
    academicYear: '2nd Year (2024-2028)',
    semester: 4,
    cgpa: 8.65,
    batch: '2024-2028',
    mentorName: 'Dr. Ranganathan Swaminathan',
    email: 'rohan.j@student.nova.edu.in',
    phone: '+91 97312 88990',
    activityCount: 5,
    achievementCount: 2,
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'std-104',
    name: 'Priya Nambiar',
    registerNumber: '1NIT24MB022',
    departmentId: 'dept-mba',
    departmentName: 'Management Studies',
    programId: 'prog-004',
    programName: 'Master of Business Administration',
    academicYear: '2nd Year (2024-2026)',
    semester: 4,
    cgpa: 8.95,
    batch: '2024-2026',
    mentorName: 'Dr. Siddharth Merchant',
    email: 'priya.n@student.nova.edu.in',
    phone: '+91 99001 55667',
    activityCount: 10,
    achievementCount: 4,
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'std-105',
    name: 'Karthik Gowda',
    registerNumber: '1NIT22ME031',
    departmentId: 'dept-me',
    departmentName: 'Mechanical Engineering',
    programId: 'prog-001',
    programName: 'B.Tech in Mechanical Engineering',
    academicYear: '3rd Year (2023-2027)',
    semester: 6,
    cgpa: 8.32,
    batch: '2023-2027',
    mentorName: 'Dr. Arvind Mahadevan',
    email: 'karthik.g@student.nova.edu.in',
    phone: '+91 94480 33445',
    activityCount: 6,
    achievementCount: 1,
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'std-106',
    name: 'Sneha Deshpande',
    registerNumber: '1NIT21CS078',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    programId: 'prog-001',
    programName: 'B.Tech in Computer Science & Engineering',
    academicYear: '4th Year (2022-2026)',
    semester: 8,
    cgpa: 9.28,
    batch: '2022-2026',
    mentorName: 'Prof. Shalini Bhat',
    email: 'sneha.d@student.nova.edu.in',
    phone: '+91 98801 77665',
    activityCount: 14,
    achievementCount: 6,
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'std-107',
    name: 'Vikram Menon',
    registerNumber: '1NIT21EC019',
    departmentId: 'dept-ece',
    departmentName: 'Electronics & Communication Engineering',
    programId: 'prog-003',
    programName: 'B.Tech in Electronics & Communication',
    academicYear: '4th Year (2022-2026)',
    semester: 8,
    cgpa: 8.78,
    batch: '2022-2026',
    mentorName: 'Dr. Ranganathan Swaminathan',
    email: 'vikram.m@student.nova.edu.in',
    phone: '+91 98451 22334',
    activityCount: 9,
    achievementCount: 3,
    status: 'Graduated',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
  }
];

export const initialFaculty: Faculty[] = [
  {
    id: 'fac-001',
    name: 'Dr. Vikramaditya Kulkarni',
    employeeId: 'EMP-CSE-001',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    designation: 'Professor & HOD',
    specialization: 'High Performance Computing, Cloud & Distributed Systems',
    email: 'vikram.kulkarni@nova.edu.in',
    phone: '+91 98800 12345',
    activityCount: 22,
    publicationsCount: 34,
    patentsCount: 4,
    status: 'Active'
  },
  {
    id: 'fac-002',
    name: 'Dr. Meenakshi Sundaram',
    employeeId: 'EMP-AD-008',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    designation: 'Associate Professor',
    specialization: 'Deep Learning, NLP, Generative AI for Healthcare',
    email: 'meenakshi.s@nova.edu.in',
    phone: '+91 94490 67890',
    activityCount: 18,
    publicationsCount: 21,
    patentsCount: 3,
    status: 'Active'
  },
  {
    id: 'fac-003',
    name: 'Dr. Ranganathan Swaminathan',
    employeeId: 'EMP-EC-012',
    departmentId: 'dept-ece',
    departmentName: 'Electronics & Communication Engineering',
    designation: 'Professor & HOD',
    specialization: 'VLSI Design, Embedded IoT, Wireless Communications',
    email: 'ranganathan.s@nova.edu.in',
    phone: '+91 98440 99887',
    activityCount: 15,
    publicationsCount: 28,
    patentsCount: 2,
    status: 'Active'
  },
  {
    id: 'fac-004',
    name: 'Prof. Shalini Bhat',
    employeeId: 'EMP-CSE-019',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    designation: 'Assistant Professor',
    specialization: 'Cybersecurity, Blockchain, Software Engineering',
    email: 'shalini.bhat@nova.edu.in',
    phone: '+91 97400 44332',
    activityCount: 14,
    publicationsCount: 11,
    patentsCount: 1,
    status: 'Active'
  }
];

export const initialActivities: Activity[] = [
  {
    id: 'act-101',
    title: 'National Hackathon: Smart India HEI Innovation 2025',
    category: 'Innovation',
    description: 'A 36-hour continuous hackathon bringing 450+ students from 40 institutions to build AI solutions for agricultural & healthcare challenges.',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    coordinatorId: 'fac-001',
    coordinatorName: 'Dr. Vikramaditya Kulkarni',
    date: '2025-07-12',
    venue: 'Main Auditorium & Supercomputing Lab',
    participantsCount: 420,
    status: 'Verified',
    evidenceRequired: true,
    evidenceId: 'ev-001',
    objectives: 'Encourage student innovation, industry collaboration, and real-world software product development.',
    outcomes: '12 working prototypes generated, 3 startups incubation offers, 5 patents filed.',
    academicYear: '2025-2026',
    createdAt: '2025-07-01T10:00:00Z'
  },
  {
    id: 'act-102',
    title: 'International Conference on Generative AI in Higher Education (ICGAI 2025)',
    category: 'Research',
    description: 'IEEE Technical Co-Sponsored international conference featuring 85 research paper presentations and 4 keynote addresses.',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    coordinatorId: 'fac-002',
    coordinatorName: 'Dr. Meenakshi Sundaram',
    date: '2025-06-20',
    venue: 'APJ Abdul Kalam Seminar Hall',
    participantsCount: 310,
    status: 'Verified',
    evidenceRequired: true,
    evidenceId: 'ev-002',
    objectives: 'Foster global research exchange and publish high-impact IEEE Xplore papers.',
    outcomes: '85 papers accepted for publication, 14 international MOU discussions initiated.',
    academicYear: '2025-2026',
    createdAt: '2025-06-05T08:30:00Z'
  },
  {
    id: 'act-103',
    title: 'Rural STEM Education & Literacy Extension Program',
    category: 'Extension',
    description: 'Faculty and student volunteers conducted coding and science awareness camps in 5 adopted government schools under Unnat Bharat Abhiyan.',
    departmentId: 'dept-ece',
    departmentName: 'Electronics & Communication Engineering',
    coordinatorId: 'fac-003',
    coordinatorName: 'Dr. Ranganathan Swaminathan',
    date: '2025-08-02',
    venue: 'Dharmapuri & Kanakapura Village Schools',
    participantsCount: 180,
    status: 'Under Review',
    evidenceRequired: true,
    evidenceId: 'ev-003',
    objectives: 'Provide digital literacy, robotics kits, and computer fundamentals to rural government school students.',
    outcomes: '650 school children benefitted, 5 computer labs set up with donated systems.',
    academicYear: '2025-2026',
    createdAt: '2025-08-01T11:15:00Z'
  },
  {
    id: 'act-104',
    title: 'Industry Immersion & Placement Preparation Conclave',
    category: 'Placement',
    description: 'Interaction session with HR leaders from IBM, Microsoft, Infosys, and TCS for final year campus placement readiness.',
    departmentId: 'dept-mba',
    departmentName: 'Management Studies',
    coordinatorId: 'fac-mba-01',
    coordinatorName: 'Dr. Siddharth Merchant',
    date: '2025-07-28',
    venue: 'Management Block Conference Room',
    participantsCount: 260,
    status: 'Verified',
    evidenceRequired: true,
    evidenceId: 'ev-004',
    objectives: 'Prepare students for corporate interviews, resume optimization, and mock technical evaluations.',
    outcomes: '94% students completed mock technical screens; 18 companies committed to campus visits.',
    academicYear: '2025-2026',
    createdAt: '2025-07-15T09:00:00Z'
  }
];

export const initialAchievements: Achievement[] = [
  {
    id: 'ach-001',
    title: 'First Place at Smart India Hackathon (Hardware Edition)',
    type: 'Award',
    entityName: 'Team Nova-Robo (Leader: Aarav Ravichandran)',
    entityRole: 'Student',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    date: '2025-07-14',
    description: 'Awarded ₹1,00,000 cash prize by the Ministry of Education for designing an autonomous AI crop disease monitoring drone.',
    awarder: 'Ministry of Education & AICTE',
    level: 'National',
    evidenceUrl: 'https://example.com/sih-winner-cert.pdf'
  },
  {
    id: 'ach-002',
    title: 'Patent Granted: Edge-AI Assisted Cardiac Arrhythmia Detector',
    type: 'Patent',
    entityName: 'Dr. Meenakshi Sundaram & Ananya Hegde',
    entityRole: 'Faculty',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    date: '2025-05-18',
    description: 'Indian Patent No. 492019 granted for ultra-low power wearable ECG signal classification device using quantized neural networks.',
    awarder: 'Indian Patent Office (IPO)',
    level: 'National',
    evidenceUrl: 'https://example.com/patent-grant-certificate.pdf'
  },
  {
    id: 'ach-003',
    title: 'IEEE Transactions Publication on Quantum Machine Learning',
    type: 'Publication',
    entityName: 'Dr. Vikramaditya Kulkarni',
    entityRole: 'Faculty',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    date: '2025-06-30',
    description: 'High-impact Q1 journal article published in IEEE Transactions on Computers (Impact Factor 3.8).',
    awarder: 'IEEE Computer Society',
    level: 'International',
    evidenceUrl: 'https://example.com/ieee-publication.pdf'
  }
];

export const initialEvidence: Evidence[] = [
  {
    id: 'ev-001',
    title: 'Smart India Hackathon Complete Event Geo-Tagged Report & Winners List',
    activityId: 'act-101',
    activityTitle: 'National Hackathon: Smart India HEI Innovation 2025',
    category: 'Activity Photos, Attendance & Geo-Tagged Report',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    fileName: 'SIH_2025_GeoTagged_Report_Final.pdf',
    fileSize: '4.8 MB',
    fileType: 'PDF Document',
    uploadedBy: 'user-004',
    uploadedByName: 'Dr. Vikramaditya Kulkarni',
    uploadedByRole: 'HOD',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    verificationStatus: 'Verified',
    verifiedBy: 'user-003',
    verifiedByName: 'Prof. Sunita Venkataraman (IQAC Coordinator)',
    verifiedAt: '2025-07-15T14:30:00Z',
    uploadedAt: '2025-07-13T10:20:00Z',
    comments: 'Complete evidence with attendance sheets, media coverage, and award certificates verified.',
    accreditationFrameworks: ['NAAC', 'NBA', 'NIRF', 'AICTE']
  },
  {
    id: 'ev-002',
    title: 'ICGAI 2025 Conference Proceedings & IEEE Xplore Indexing Confirmation',
    activityId: 'act-102',
    activityTitle: 'International Conference on Generative AI in Higher Education (ICGAI 2025)',
    category: 'Research Conference Proceedings & Indexing Certificate',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    fileName: 'IEEE_ICGAI_2025_Proceedings_Index.pdf',
    fileSize: '12.4 MB',
    fileType: 'PDF Document',
    uploadedBy: 'user-005',
    uploadedByName: 'Dr. Meenakshi Sundaram',
    uploadedByRole: 'Faculty',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    verificationStatus: 'Verified',
    verifiedBy: 'user-003',
    verifiedByName: 'Prof. Sunita Venkataraman (IQAC Coordinator)',
    verifiedAt: '2025-06-25T11:00:00Z',
    uploadedAt: '2025-06-22T16:45:00Z',
    comments: 'Includes IEEE confirmation letter and list of registered delegates.',
    accreditationFrameworks: ['NAAC', 'NBA', 'NIRF']
  },
  {
    id: 'ev-003',
    title: 'Unnat Bharat Abhiyan Village Extension Camp Field Photographs & School Letters',
    activityId: 'act-103',
    activityTitle: 'Rural STEM Education & Literacy Extension Program',
    category: 'Community Extension & Village Outreach Proof',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    fileName: 'UBA_Village_School_Appreciation_Letters.pdf',
    fileSize: '3.1 MB',
    fileType: 'PDF Document',
    uploadedBy: 'fac-003',
    uploadedByName: 'Dr. Ranganathan Swaminathan',
    uploadedByRole: 'HOD',
    departmentId: 'dept-ece',
    departmentName: 'Electronics & Communication Engineering',
    verificationStatus: 'Pending',
    uploadedAt: '2025-08-03T09:10:00Z',
    comments: 'Awaiting IQAC review for Criterion 3.6 extension activity verification.',
    accreditationFrameworks: ['NAAC', 'NIRF', 'AISHE', 'NEP 2020']
  },
  {
    id: 'ev-004',
    title: 'Corporate Placement Conclave Participation Log & Student Feedback Summaries',
    activityId: 'act-104',
    activityTitle: 'Industry Immersion & Placement Preparation Conclave',
    category: 'Placement & Industry Linkage Document',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    fileName: 'Corporate_Placement_Conclave_2025.pdf',
    fileSize: '2.9 MB',
    fileType: 'PDF Document',
    uploadedBy: 'user-002',
    uploadedByName: 'Dr. Ananth Padmanabhan',
    uploadedByRole: 'Registrar',
    departmentId: 'dept-mba',
    departmentName: 'Management Studies',
    verificationStatus: 'Verified',
    verifiedBy: 'user-006',
    verifiedByName: 'Col. Suresh Kumar (Accreditation Officer)',
    verifiedAt: '2025-07-30T15:00:00Z',
    uploadedAt: '2025-07-29T12:00:00Z',
    comments: 'Verified against NIRF Parameter 3 Graduation Outcomes evidence requirement.',
    accreditationFrameworks: ['NAAC', 'NIRF', 'AICTE']
  }
];

export const initialCriteriaMetrics: CriterionMetric[] = [
  // NAAC 7 Criteria
  {
    id: 'naac-1',
    framework: 'NAAC',
    criterionCode: 'Criterion 1',
    criterionTitle: 'Curricular Aspects (Design, Revision & Feedback)',
    targetScore: 3.8,
    currentScore: 3.65,
    requiredEvidenceCount: 24,
    availableEvidenceCount: 22,
    verifiedEvidenceCount: 21,
    status: 'On Track',
    lastUpdated: '2025-08-01',
    description: 'Focuses on syllabus revision frequency, CBCS implementation, value-added courses, and stakeholder feedback analysis.'
  },
  {
    id: 'naac-2',
    framework: 'NAAC',
    criterionCode: 'Criterion 2',
    criterionTitle: 'Teaching-Learning and Evaluation',
    targetScore: 3.85,
    currentScore: 3.72,
    requiredEvidenceCount: 40,
    availableEvidenceCount: 38,
    verifiedEvidenceCount: 36,
    status: 'On Track',
    lastUpdated: '2025-08-02',
    description: 'Student enrollment ratios, full-time PhD faculty percentage, experiential learning, and continuous internal assessment rigor.'
  },
  {
    id: 'naac-3',
    framework: 'NAAC',
    criterionCode: 'Criterion 3',
    criterionTitle: 'Research, Innovations and Extension',
    targetScore: 3.7,
    currentScore: 3.38,
    requiredEvidenceCount: 35,
    availableEvidenceCount: 28,
    verifiedEvidenceCount: 24,
    status: 'Needs Attention',
    lastUpdated: '2025-08-04',
    description: 'Research grants received, Scopus/WOS publications, patents granted, consultancy income, and village extension activities.'
  },
  {
    id: 'naac-4',
    framework: 'NAAC',
    criterionCode: 'Criterion 4',
    criterionTitle: 'Infrastructure and Learning Resources',
    targetScore: 3.9,
    currentScore: 3.82,
    requiredEvidenceCount: 20,
    availableEvidenceCount: 19,
    verifiedEvidenceCount: 19,
    status: 'On Track',
    lastUpdated: '2025-07-28',
    description: 'Smart classrooms, high-speed Wi-Fi bandwidth, digital central library e-journals, sports complexes, and lab equipment maintenance.'
  },
  {
    id: 'naac-5',
    framework: 'NAAC',
    criterionCode: 'Criterion 5',
    criterionTitle: 'Student Support and Progression',
    targetScore: 3.75,
    currentScore: 3.61,
    requiredEvidenceCount: 30,
    availableEvidenceCount: 27,
    verifiedEvidenceCount: 25,
    status: 'On Track',
    lastUpdated: '2025-07-30',
    description: 'Government & institutional scholarships, competitive exams coaching, placement percentage, alumni contributions, and student council.'
  },
  {
    id: 'naac-6',
    framework: 'NAAC',
    criterionCode: 'Criterion 6',
    criterionTitle: 'Governance, Leadership and Management',
    targetScore: 3.8,
    currentScore: 3.68,
    requiredEvidenceCount: 22,
    availableEvidenceCount: 20,
    verifiedEvidenceCount: 20,
    status: 'On Track',
    lastUpdated: '2025-07-25',
    description: 'E-governance implementation, IQAC initiatives, strategic planning, faculty welfare schemes, and internal/external financial audits.'
  },
  {
    id: 'naac-7',
    framework: 'NAAC',
    criterionCode: 'Criterion 7',
    criterionTitle: 'Institutional Values and Best Practices',
    targetScore: 3.9,
    currentScore: 3.85,
    requiredEvidenceCount: 18,
    availableEvidenceCount: 18,
    verifiedEvidenceCount: 17,
    status: 'Completed',
    lastUpdated: '2025-08-05',
    description: 'Green campus audit, solar power generation, waste management, gender sensitization, and 2 distinct institutional best practices.'
  },

  // NBA Metrics
  {
    id: 'nba-1',
    framework: 'NBA',
    criterionCode: 'NBA Tier-1 C1',
    criterionTitle: 'Vision, Mission & Program Educational Objectives (PEOs)',
    targetScore: 50,
    currentScore: 47,
    requiredEvidenceCount: 12,
    availableEvidenceCount: 12,
    verifiedEvidenceCount: 12,
    status: 'Completed',
    lastUpdated: '2025-07-20',
    description: 'Process of defining and disseminating Vision, Mission, and PEOs with stakeholder involvement.'
  },
  {
    id: 'nba-2',
    framework: 'NBA',
    criterionCode: 'NBA Tier-1 C3',
    criterionTitle: 'Course Outcomes (COs) & Program Outcomes (POs) Attainment',
    targetScore: 100,
    currentScore: 88,
    requiredEvidenceCount: 25,
    availableEvidenceCount: 22,
    verifiedEvidenceCount: 20,
    status: 'Needs Attention',
    lastUpdated: '2025-08-03',
    description: 'Direct and indirect CO-PO mapping, rubric-based evaluation, and continuous improvement action taken.'
  },

  // NIRF Metrics
  {
    id: 'nirf-1',
    framework: 'NIRF',
    criterionCode: 'TLR',
    criterionTitle: 'Teaching, Learning & Resources (Weightage: 30%)',
    targetScore: 75,
    currentScore: 71.4,
    requiredEvidenceCount: 18,
    availableEvidenceCount: 17,
    verifiedEvidenceCount: 16,
    status: 'On Track',
    lastUpdated: '2025-08-01',
    description: 'Faculty-Student Ratio (FSR), Faculty with PhD, Financial Resources and Utilization per student.'
  },
  {
    id: 'nirf-2',
    framework: 'NIRF',
    criterionCode: 'RP',
    criterionTitle: 'Research and Professional Practice (Weightage: 30%)',
    targetScore: 70,
    currentScore: 62.8,
    requiredEvidenceCount: 20,
    availableEvidenceCount: 15,
    verifiedEvidenceCount: 13,
    status: 'At Risk',
    lastUpdated: '2025-08-04',
    description: 'Combined Metric for Publications (Scopus/Web of Science), Citations, Patents, and Sponsored Research Footprint.'
  }
];

export const initialComplianceItems: ComplianceItem[] = [
  {
    id: 'comp-001',
    requirement: 'Submission of Annual Quality Assurance Report (AQAR 2024-25)',
    framework: 'NAAC',
    ownerName: 'Prof. Sunita Venkataraman',
    ownerRole: 'IQAC Coordinator',
    dueDate: '2025-08-31',
    status: 'In Progress',
    riskLevel: 'High',
    notes: 'Draft complete; waiting for Research publications evidence verification from Mechanical Dept.'
  },
  {
    id: 'comp-002',
    requirement: 'Mandatory Disclosure Updates on HEI Public Website',
    framework: 'AICTE',
    ownerName: 'Dr. Ananth Padmanabhan',
    ownerRole: 'Registrar',
    dueDate: '2025-09-15',
    status: 'In Progress',
    riskLevel: 'Medium',
    notes: 'Updated faculty list & lab facilities; awaiting audited financial statement from accounts team.'
  },
  {
    id: 'comp-003',
    requirement: 'Anti-Ragging Committee & Squad Affidavit Collection (100% Student Coverage)',
    framework: 'UGC',
    ownerName: 'Dr. Rajeshwari Sharma',
    ownerRole: 'Principal',
    dueDate: '2025-08-15',
    status: 'Completed',
    riskLevel: 'Low',
    evidenceId: 'ev-004',
    evidenceTitle: 'UGC Anti-Ragging Affidavit Portal Upload Certificate',
    notes: '100% online affidavits collected and logged in central registry.'
  },
  {
    id: 'comp-004',
    requirement: 'AISHE Annual Institutional Data Capture Portal (DCF-II Submission)',
    framework: 'AISHE',
    ownerName: 'Col. Suresh Kumar (Retd)',
    ownerRole: 'Accreditation Officer',
    dueDate: '2025-09-30',
    status: 'Pending',
    riskLevel: 'Medium',
    notes: 'Nodal officer assigned; data entry pending for postgraduate student admissions.'
  },
  {
    id: 'comp-005',
    requirement: 'National Education Policy (NEP 2020) Multidisciplinary Credit Framework Audit',
    framework: 'NEP 2020',
    ownerName: 'Dr. Vikramaditya Kulkarni',
    ownerRole: 'HOD',
    dueDate: '2025-08-25',
    status: 'In Progress',
    riskLevel: 'Low',
    notes: 'Major-Minor credit structure implemented; open elective choices aligned with Academic Bank of Credits (ABC).'
  }
];

export const initialAIInsights: AIInsight[] = [
  {
    id: 'ins-001',
    severity: 'high',
    category: 'Evidence Gap',
    title: 'Criterion 3 Research Evidence Deficit Identified',
    explanation: 'NAAC Criterion 3 (Research & Extension) score is 3.38 vs target 3.70. 7 research publications in Mechanical and Civil Engineering lack uploaded Scopus indexing proofs.',
    recommendedAction: 'Notify HOD Mechanical and Civil to upload Scopus/WOS DOI evidence documents before the upcoming IQAC deadline.',
    date: '2025-08-06',
    impactedDepartment: 'Mechanical Engineering & Civil Engineering',
    framework: 'NAAC'
  },
  {
    id: 'ins-002',
    severity: 'medium',
    category: 'Accreditation',
    title: 'NIRF Publications Parameter At Risk',
    explanation: 'Research publications citation velocity in Scopus is 12% below regional benchmark for autonomous engineering institutions.',
    recommendedAction: 'Incentivize joint international faculty research collaborations and open-access publication grants.',
    date: '2025-08-05',
    framework: 'NIRF'
  },
  {
    id: 'ins-003',
    severity: 'critical',
    category: 'Compliance',
    title: 'AQAR Submission Approaching (25 Days Remaining)',
    explanation: 'Annual Quality Assurance Report requires 4 pending evidence verifications in Extension & Village Outreach activities.',
    recommendedAction: 'Trigger auto-reminder to IQAC reviewers to clear pending verification queue within 48 hours.',
    date: '2025-08-07',
    framework: 'NAAC'
  },
  {
    id: 'ins-004',
    severity: 'low',
    category: 'Performance',
    title: 'CSE & AI&DS Record High Student Participation',
    explanation: 'Student involvement in co-curricular and hackathons reached 94% in Q2, boosting overall NAAC Criterion 5 student progression score.',
    recommendedAction: 'Replicate CSE hackathon mentoring playbook in ECE and Mechanical departments.',
    date: '2025-08-04',
    impactedDepartment: 'Computer Science & Engineering'
  }
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-001',
    title: 'Evidence Pending Verification',
    message: 'Dr. Ranganathan Swaminathan uploaded "Unnat Bharat Abhiyan Extension Report" requiring IQAC verification.',
    type: 'warning',
    read: false,
    timestamp: '10 mins ago',
    linkModule: 'Verification'
  },
  {
    id: 'notif-002',
    title: 'AQAR Compliance Deadline Warning',
    message: 'AQAR 2024-25 submission deadline is 25 days away. 4 evidence records pending approval.',
    type: 'alert',
    read: false,
    timestamp: '2 hours ago',
    linkModule: 'Compliance'
  },
  {
    id: 'notif-003',
    title: 'Patent Evidence Uploaded Successfully',
    message: 'Dr. Meenakshi Sundaram uploaded Indian Patent Grant Certificate for ECG AI Detector.',
    type: 'success',
    read: true,
    timestamp: '1 day ago',
    linkModule: 'Evidence Repository'
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-001',
    userId: 'user-003',
    userName: 'Prof. Sunita Venkataraman',
    userRole: 'iqac_coordinator',
    action: 'VERIFIED_EVIDENCE',
    module: 'Evidence Verification',
    details: 'Verified Smart India Hackathon 2025 Geo-Tagged Report (ev-001) for NAAC Criterion 5 & AICTE.',
    timestamp: '2025-08-07T14:22:10Z'
  },
  {
    id: 'log-002',
    userId: 'user-004',
    userName: 'Dr. Vikramaditya Kulkarni',
    userRole: 'hod',
    action: 'CREATED_ACTIVITY',
    module: 'Activity Workspace',
    details: 'Created national hackathon activity: Smart India HEI Innovation 2025.',
    timestamp: '2025-08-07T11:05:40Z'
  },
  {
    id: 'log-003',
    userId: 'user-001',
    userName: 'Dr. Rajeshwari Sharma',
    userRole: 'principal',
    action: 'GENERATED_REPORT',
    module: 'Report Generator',
    details: 'Generated Institutional Executive Readiness Summary for NAAC Accreditation Steering Committee.',
    timestamp: '2025-08-06T16:45:00Z'
  }
];

export const initialDocuments: DocumentRecord[] = [
  {
    id: 'doc-001',
    title: 'Smart India Hackathon 2025 Winner Certificate — Aarav Ravichandran',
    recordType: 'Certificate',
    category: 'Hackathon',
    fileName: 'SIH_2025_Winner_Aarav.pdf',
    fileSize: '1.4 MB',
    fileType: 'application/pdf',
    fileHash: 'sha256-sih2025-aarav-001',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    uploadedBy: 'user-009',
    uploadedByName: 'Aarav Ravichandran',
    uploadedByRole: 'student',
    studentId: 'std-101',
    activityId: 'act-101',
    accreditationFrameworks: ['NAAC', 'NBA', 'NIRF'],
    verificationStatus: 'Verified',
    uploadedAt: '2025-07-14T11:30:00Z'
  },
  {
    id: 'doc-002',
    title: 'IEEE ICGAI 2025 Conference Indexing & Proceedings Proof',
    recordType: 'Publication',
    category: 'Publication',
    fileName: 'IEEE_ICGAI_2025_Proceedings.pdf',
    fileSize: '4.2 MB',
    fileType: 'application/pdf',
    fileHash: 'sha256-icgai-2025-002',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    uploadedBy: 'user-005',
    uploadedByName: 'Dr. Meenakshi Sundaram',
    uploadedByRole: 'faculty',
    activityId: 'act-102',
    accreditationFrameworks: ['NAAC', 'NBA', 'NIRF'],
    verificationStatus: 'Verified',
    uploadedAt: '2025-06-22T16:45:00Z'
  },
  {
    id: 'doc-003',
    title: 'Unnat Bharat Abhiyan Village Extension Camp Field Report',
    recordType: 'Institutional Evidence',
    category: 'Extension',
    fileName: 'UBA_Village_School_Report.pdf',
    fileSize: '3.1 MB',
    fileType: 'application/pdf',
    fileHash: 'sha256-uba-2025-003',
    fileUrl: 'https://pdfobject.com/pdf/sample.pdf',
    departmentId: 'dept-ece',
    departmentName: 'Electronics & Communication Engineering',
    uploadedBy: 'fac-003',
    uploadedByName: 'Dr. Ranganathan Swaminathan',
    uploadedByRole: 'hod',
    activityId: 'act-103',
    accreditationFrameworks: ['NAAC', 'NIRF', 'AISHE'],
    verificationStatus: 'Pending',
    uploadedAt: '2025-08-03T09:10:00Z'
  }
];

export const initialApprovals: ApprovalStep[] = [
  {
    id: 'apr-001',
    requestId: 'vreq-001',
    targetId: 'ev-001',
    targetType: 'evidence',
    stage: 'Faculty Review',
    decision: 'Approved',
    reviewerId: 'fac-004',
    reviewerName: 'Prof. Shalini Bhat',
    reviewerRole: 'faculty',
    comments: 'Participant register and team certificates verified.',
    timestamp: '2025-07-14T09:00:00Z'
  },
  {
    id: 'apr-002',
    requestId: 'vreq-001',
    targetId: 'ev-001',
    targetType: 'evidence',
    stage: 'Admin Verification',
    decision: 'Approved',
    reviewerId: 'user-003',
    reviewerName: 'Prof. Sunita Venkataraman',
    reviewerRole: 'iqac_coordinator',
    comments: 'Final IQAC sign-off granted for NAAC Criterion 5.',
    timestamp: '2025-07-15T14:30:00Z'
  }
];

export const initialVerificationRequests: VerificationRequest[] = [
  {
    id: 'vreq-001',
    targetId: 'ev-001',
    targetType: 'evidence',
    title: 'Smart India Hackathon Complete Event Geo-Tagged Report & Winners List',
    category: 'Innovation',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    submittedBy: 'user-004',
    submittedByName: 'Dr. Vikramaditya Kulkarni',
    submittedByRole: 'hod',
    currentStage: 'Admin Verification',
    requiresHodApproval: false,
    status: 'Verified',
    resubmissionCount: 0,
    documentId: 'doc-001',
    history: initialApprovals,
    createdAt: '2025-07-13T10:20:00Z',
    updatedAt: '2025-07-15T14:30:00Z'
  },
  {
    id: 'vreq-002',
    targetId: 'ev-003',
    targetType: 'evidence',
    title: 'Unnat Bharat Abhiyan Village Extension Camp Field Photographs & School Letters',
    category: 'Extension',
    departmentId: 'dept-ece',
    departmentName: 'Electronics & Communication Engineering',
    submittedBy: 'fac-003',
    submittedByName: 'Dr. Ranganathan Swaminathan',
    submittedByRole: 'hod',
    currentStage: 'Coordinator Approval',
    requiresHodApproval: true,
    status: 'Pending',
    resubmissionCount: 0,
    documentId: 'doc-003',
    history: [],
    createdAt: '2025-08-03T09:10:00Z',
    updatedAt: '2025-08-03T09:10:00Z'
  }
];

export const initialEvents: InstitutionalEvent[] = [
  {
    id: 'evt-001',
    title: 'National Hackathon: Smart India HEI Innovation 2025',
    category: 'Hackathon',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    organizerName: 'Dr. Vikramaditya Kulkarni',
    date: '2025-07-12',
    venue: 'Main Auditorium & Supercomputing Lab',
    participantsCount: 420,
    status: 'Completed',
    description: '36-hour national innovation hackathon with 40 participating institutions.',
    evidenceId: 'ev-001',
    createdAt: '2025-07-01T10:00:00Z'
  },
  {
    id: 'evt-002',
    title: 'Annual Research Colloquium & IPR Workshop 2025',
    category: 'Workshop',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    organizerName: 'Dr. Meenakshi Sundaram',
    date: '2025-09-18',
    venue: 'APJ Abdul Kalam Seminar Hall',
    participantsCount: 180,
    status: 'Upcoming',
    description: 'Faculty & student workshop on patent drafting, Scopus indexing, and AI research ethics.',
    createdAt: '2025-08-05T10:00:00Z'
  }
];

export const initialAccreditationEvidence: AccreditationEvidenceRecord[] = [
  {
    id: 'acce-001',
    framework: 'NAAC',
    criterionId: 'naac-3',
    criterionCode: 'Criterion 3',
    title: 'IEEE ICGAI 2025 Conference Proceedings & Indexing Certificate',
    departmentId: 'dept-aids',
    departmentName: 'Artificial Intelligence & Data Science',
    documentId: 'doc-002',
    evidenceId: 'ev-002',
    status: 'Verified',
    mappedBy: 'Prof. Sunita Venkataraman',
    mappedAt: '2025-06-25T11:00:00Z',
    notes: 'Supports Criterion 3.4 Research Publications & Awards.'
  },
  {
    id: 'acce-002',
    framework: 'NAAC',
    criterionId: 'naac-5',
    criterionCode: 'Criterion 5',
    title: 'Smart India Hackathon 2025 Winners & Geo-Tagged Report',
    departmentId: 'dept-cse',
    departmentName: 'Computer Science & Engineering',
    documentId: 'doc-001',
    evidenceId: 'ev-001',
    status: 'Verified',
    mappedBy: 'Prof. Sunita Venkataraman',
    mappedAt: '2025-07-15T14:30:00Z',
    notes: 'Supports Criterion 5.3 Student Participation and Activities.'
  },
  {
    id: 'acce-003',
    framework: 'NIRF',
    criterionId: 'nirf-1',
    criterionCode: 'TLR',
    title: 'Corporate Placement Conclave Participation Log',
    departmentId: 'dept-mba',
    departmentName: 'Management Studies',
    evidenceId: 'ev-004',
    status: 'Verified',
    mappedBy: 'Col. Suresh Kumar (Retd)',
    mappedAt: '2025-07-30T15:00:00Z',
    notes: 'Mapped to NIRF Graduation Outcomes & Placement readiness.'
  }
];
