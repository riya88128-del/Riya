import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { Blog, EventItem, Inquiry, ChatMessage, GalleryItem, Service, ProjectFeedback, SystemSettings, AuditLogItem, EventRegistration, CommunicationLog, ServiceRegistration } from './src/types';
import { seededBlogs } from './src/blogs_seed';

const STORE_PATH = path.join(process.cwd(), 'data_store.json');

interface DatabaseSchema {
  users: Array<{ 
    id: string; 
    username: string; 
    passwordHash: string; 
    role: 'admin' | 'user'; 
    fullName?: string; 
    email?: string; 
    profileImage?: string; 
    companyName?: string; 
    companyInfo?: string;
    phone?: string;
    jobTitle?: string;
    lastLogin?: string;
  }>;
  blogs: Array<Blog>;
  events: Array<EventItem>;
  inquiries: Array<Inquiry>;
  messages: Array<ChatMessage>;
  gallery: Array<GalleryItem>;
  services?: Array<Service>;
  feedbacks?: Array<ProjectFeedback>;
  systemSettings?: SystemSettings;
  auditLogs?: Array<AuditLogItem>;
  eventRegistrations?: Array<EventRegistration>;
  serviceRegistrations?: Array<ServiceRegistration>;
}

// Pre-seeded, highly professional technology sample data
const seedData = (): DatabaseSchema => {
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('admin123', salt);

  return {
    users: [
      {
        id: 'admin_1',
        username: 'admin',
        passwordHash: passwordHash,
        role: 'admin'
      }
    ],
    blogs: seededBlogs,
    events: [
      {
        id: 'event_1',
        title: 'AI Innovation Seminar 2025',
        description: 'Our flagship seminar explored the convergence of generative artificial intelligence, secure company systems, and business automation software for regional organizations.',
        location: 'Sunderland Innovation Hall',
        image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000',
        date: '2025-05-15',
        overview: 'The AI Innovation Seminar 2025 brought together over 150 local and regional business leaders to explore real-world artificial intelligence applications. The event focused on practical demonstrations of how modern software can streamline corporate admin tasks and bolster client databases.',
        highlights: [
          'Keynote session on modern artificial intelligence capabilities in commerce',
          'Practical demonstration of generative AI integrations with local business suites',
          'Panel discussion with top industry specialists on secure data management'
        ],
        gallery: [
          'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800'
        ]
      },
      {
        id: 'event_2',
        title: 'Business Automation Workshop',
        description: 'A practical workshop showing how simple automation scripts and client database structures improve workplace productivity and help offices operate at full efficiency.',
        location: 'Tech Hub Seminar Room, Sunderland',
        image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1000',
        date: '2025-09-22',
        overview: 'In this collaborative workshop, participants gained hands-on experience in automating repetitive core administration workflows. Our corporate consultants demonstrated how simple notification triggers can eliminate manual entry errors and save valuable employee hours.',
        highlights: [
          'Step-by-step tutorial on building administrative flowcharts',
          'Case studies from small businesses achieving 40% time savings',
          'Exclusive feedback session on individual automation specifications'
        ],
        gallery: [
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800'
        ]
      },
      {
        id: 'event_3',
        title: 'Data Analytics Conference',
        description: 'Our dedicated annual analytics event demonstrating how companies can translate raw performance histories into clear, visual charts and straightforward reports.',
        location: 'Vanguard Exhibition Centre, Sunderland',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1000',
        date: '2025-11-12',
        overview: 'The Data Analytics Conference brought together leading analysts and company stakeholders to highlight how quantitative metrics can replace guesswork. Presenters shared clear frameworks for setting up unified central dashboards to guide day-to-day corporate decisions.',
        highlights: [
          'Interactive breakout tracks on digital performance tracking',
          'Fireside discussion on standard database compliance rules',
          'Networking lunch with more than 50 database integration providers'
        ],
        gallery: [
          'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=800'
        ]
      },
      {
        id: 'event_4',
        title: 'Smart Technology Expo',
        description: 'An immersive public exhibition showcasing corporate release versions, responsive client portals, secure login methods, and custom office templates for high efficiency.',
        location: 'Grand Central Arena, Sunderland',
        image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=1000',
        date: '2026-02-18',
        overview: 'The Smart Technology Expo offered an incredible showcase of next-generation business interfaces. Attendees met with software consultants who demonstrated how customizable portal designs can fit unique workflows and reinforce client privacy.',
        highlights: [
          'Over 25 distinct system interface mockups displayed live',
          'Consultation tables to diagnose corporate software bottlenecks',
          'Product releases showcasing our secure client login frameworks'
        ],
        gallery: [
          'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=800'
        ]
      },
      {
        id: 'event_5',
        title: 'AI in Education Summit',
        description: 'A high-impact summit focusing on how artificial intelligence tools can support digital learning portals, optimize schedule planners, and enhance classroom collaboration.',
        location: 'University Auditorium, Sunderland',
        image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=1000',
        date: '2026-06-28',
        overview: 'The AI in Education Summit analyzed the growing role of customized cognitive tools in modern education. Faculty members and software developers discussed the proper design of simple student hubs that improve safety, access, and overall learning engagement.',
        highlights: [
          'Keynotes from academic pioneers on smart lesson planners',
          'Discussion panel discussing secure data boundaries for student records',
          'Exhibition of automated grading and student inquiry software'
        ],
        gallery: [
          'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800'
        ]
      },
      {
        id: 'event_6',
        title: 'Digital Transformation Forum',
        description: 'A milestone corporate forum sharing practical strategies to transition traditional brick-and-mortar company workflows into secure, high-competency online portals.',
        location: 'Corporate Plaza, Sunderland',
        image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1000',
        date: '2026-07-25',
        overview: 'The Digital Transformation Forum served as a comprehensive guide for companies looking to modernize their classic departments. Industry experts shared actionable blueprints on digital records management, secure logins, and customer database transition methodologies.',
        highlights: [
          'Live presentation mapping the lifecycle of client records transitions',
          'Expert panel on moving from local spreadsheets to secure centralized databases',
          'Open-floor Q&A about cloud-based planning and corporate migration costs'
        ],
        gallery: [
          'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800',
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800'
        ]
      }
    ],
    inquiries: [
      {
        id: 'inq_1',
        fullName: 'Alexander Frost',
        email: 'a.frost@cyberdyne.co.uk',
        phone: '+44 7700 900077',
        company: 'Cyberdyne Systems Research',
        country: 'United Kingdom',
        jobTitle: 'Director of Technology',
        jobRequirement: 'Looking to integrate custom software automation pipelines into our corporate operations network. Need high-efficiency models capable of processing asynchronous business transactions safely with minimal latency.',
        createdAt: '2026-06-12T14:32:00.000Z',
        status: 'Pending',
        subject: 'Corporate Automation Software Integration'
      },
      {
        id: 'inq_2',
        fullName: 'Linette Zhou',
        email: 'lzhou@infotechcorp.com',
        phone: '+1 415 555 2649',
        company: 'Infotech Systems',
        country: 'United States',
        jobTitle: 'VP of Platform Engineering',
        jobRequirement: 'We are evaluating the cloud-native microservices architecture for massive parallel batch summarization. Requesting a custom pilot program with custom enterprise SLA metrics.',
        createdAt: '2026-06-14T09:12:00.000Z',
        status: 'Completed',
        subject: 'Batch Summarization Platform Evaluation'
      }
    ],
    messages: [
      {
        id: 'msg_1',
        sender: 'system',
        customerName: 'AI Virtual Assistant',
        message: 'Welcome to AI-Solutions Customer Support Panel. How can we assist your business operations today?',
        createdAt: '2026-06-16T08:00:00.000Z'
      }
    ],
    gallery: [
      {
        id: 'gal_1',
        title: ' Sunderland HQ Main Server Wing',
        category: 'AI Tech',
        image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1200',
        description: 'Our primary server systems in Sunderland designed to guarantee safe data directories and client sessions.',
        location: 'Primary Server Wing, Sunderland HQ',
        date: '2025-10-10'
      },
      {
        id: 'gal_2',
        title: 'Corporate Software Planning Session',
        category: 'Enterprise Team',
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1200',
        description: 'Our professional consultants and software developers discussing user requirements and database flowcharts.',
        location: 'Innovation Hive, Sunderland',
        date: '2025-10-15'
      },
      {
        id: 'gal_3',
        title: 'Systems Development Station',
        category: 'Hardware Lab',
        image: 'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&q=80&w=1200',
        description: 'Verifying custom software setups and validating responsive web portals inside our local Sunderland lab.',
        location: 'Embedded Systems Lab, Sunderland',
        date: '2025-11-01'
      },
      {
        id: 'gal_4',
        title: 'Creative Collaboration Commons',
        category: 'Modern Office',
        image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1200',
        description: 'Ergonomic breakout spaces designed for high-collaboration software development and client consultations.',
        location: 'HQ Central Atrium, Sunderland',
        date: '2025-11-20'
      },
      {
        id: 'gal_5',
        title: 'Quality Verification Lab',
        category: 'Hardware Lab',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200',
        description: 'Testing and securing custom-built smart devices and office computers for local client deployments.',
        location: 'Precision Validation Studio, Sunderland',
        date: '2025-12-05'
      },
      {
        id: 'gal_6',
        title: 'Client Boardroom Briefing',
        category: 'Enterprise Team',
        image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=1200',
        description: 'Introducing custom automation dashboards and web portals to our respected local business partners.',
        location: 'Main Executive Boardroom, Sunderland',
        date: '2025-12-18'
      },
      {
        id: 'gal_7',
        title: 'Network Control Center',
        category: 'AI Tech',
        image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=1200',
        description: 'Managing secure database back-ups and server traffic metrics to ensure zero downtime for clients.',
        location: 'Operations Control Desk, Sunderland',
        date: '2026-01-08'
      },
      {
        id: 'gal_8',
        title: 'Software Engineer Workstation',
        category: 'Modern Office',
        image: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&q=80&w=1200',
        description: 'Ergonomic workspace styled for writing, debugging, and testing secure corporate applications.',
        location: 'Engineering Bay A, Sunderland HQ',
        date: '2026-01-25'
      },
      {
        id: 'gal_9',
        title: 'Executive Platform Review',
        category: 'Enterprise Team',
        image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1200',
        description: 'Analyzing user feedback loops, chatbot operations, and security reports with department heads.',
        location: 'Executive Wing, Sunderland',
        date: '2026-02-12'
      },
      {
        id: 'gal_10',
        title: 'Signal Safety Diagnosis',
        category: 'Hardware Lab',
        image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200',
        description: 'Validating database security parameters and checking response latency values during high-capacity customer trials.',
        location: 'Systems Testing Bench, Sunderland',
        date: '2026-02-28'
      },
      {
        id: 'gal_11',
        title: 'Automated Software Assembly',
        category: 'Hardware Lab',
        image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=1200',
        description: 'Managing secure automated scripts and virtual processes under stable administrative guidelines.',
        location: 'Systems Automation Lab, Sunderland',
        date: '2026-03-05'
      },
      {
        id: 'gal_12',
        title: 'Atrium Discussion Lounge',
        category: 'Modern Office',
        image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80&w=1200',
        description: 'ERP planning room and spacious lounge designed for quick team syncs and system alignments.',
        location: 'HQ Central Commons, Sunderland',
        date: '2026-03-20'
      },
      {
        id: 'gal_13',
        title: 'Business Analytics Center',
        category: 'AI Tech',
        image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=1200',
        description: 'Real-time corporate analytics displaying custom key indicators, data reports, and help-desk response times.',
        location: 'Primary Operations Wing, Sunderland',
        date: '2026-04-02'
      },
      {
        id: 'gal_14',
        title: 'User Experience Mapping Studio',
        category: 'Modern Office',
        image: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1200',
        description: 'Designing elegant pages and typography layouts for simple, highly accessible user navigation.',
        location: 'UI/UX Design Studio, Sunderland',
        date: '2026-04-15'
      },
      {
        id: 'gal_15',
        title: 'Annual Review Boardroom Session',
        category: 'Enterprise Team',
        image: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&q=80&w=1200',
        description: 'Solutions architects and executives demonstrating software performance achievements and user growth.',
        location: 'Boardroom Arena, Sunderland HQ',
        date: '2026-04-28'
      },
      {
        id: 'gal_16',
        title: 'Slack Cloud Data Cluster',
        category: 'AI Tech',
        image: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&q=80&w=1200',
        description: 'Hosting database files and secure transaction archives safely within clean datacenter frames.',
        location: 'Cloud Operations Center, Sunderland',
        date: '2026-05-10'
      },
      {
        id: 'gal_17',
        title: 'Smart Device Testing bench',
        category: 'Hardware Lab',
        image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=1200',
        description: 'Securing electronic units and connected components before corporate site setup.',
        location: 'Hardware Prototyping Annex, Sunderland',
        date: '2026-05-20'
      },
      {
        id: 'gal_18',
        title: 'Creative Software Brainstorming Yard',
        category: 'Modern Office',
        image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1200',
        description: 'Bright open-air courtyard styled for collaborative discussions and brainstorming.',
        location: 'Vanguard Courtyard, Sunderland HQ',
        date: '2026-06-01'
      },
      {
        id: 'gal_19',
        title: 'AI Solutions Public Keynote',
        category: 'Enterprise Team',
        image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=1200',
        description: 'Lead managers presenting business automation roadmaps to local developers and tech students.',
        location: 'Central Conference Auditorium, Sunderland',
        date: '2026-06-12'
      },
      {
        id: 'gal_20',
        title: 'Fiber-Optic Gateway Unit',
        category: 'AI Tech',
        image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=1200',
        description: 'High-speed networking systems delivering rapid database syncs across remote branch offices.',
        location: 'Primary Network Gate, Sunderland HQ',
        date: '2026-06-25'
      }
    ],
    services: [
      {
        id: 'ai-consulting',
        title: 'AI Consulting',
        desc: 'Expert strategic planning, custom business roadmaps, and helpful training workshops designed to help your team implement intelligent digital helpers safely.',
        tech: 'AI Roadmaps, Strategy Planning, Data Safety',
        iconName: 'Lightbulb'
      },
      {
        id: 'business-automation',
        title: 'Business Automation',
        desc: 'Sleek administrative assistant tools and automated client registers that sort support messages and requests instantly to lower customer waiting times.',
        tech: 'Automated Workflows, Virtual Help, Process Optimization',
        iconName: 'Workflow'
      },
      {
        id: 'data-analytics',
        title: 'Data Analytics',
        desc: 'Custom online workspaces and easy-to-read charts that organize operation logs into elegant visual summaries for quick and comfortable decision-making.',
        tech: 'Custom Dashboards, Performance Reports, Operation Metrics',
        iconName: 'Activity'
      },
      {
        id: 'custom-software',
        title: 'Custom Software Development',
        desc: 'Responsive web portals, secure login controls, and tailored office forms constructed with high-quality industry design standards.',
        tech: 'TypeScript, Secure Backends, React Layouts',
        iconName: 'Layers'
      }
    ],
    feedbacks: [
      {
        id: 'fb_1',
        verificationCode: 'SEED_CODE_1',
        customerId: 'inq_1',
        fullName: 'Anish Adhikari',
        email: 'anish@adhikaricorp.com.np',
        company: 'Adhikari Corp',
        service: 'Business Automation',
        budget: 4500,
        rating: 5,
        comment: 'Sarah engineered our automated inventory list perfectly within a modest budget. She kept the lines of communication transparent and finished ahead of our deadline.',
        status: 'Approved',
        createdAt: '2026-05-10T14:30:00Z',
        lastUpdated: '2026-05-10T14:30:00Z',
        personName: 'Sarah Jenkins',
        personRole: 'Lead Software Developer',
        userName: 'Anish Adhikari',
        userEmail: 'anish@adhikaricorp.com.np',
        feedbackText: 'Sarah engineered our automated inventory list perfectly within a modest budget. She kept the lines of communication transparent and finished ahead of our deadline.',
        projectScope: 'Small Team Automation Portal'
      },
      {
        id: 'fb_2',
        verificationCode: 'SEED_CODE_2',
        customerId: 'inq_2',
        fullName: 'Deepa Shrestha',
        email: 'deepa@sunderlandtech.com',
        company: 'Sunderland Tech',
        service: 'Data Analytics',
        budget: 18500,
        rating: 5,
        comment: 'Marcus developed an incredibly secure database platform for our office operations. The budget alignment was highly precise and the security audit gave our clients peace of mind.',
        status: 'Approved',
        createdAt: '2026-06-12T09:15:00Z',
        lastUpdated: '2026-06-12T09:15:00Z',
        personName: 'Marcus Vance',
        personRole: 'Technical Director',
        userName: 'Deepa Shrestha',
        userEmail: 'deepa@sunderlandtech.com',
        feedbackText: 'Marcus developed an incredibly secure database platform for our office operations. The budget alignment was highly precise and the security audit gave our clients peace of mind.',
        projectScope: 'Enterprise Database Solution'
      }
    ],
    auditLogs: [],
    serviceRegistrations: []
  };
};

export class DbStore {
  private static data: DatabaseSchema;

  private static load() {
    if (!fs.existsSync(STORE_PATH)) {
      this.data = seedData();
      this.save();
    } else {
      try {
        const raw = fs.readFileSync(STORE_PATH, 'utf8');
        this.data = JSON.parse(raw);
        
        let needsSave = false;
        
        // Ensure standard users components are present
        if (!this.data.users || this.data.users.length === 0) {
          const fresh = seedData();
          this.data.users = fresh.users;
          needsSave = true;
        }
        
        // Backfill galleries if absent
        if (!this.data.gallery) {
          const fresh = seedData();
          this.data.gallery = fresh.gallery;
          needsSave = true;
        }

        // Backfill services if absent
        if (!this.data.services) {
          const fresh = seedData();
          this.data.services = fresh.services || [];
          needsSave = true;
        }

        // Backfill feedbacks if absent
        if (!this.data.feedbacks) {
          const fresh = seedData();
          this.data.feedbacks = fresh.feedbacks || [];
          needsSave = true;
        }

        // Backfill auditLogs if absent
        if (!this.data.auditLogs) {
          this.data.auditLogs = [];
          needsSave = true;
        }

        // Backfill eventRegistrations if absent
        if (!this.data.eventRegistrations) {
          this.data.eventRegistrations = [];
          needsSave = true;
        }

        // Upgrade legacy blog posts to our refined 6 professional posts
        const featuresOldBlogs = this.data.blogs && (
          this.data.blogs.length !== 6 || 
          this.data.blogs.some(b => b.title === 'Choosing the Right AI Consulting Partner for Your Business Growth')
        );
        if (featuresOldBlogs) {
          this.data.blogs = seededBlogs;
          needsSave = true;
        }

        // Upgrade legacy event items to our refined 6 professional completed events
        const featuresOldEvents = !this.data.events || (
          this.data.events.length !== 6 ||
          this.data.events.some(e => e.title.includes('AI-Solutions Business Seminar') || !e.overview)
        );
        if (featuresOldEvents) {
          this.data.events = seedData().events;
          needsSave = true;
        }

        // Backfill inquiries fields if absent (status & subject)
        if (this.data.inquiries && this.data.inquiries.length > 0) {
          this.data.inquiries.forEach(inq => {
            if (!inq.status) {
              inq.status = 'Pending';
              needsSave = true;
            }
            if (!inq.subject) {
              inq.subject = 'Specification Inquiry';
              needsSave = true;
            }
          });
        }

        // Backfill serviceRegistrations if absent or from inquiries with verificationCode
        if (!this.data.serviceRegistrations) {
          this.data.serviceRegistrations = [];
          needsSave = true;
        }

        if (this.data.inquiries && this.data.inquiries.length > 0) {
          this.data.inquiries.forEach(inq => {
            if (inq.verificationCode) {
              const codeClean = inq.verificationCode.trim();
              if (!inq.approvalStatus) {
                inq.approvalStatus = 'Approved';
                needsSave = true;
              }
              const alreadyExists = this.data.serviceRegistrations!.some(
                reg => reg.verificationCode.trim() === codeClean
              );
              if (!alreadyExists) {
                this.data.serviceRegistrations!.push({
                  id: 'reg_' + inq.id,
                  inquiryId: inq.id,
                  customerId: inq.id,
                  customerName: inq.fullName,
                  email: inq.email,
                  company: inq.company || '',
                  selectedService: inq.selectedService || 'AI Consulting',
                  selectedBudget: inq.estimatedBudget || 'N/A',
                  registrationDate: inq.createdAt || new Date().toISOString(),
                  verificationCode: inq.verificationCode,
                  approvalStatus: 'Approved'
                });
                needsSave = true;
              } else {
                const reg = this.data.serviceRegistrations!.find(r => r.verificationCode.trim() === codeClean);
                if (reg && !reg.approvalStatus) {
                  reg.approvalStatus = 'Approved';
                  reg.customerId = inq.id;
                  needsSave = true;
                }
              }
            }
          });
        }
        
        if (needsSave) {
          this.save();
        }
      } catch (err) {
        console.error('Failed to read data store. Re-seeding database...', err);
        this.data = seedData();
        this.save();
      }
    }
  }

  private static save() {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to save data store:', err);
    }
  }

  // Auth Operations
  static getUsers() {
    this.load();
    return this.data.users;
  }

  static getUserByUsername(username: string) {
    this.load();
    return this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase());
  }

  static registerUser(username: string, passwordHash: string, email?: string) {
    this.load();
    const existing = this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (existing) {
      return null;
    }
    const newUser = {
      id: 'user_' + Date.now(),
      username: username,
      passwordHash: passwordHash,
      role: (username.toLowerCase() === 'admin' ? 'admin' : 'user') as 'admin' | 'user',
      email: email || '',
      profileImage: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g_m1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230ea5e9"/><stop offset="100%" stop-color="%232563eb"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="url(%23g_m1)"/><path d="M50,22 C41,22 34,29 34,38 C34,45 39,51 45,53 L45,58 L32,64 C25,67 21,74 21,81 L21,82 L79,82 L79,81 C79,74 75,67 68,64 L55,58 L55,53 C61,51 66,45 66,38 C66,29 59,22 50,22 Z" fill="%23ffffff"/></svg>',
      companyName: 'AI-Solutions',
      companyInfo: 'SaaS development and enterprise computing architectures.'
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  // Audit Logs
  static getAuditLogs() {
    this.load();
    if (!this.data.auditLogs) {
      this.data.auditLogs = [];
    }
    return this.data.auditLogs;
  }

  static addAuditLog(log: { action: string; username: string; ip: string; details: string }) {
    this.load();
    if (!this.data.auditLogs) {
      this.data.auditLogs = [];
    }
    const newLog: AuditLogItem = {
      id: 'log_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      time: new Date().toISOString(),
      ...log
    };
    this.data.auditLogs.unshift(newLog);
    if (this.data.auditLogs.length > 200) {
      this.data.auditLogs = this.data.auditLogs.slice(0, 200);
    }
    this.save();
    return newLog;
  }

  // Blog CRUD
  static getBlogs() {
    this.load();
    return this.data.blogs;
  }

  static addBlog(blog: Omit<Blog, 'id'>) {
    this.load();
    const newBlog: Blog = {
      ...blog,
      id: 'blog_' + Date.now()
    };
    this.data.blogs.unshift(newBlog);
    this.save();
    return newBlog;
  }

  static editBlog(id: string, updated: Partial<Blog>) {
    this.load();
    const index = this.data.blogs.findIndex(b => b.id === id);
    if (index !== -1) {
      this.data.blogs[index] = { ...this.data.blogs[index], ...updated, id };
      this.save();
      return this.data.blogs[index];
    }
    return null;
  }

  static deleteBlog(id: string) {
    this.load();
    const initialLen = this.data.blogs.length;
    this.data.blogs = this.data.blogs.filter(b => b.id !== id);
    if (this.data.blogs.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Event CRUD
  static getEvents() {
    this.load();
    return this.data.events;
  }

  static addEvent(evt: Omit<EventItem, 'id'>) {
    this.load();
    const newEvt: EventItem = {
      ...evt,
      id: 'event_' + Date.now()
    };
    this.data.events.unshift(newEvt);
    this.save();
    return newEvt;
  }

  static editEvent(id: string, updated: Partial<EventItem>) {
    this.load();
    const index = this.data.events.findIndex(e => e.id === id);
    if (index !== -1) {
      this.data.events[index] = { ...this.data.events[index], ...updated, id };
      this.save();
      return this.data.events[index];
    }
    return null;
  }

  static deleteEvent(id: string) {
    this.load();
    const initialLen = this.data.events.length;
    this.data.events = this.data.events.filter(e => e.id !== id);
    if (this.data.events.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Feedbacks CRUD
  static getFeedbacks() {
    this.load();
    return this.data.feedbacks || [];
  }

  static addFeedback(fb: Omit<ProjectFeedback, 'id' | 'createdAt' | 'status' | 'lastUpdated'> & { status?: 'Approved' | 'Pending' | 'Rejected' | 'New' | 'Reviewed' }) {
    this.load();
    if (!this.data.feedbacks) {
      this.data.feedbacks = [];
    }
    const newFb: ProjectFeedback = {
      ...fb,
      status: fb.status || 'Pending',
      id: 'fb_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };
    this.data.feedbacks.unshift(newFb);
    this.save();
    return newFb;
  }

  static editFeedback(id: string, updated: Partial<ProjectFeedback>) {
    this.load();
    if (!this.data.feedbacks) return null;
    const index = this.data.feedbacks.findIndex(fb => fb.id === id);
    if (index !== -1) {
      this.data.feedbacks[index] = {
        ...this.data.feedbacks[index],
        ...updated,
        id,
        lastUpdated: new Date().toISOString()
      };
      this.save();
      return this.data.feedbacks[index];
    }
    return null;
  }

  static updateFeedbackStatus(id: string, status: 'Approved' | 'Pending' | 'Rejected' | 'New' | 'Reviewed') {
    this.load();
    if (!this.data.feedbacks) return null;
    const idx = this.data.feedbacks.findIndex(fb => fb.id === id);
    if (idx !== -1) {
      this.data.feedbacks[idx].status = status;
      this.data.feedbacks[idx].lastUpdated = new Date().toISOString();
      this.save();
      return this.data.feedbacks[idx];
    }
    return null;
  }

  static deleteFeedback(id: string) {
    this.load();
    if (!this.data.feedbacks) return false;
    const initialLen = this.data.feedbacks.length;
    this.data.feedbacks = this.data.feedbacks.filter(fb => fb.id !== id);
    if (this.data.feedbacks.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Inquiries CRUD
  static getInquiries() {
    this.load();
    return this.data.inquiries;
  }

  static addInquiry(inq: Omit<Inquiry, 'id' | 'createdAt' | 'status' | 'subject' | 'replies'> & Partial<Pick<Inquiry, 'status' | 'subject' | 'replies'>>) {
    this.load();
    const newInq: Inquiry = {
      ...inq,
      status: inq.status || 'New',
      subject: inq.subject || 'Specification Inquiry',
      replies: inq.replies || [],
      id: 'inq_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    this.data.inquiries.unshift(newInq);
    this.save();
    return newInq;
  }

  static addInquiryReply(inquiryId: string, reply: { adminUsername: string; message: string; recipientEmail?: string; subject?: string; status?: string }) {
    this.load();
    const idx = this.data.inquiries.findIndex(i => i.id === inquiryId);
    if (idx !== -1) {
      const inq = this.data.inquiries[idx];
      if (!inq.replies) inq.replies = [];
      const newReply = {
        ...reply,
        id: 'reply_' + Date.now(),
        createdAt: new Date().toISOString()
      };
      inq.replies.push(newReply);
      inq.status = 'Responded';
      this.save();
      return { inquiry: inq, reply: newReply };
    }
    return null;
  }

  static updateInquiryStatus(id: string, status: 'New' | 'In Progress' | 'Responded' | 'Closed' | 'Pending' | 'Completed') {
    this.load();
    const idx = this.data.inquiries.findIndex(i => i.id === id);
    if (idx !== -1) {
      this.data.inquiries[idx].status = status;
      this.save();
      return this.data.inquiries[idx];
    }
    return null;
  }

  static updateInquiry(id: string, updatedFields: Partial<Inquiry>) {
    this.load();
    const idx = this.data.inquiries.findIndex(i => i.id === id);
    if (idx !== -1) {
      this.data.inquiries[idx] = {
        ...this.data.inquiries[idx],
        ...updatedFields
      };
      this.save();
      return this.data.inquiries[idx];
    }
    return null;
  }

  static deleteInquiry(id: string) {
    this.load();
    const initialLen = this.data.inquiries.length;
    this.data.inquiries = this.data.inquiries.filter(i => i.id !== id);
    if (this.data.serviceRegistrations) {
      this.data.serviceRegistrations = this.data.serviceRegistrations.filter(r => r.inquiryId !== id);
    }
    if (this.data.inquiries.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Service Registrations CRUD
  static getServiceRegistrations() {
    this.load();
    if (!this.data.serviceRegistrations) {
      this.data.serviceRegistrations = [];
      this.save();
    }
    return this.data.serviceRegistrations;
  }

  static addServiceRegistration(reg: Omit<ServiceRegistration, 'id'>) {
    this.load();
    if (!this.data.serviceRegistrations) {
      this.data.serviceRegistrations = [];
    }
    const newReg: ServiceRegistration = {
      ...reg,
      id: 'reg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7)
    };
    this.data.serviceRegistrations.unshift(newReg);
    this.save();
    return newReg;
  }

  static deleteServiceRegistration(id: string) {
    this.load();
    if (!this.data.serviceRegistrations) return false;
    const initialLen = this.data.serviceRegistrations.length;
    this.data.serviceRegistrations = this.data.serviceRegistrations.filter(r => r.id !== id);
    if (this.data.serviceRegistrations.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  static updateServiceRegistrationApproval(inquiryId: string, approvalStatus: 'Pending' | 'Approved' | 'Revoked' | 'Rejected') {
    this.load();
    if (!this.data.serviceRegistrations) {
      this.data.serviceRegistrations = [];
    }
    const reg = this.data.serviceRegistrations.find(r => r.inquiryId === inquiryId);
    if (reg) {
      reg.approvalStatus = approvalStatus;
    }
    const idx = this.data.inquiries.findIndex(i => i.id === inquiryId);
    if (idx !== -1) {
      this.data.inquiries[idx].approvalStatus = approvalStatus;
    }
    this.save();
    return reg;
  }

  // Gallery CRUD
  static getGallery() {
    this.load();
    if (!this.data.gallery) {
      this.data.gallery = [];
      this.save();
    }
    return this.data.gallery;
  }

  static addGallery(item: Omit<GalleryItem, 'id'>) {
    this.load();
    if (!this.data.gallery) {
      this.data.gallery = [];
    }
    const newGalleryItem: GalleryItem = {
      ...item,
      id: 'gal_' + Date.now()
    };
    this.data.gallery.unshift(newGalleryItem);
    this.save();
    return newGalleryItem;
  }

  static editGallery(id: string, updated: Partial<GalleryItem>) {
    this.load();
    if (!this.data.gallery) return null;
    const index = this.data.gallery.findIndex(g => g.id === id);
    if (index !== -1) {
      this.data.gallery[index] = { ...this.data.gallery[index], ...updated, id };
      this.save();
      return this.data.gallery[index];
    }
    return null;
  }

  static deleteGallery(id: string) {
    this.load();
    if (!this.data.gallery) return false;
    const initialLen = this.data.gallery.length;
    this.data.gallery = this.data.gallery.filter(g => g.id !== id);
    if (this.data.gallery.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Admin and company configuration
  static getAdminProfile() {
    this.load();
    const adminUser = this.data.users.find(u => u.id === 'admin_1');
    if (adminUser) {
      return {
        username: adminUser.username,
        role: adminUser.role,
        fullName: adminUser.fullName || 'Administrator',
        email: adminUser.email || 'admin@ai-solutions.com',
        profileImage: adminUser.profileImage || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g_f1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23ec4899"/><stop offset="100%" stop-color="%238b5cf6"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="url(%23g_f1)"/><path d="M50,20 C40,20 32,28 32,38 C32,45 37,51 44,53 L44,57 L32,63 C25,66 21,73 21,81 L21,82 L79,82 L79,81 C79,73 75,66 68,63 L56,57 L56,53 C63,51 68,45 68,38 C68,28 60,20 50,20 Z" fill="%23ffffff"/><path d="M50,15 C45,15 30,22 30,34 C30,36 31,38 33,38 C35,38 37,34 50,30 C63,34 65,38 67,38 C69,38 70,36 70,34 C70,22 55,15 50,15 Z" fill="%23ffffff"/></svg>',
        companyName: adminUser.companyName || 'AI-Solutions',
        companyInfo: adminUser.companyInfo || 'SaaS development and enterprise computing architectures.',
        phone: adminUser.phone || '+44 7700 900077',
        jobTitle: adminUser.jobTitle || 'Lead Specialist',
        lastLogin: adminUser.lastLogin || new Date().toLocaleString()
      };
    }
    return null;
  }

  static updateAdminCredentials(username: string, passwordHash?: string, profileImage?: string, companyName?: string, companyInfo?: string, fullName?: string, email?: string, phone?: string, jobTitle?: string) {
    this.load();
    const adminUser = this.data.users.find(u => u.id === 'admin_1');
    if (adminUser) {
      adminUser.username = username;
      if (passwordHash) {
        adminUser.passwordHash = passwordHash;
      }
      if (profileImage !== undefined) adminUser.profileImage = profileImage;
      if (companyName !== undefined) adminUser.companyName = companyName;
      if (companyInfo !== undefined) adminUser.companyInfo = companyInfo;
      if (fullName !== undefined) adminUser.fullName = fullName;
      if (email !== undefined) adminUser.email = email;
      if (phone !== undefined) adminUser.phone = phone;
      if (jobTitle !== undefined) adminUser.jobTitle = jobTitle;
      this.save();
      return {
        id: adminUser.id,
        username: adminUser.username,
        role: adminUser.role,
        fullName: adminUser.fullName,
        email: adminUser.email,
        profileImage: adminUser.profileImage,
        companyName: adminUser.companyName,
        companyInfo: adminUser.companyInfo,
        phone: adminUser.phone,
        jobTitle: adminUser.jobTitle,
        lastLogin: adminUser.lastLogin
      };
    }
    return null;
  }

  static getSystemSettings() {
    this.load();
    const defaults = this.getDefaultSystemSettings();
    if (!this.data.systemSettings) {
      this.data.systemSettings = { ...defaults };
      this.save();
    } else {
      // Ensure any missing sub-fields are backfilled
      this.data.systemSettings = {
        ...defaults,
        ...this.data.systemSettings
      };
    }
    return this.data.systemSettings;
  }

  static updateSystemSettings(settings: Partial<SystemSettings>) {
    this.load();
    if (!this.data.systemSettings) {
      this.data.systemSettings = { ...this.getDefaultSystemSettings() };
    }
    this.data.systemSettings = {
      ...this.data.systemSettings,
      ...settings
    };
    this.save();
    return this.data.systemSettings;
  }

  static resetSystemSettings() {
    this.load();
    this.data.systemSettings = { ...this.getDefaultSystemSettings() };
    this.save();
    return this.data.systemSettings;
  }

  static updateAdminLoginInfo(username: string, loginTime: string, loginLog?: { ip: string | string[]; device: string; status: 'Success' | 'Failed' }) {
    this.load();
    const adminUser = this.data.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (adminUser) {
      if (loginLog && loginLog.status === 'Success') {
        adminUser.lastLogin = loginTime;
      }
      
      if (!this.data.systemSettings) {
        this.data.systemSettings = { ...this.getDefaultSystemSettings() };
      }
      
      if (loginLog) {
        const ipStr = Array.isArray(loginLog.ip) ? loginLog.ip[0] : loginLog.ip;
        let cleanDevice = 'Web Browser';
        if (loginLog.device.includes('Chrome')) {
          cleanDevice = 'Chrome Browser';
        } else if (loginLog.device.includes('Safari') && !loginLog.device.includes('Chrome')) {
          cleanDevice = 'Safari Browser';
        } else if (loginLog.device.includes('Firefox')) {
          cleanDevice = 'Firefox Browser';
        } else if (loginLog.device.includes('Postman')) {
          cleanDevice = 'API Client';
        }
        
        const newLog = {
          id: 'log_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
          time: loginTime,
          ip: ipStr || '127.0.0.1',
          device: cleanDevice,
          status: loginLog.status
        };
        
        if (!this.data.systemSettings.recentLogins) {
          this.data.systemSettings.recentLogins = [];
        }
        this.data.systemSettings.recentLogins.unshift(newLog);
        // Limit to 8 records
        this.data.systemSettings.recentLogins = this.data.systemSettings.recentLogins.slice(0, 8);
      }
      
      this.save();
    }
  }

  private static getDefaultSystemSettings(): SystemSettings {
    return {
      theme: 'dark',
      accentColor: 'blue',
      layout: 'default',
      sidebar: 'expanded',
      fontSize: 'medium',
      borderRadius: 'standard',
      animationsEnabled: true,
      notifyEnquiries: true,
      notifyFeedback: true,
      notifyBlogs: false,
      notifyEvents: true,
      notifyChatbot: true,
      notifySystemAlerts: true,
      notifyEmail: true,
      twoFactorEnabled: false,
      loginAttemptProtection: true,
      sessionTimeout: 30,
      accountLockLimit: 5,
      recentLogins: [
        { id: '1', time: new Date(Date.now() - 3600000).toLocaleString(), ip: '192.168.1.45', device: 'Chrome Browser', status: 'Success' },
        { id: '2', time: new Date(Date.now() - 86400000).toLocaleString(), ip: '192.168.1.12', device: 'Safari Browser', status: 'Success' }
      ],
      companyLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=200',
      supportEmail: 'support@ai-solutions.com',
      telephone: '+44 191 555 0199',
      address: 'Sunderland Tech Park, Sunderland, SR1 1TX, United Kingdom',
      businessHours: 'Mon - Fri: 09:00 - 17:30',
      websiteUrl: 'https://ai-solutions.com'
    };
  }


  // Messages CRUD (Chat widget store)
  static getMessages() {
    this.load();
    return this.data.messages;
  }

  static addMessage(msg: Omit<ChatMessage, 'id' | 'createdAt'>) {
    this.load();
    const newMsg: ChatMessage = {
      ...msg,
      id: 'msg_' + Date.now(),
      createdAt: new Date().toISOString()
    };
    this.data.messages.push(newMsg);
    this.save();
    return newMsg;
  }

  static deleteMessage(id: string) {
    this.load();
    const initialLen = this.data.messages.length;
    this.data.messages = this.data.messages.filter(m => m.id !== id);
    if (this.data.messages.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Services CRUD
  static getServices() {
    this.load();
    if (!this.data.services) {
      this.data.services = [];
      this.save();
    }
    return this.data.services;
  }

  static addService(item: Omit<Service, 'id'>) {
    this.load();
    if (!this.data.services) {
      this.data.services = [];
    }
    const newService: Service = {
      ...item,
      id: 'svc_' + Date.now()
    };
    this.data.services.push(newService);
    this.save();
    return newService;
  }

  static editService(id: string, updated: Partial<Service>) {
    this.load();
    if (!this.data.services) return null;
    const index = this.data.services.findIndex(s => s.id === id);
    if (index !== -1) {
      this.data.services[index] = { ...this.data.services[index], ...updated, id };
      this.save();
      return this.data.services[index];
    }
    return null;
  }

  static deleteService(id: string) {
    this.load();
    if (!this.data.services) return false;
    const initialLen = this.data.services.length;
    this.data.services = this.data.services.filter(s => s.id !== id);
    if (this.data.services.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Event Registration Operations
  static getEventRegistrations() {
    this.load();
    return this.data.eventRegistrations || [];
  }

  static addEventRegistration(reg: Omit<EventRegistration, 'id' | 'registrationDate' | 'status' | 'referenceNumber' | 'communicationHistory'>) {
    this.load();
    if (!this.data.eventRegistrations) {
      this.data.eventRegistrations = [];
    }
    
    // Generate reference number e.g. REG-123456
    const randomDigits = Math.floor(100000 + Math.random() * 900000);
    const referenceNumber = `REG-${randomDigits}`;

    const newReg: EventRegistration = {
      ...reg,
      id: 'reg_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      registrationDate: new Date().toISOString(),
      status: 'Registered',
      referenceNumber,
      communicationHistory: []
    };

    this.data.eventRegistrations.unshift(newReg);
    this.save();
    return newReg;
  }

  static updateEventRegistrationStatus(id: string, status: 'Registered' | 'Confirmed' | 'Attended' | 'Cancelled') {
    this.load();
    if (!this.data.eventRegistrations) return null;
    const idx = this.data.eventRegistrations.findIndex(r => r.id === id);
    if (idx !== -1) {
      this.data.eventRegistrations[idx].status = status;
      this.save();
      return this.data.eventRegistrations[idx];
    }
    return null;
  }

  static addCommunicationLog(regId: string, log: Omit<CommunicationLog, 'id' | 'sentAt'>) {
    this.load();
    if (!this.data.eventRegistrations) return null;
    const idx = this.data.eventRegistrations.findIndex(r => r.id === regId);
    if (idx !== -1) {
      const newLog: CommunicationLog = {
        ...log,
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
        sentAt: new Date().toISOString()
      };
      if (!this.data.eventRegistrations[idx].communicationHistory) {
        this.data.eventRegistrations[idx].communicationHistory = [];
      }
      this.data.eventRegistrations[idx].communicationHistory.unshift(newLog);
      this.save();
      return this.data.eventRegistrations[idx];
    }
    return null;
  }

  // Clear/reset for troubleshooting
  static forceReset() {
    this.data = seedData();
    this.save();
  }
}
