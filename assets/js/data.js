/* ============================================================
   DATA — seeded demo data shared by all screens
   ============================================================ */
window.Data = (function () {
  // Deterministic PRNG
  let seed = 20261130;
  function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function int(min, max) { return Math.floor(min + rnd() * (max - min + 1)); }

  const BRANCHES = ['All branches', 'HQ · Ashok Vihar', 'HQ · Gurgaon Sector 102', 'HQ · Saket', 'HQ · Noida Sector 62', 'HQ · Dwarka'];
  const BRANCH_SHORT = ['All branches', 'Ashok Vihar', 'Gurgaon Sector 102', 'Saket', 'Noida Sector 62', 'Dwarka'];

  const AGENTS = ['Deepali Hooda', 'Omkar Qureshi', 'Zara Eapen', 'Chetan Ghosh', 'Jyoti Lamba', 'Arjun Mehta', 'Nisha Verma', 'Rahul Bhatt'];
  const CAMPAIGNS = ['Winter Offer 2026', 'New Year Bundle', 'Walk-in Drive', 'Referral Bonus', 'Google Ads — Fitness Delhi', 'Instagram Organic'];
  const SOURCES = ['WhatsApp', 'Website Form', 'Referral', 'Walk-in', 'Instagram', 'Unknown'];

  const LEAD_NAMES = ['Zoya Hussain', 'Sanya Kaur', 'Madhuri Singh', 'Tara Krishnan', 'Akshay Bhandari', 'Indira Pillai', 'Ritu Agarwal', 'Kabir Anand', 'Meera Joshi', 'Farhan Ali', 'Divya Nair', 'Rohan Kapoor', 'Ananya Iyer', 'Vikram Rathore', 'Priya Malhotra', 'Siddharth Jain', 'Neha Bansal', 'Aarav Sharma', 'Ishita Bose', 'Karan Chopra', 'Lakshmi Menon', 'Yash Gupta', 'Shreya Pandey', 'Aditya Rao', 'Tanvi Deshmukh', 'Nikhil Sanyal', 'Pooja Shetty', 'Harsh Vardhan', 'Simran Kaur', 'Manav Tandon', 'Riya Sen', 'Devika Pillai', 'Sahil Khanna', 'Anjali Tiwari', 'Rajat Soni', 'Kavya Reddy', 'Mohit Sinha', 'Trisha Ghosh', 'Varun Dhawan', 'Charu Mittal'];
  const STAGES = ['New', 'Contacting', 'Visit scheduled', 'Qualified', 'Converted', 'Unqualified'];
  const OUTCOMES = ['Interested', 'Callback later', 'Not reachable', 'Price concern', 'Joined other', 'No outcome'];

  const LEADS = [];
  const usedPhones = new Set();
  function phone() { let p = '+91-9' + int(100000000, 999999999); while (usedPhones.has(p)) p = '+91-9' + int(100000000, 999999999); usedPhones.add(p); return p; }
  let ld = 10000;
  for (let i = 0; i < 64; i++) {
    const stage = i < 6 ? 'New' : pick(STAGES);
    const d = new Date(2026, 10, 30 - Math.floor(rnd() * 22), 10, int(0, 59));
    LEADS.push({
      id: 'LD-2026-' + String(ld++).padStart(5, '0'),
      date: d,
      dateStr: ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(),
      name: LEAD_NAMES[i % LEAD_NAMES.length],
      phone: phone(),
      source: pick(SOURCES),
      campaign: pick(CAMPAIGNS),
      stage: stage,
      outcome: stage === 'Unqualified' || stage === 'Converted' ? pick(OUTCOMES) : 'No outcome',
      agent: rnd() < 0.16 ? null : pick(AGENTS),
      branch: pick(BRANCH_SHORT.slice(1)),
      followUp: rnd() < 0.55 ? new Date(2026, 11, 1 + int(0, 12)) : null,
      notes: int(0, 6),
      calls: int(0, 9),
      visits: stage === 'Visit scheduled' || stage === 'Qualified' ? int(1, 3) : (stage === 'Converted' ? int(1, 4) : 0),
      value: rnd() < 0.4 ? int(18, 96) * 500 : null
    });
  }

  const TICKET_ASSIGNEES = ['Nitin', 'Bilal Khan', 'Sana Sheikh', 'Ravi Dutta'];
  const TICKET_REQUESTERS = ['Someone Else', 'Mail Customer', 'Portal Customer'];
  const TICKET_CATEGORIES = ['Housekeeping', 'Electrical', 'Plumbing', 'Equipment', 'IT & Network', 'Security'];
  const TICKET_STATES = ['Open', 'In Progress', 'On hold', 'Resolved'];
  const TICKET_PRIORITIES = ['1 · Critical', '2 · High', '3 · Moderate', '4 · Low'];
  const TICKET_DESCS = ['Card machine not accepting payments', 'Shower has no hot water', 'AC leaking near treadmill row', 'Projector in studio not turning on', 'Front desk printer jammed', 'WiFi drops in yoga room', 'Locker #42 key stuck', 'Glass door hinge squeaking', 'Parking gate sensor fault', 'Water dispenser empty on floor 2'];
  const TICKETS = [];
  for (let i = 0; i < 30; i++) {
    const n = 30 - i;
    const state = i < 9 ? 'Open' : (i < 17 ? 'In Progress' : (i < 21 ? 'On hold' : 'Resolved'));
    const prio = i < 4 ? '2 · High' : (i < 6 ? '1 · Critical' : (i < 22 ? '3 · Moderate' : '4 · Low'));
    const opened = new Date(2026, 10, 21 + Math.floor(i / 4), 8 + int(0, 9), int(0, 59));
    TICKETS.push({
      id: 'TCK-2026-' + String(n).padStart(5, '0'),
      num: n,
      priority: prio,
      state: state,
      assignee: i % 3 === 0 ? 'Nitin' : (i % 3 === 1 ? 'Bilal Khan' : pick(TICKET_ASSIGNEES)),
      desc: TICKET_DESCS[i % TICKET_DESCS.length],
      requester: pick(TICKET_REQUESTERS),
      requesterName: pick(['Aarti Nair', 'Suresh Patel', 'Kavya Menon', 'Imran Sheikh', 'Walk-in guest', 'Reception desk']),
      category: pick(TICKET_CATEGORIES),
      branch: i % 2 ? 'HQ · Ashok Vihar' : 'HQ · Gurgaon Sector 102',
      opened: opened,
      slaBreached: (state === 'Open' && i % 4 === 0) || (prio === '1 · Critical' && state !== 'Resolved'),
      slaDueHrs: prio === '1 · Critical' ? 4 : (prio === '2 · High' ? 8 : 24),
      notes: int(2, 14),
      rating: state === 'Resolved' ? pick([5, 4, 5, 3, null]) : null,
      channel: pick(['Portal', 'Phone', 'Walk-in', 'Email'])
    });
  }

  const DEPTS = ['Trainers', 'Front Desk', 'Sales', 'Housekeeping', 'Management', 'Maintenance'];
  const EMP_NAMES = ['Deepali Hooda', 'Omkar Qureshi', 'Zara Eapen', 'Chetan Ghosh', 'Jyoti Lamba', 'Arjun Mehta', 'Nisha Verma', 'Rahul Bhatt', 'Nitin', 'Bilal Khan', 'Sana Sheikh', 'Ravi Dutta', 'Preeti Sabharwal', 'Imran Qureshi', 'Lata Krishnan', 'Gaurav Saxena', 'Mitali Jain', 'Fardeen Khan', 'Rupali Desai', 'Sameer Kulkarni', 'Ayesha Siddiqui', 'Vivek Chauhan', 'Nandini Rao', 'Prateek Sadhu'];
  const EMPLOYEES = EMP_NAMES.map((name, i) => ({
    id: 'EMP-' + String(2041 + i),
    name: name,
    dept: DEPTS[i % DEPTS.length],
    branch: pick(BRANCH_SHORT.slice(1)),
    status: i < 18 ? 'Active' : (i < 21 ? 'On leave' : (i < 23 ? 'Probation' : 'Exited')),
    shift: pick(['Morning · 6a–2p', 'General · 9a–6p', 'Evening · 2p–10p']),
    manager: i < 6 ? 'Super Admin' : AGENTS[i % AGENTS.length],
    email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@company.com',
    phone: phone(),
    joined: new Date(2023 + (i % 4), (i * 3) % 12, 5 + (i % 20)),
    attendance: int(86, 100)
  }));

  const TASKS = [
    { id: 'TSK-841', title: 'Follow up with 12 visit-scheduled leads', list: 'Sales · November', status: 'In Progress', priority: 'High', assignee: 'Deepali Hooda', due: 'Today · 5:00 PM', sla: true, tags: ['Leads', 'Follow-ups'], sub: 4, subDone: 2, comments: 3 },
    { id: 'TSK-840', title: 'Prepare Diw-to-Jan membership pricing deck', list: 'Sales · November', status: 'In Progress', priority: 'Medium', assignee: 'Arjun Mehta', due: 'Tomorrow', sla: false, tags: ['Pricing'], sub: 6, subDone: 6, comments: 8 },
    { id: 'TSK-839', title: 'Reconcile November Gurgaon invoices', list: 'Finance', status: 'Blocked', priority: 'High', assignee: 'Nisha Verma', due: 'Overdue · 29 Nov', sla: true, tags: ['Finance'], sub: 3, subDone: 1, comments: 5 },
    { id: 'TSK-838', title: 'Onboard 2 new trainers — Ashok Vihar', list: 'HR · December', status: 'To Do', priority: 'Medium', assignee: 'Jyoti Lamba', due: '4 Dec', sla: false, tags: ['HR'], sub: 8, subDone: 0, comments: 1 },
    { id: 'TSK-837', title: 'Renew fire-safety certificate — Saket', list: 'Ops · Compliance', status: 'To Do', priority: 'Critical', assignee: null, due: '5 Dec', sla: true, tags: ['Compliance'], sub: 2, subDone: 0, comments: 0 },
    { id: 'TSK-836', title: 'WhatsApp broadcast — New Year offer copy', list: 'Marketing', status: 'In Progress', priority: 'Low', assignee: 'Zara Eapen', due: '6 Dec', sla: false, tags: ['Marketing'], sub: 2, subDone: 1, comments: 2 },
    { id: 'TSK-835', title: 'Fix kiosk face-match threshold drift', list: 'Product', status: 'Blocked', priority: 'High', assignee: 'Rahul Bhatt', due: 'Overdue · 28 Nov', sla: true, tags: ['Product', 'Bug'], sub: 4, subDone: 2, comments: 11 },
    { id: 'TSK-834', title: 'Quarterly member NPS survey launch', list: 'Marketing', status: 'Done', priority: 'Medium', assignee: 'Omkar Qureshi', due: 'Completed · 27 Nov', sla: false, tags: ['Marketing'], sub: 5, subDone: 5, comments: 4 },
    { id: 'TSK-833', title: 'Audit trainer shift logs — Noida', list: 'HR · December', status: 'To Do', priority: 'Low', assignee: 'Chetan Ghosh', due: '8 Dec', sla: false, tags: ['HR'], sub: 0, subDone: 0, comments: 0 },
    { id: 'TSK-832', title: 'Escalate: repeated AC complaints — Gurgaon', list: 'Ops · Compliance', status: 'Blocked', priority: 'Critical', assignee: null, due: 'Overdue · 26 Nov', sla: true, tags: ['Escalation'], sub: 1, subDone: 0, comments: 6 },
    { id: 'TSK-831', title: 'Draft December roster — Saket front desk', list: 'HR · December', status: 'In Progress', priority: 'Medium', assignee: 'Lata Krishnan', due: '3 Dec', sla: false, tags: ['Roster'], sub: 3, subDone: 1, comments: 0 },
    { id: 'TSK-830', title: 'Lead source mapping cleanup — Dwarka', list: 'Sales · November', status: 'Done', priority: 'Low', assignee: 'Deepali Hooda', due: 'Completed · 25 Nov', sla: false, tags: ['Leads'], sub: 2, subDone: 2, comments: 1 }
  ];

  const FOLLOWUPS = [
    { id: 'FU-2201', lead: 'Kabir Anand', agent: 'Deepali Hooda', type: 'Call', when: 'Today · 11:30 AM', stage: 'Contacting', status: 'Due today', note: 'Wants morning slot pricing' },
    { id: 'FU-2200', lead: 'Meera Joshi', agent: 'Zara Eapen', type: 'Visit', when: 'Today · 4:00 PM', stage: 'Visit scheduled', status: 'Due today', note: 'Studio tour + body assessment' },
    { id: 'FU-2199', lead: 'Farhan Ali', agent: 'Omkar Qureshi', type: 'WhatsApp', when: 'Today · 6:15 PM', stage: 'Contacting', status: 'Due today', note: 'Send couple-membership PDF' },
    { id: 'FU-2198', lead: 'Divya Nair', agent: 'Jyoti Lamba', type: 'Call', when: 'Tomorrow · 10:00 AM', stage: 'Qualified', status: 'Upcoming', note: 'Decision-maker call — corporate plan' },
    { id: 'FU-2197', lead: 'Rohan Kapoor', agent: 'Chetan Ghosh', type: 'Visit', when: 'Tomorrow · 12:30 PM', stage: 'Visit scheduled', status: 'Upcoming', note: 'Trial session booked' },
    { id: 'FU-2196', lead: 'Ananya Iyer', agent: 'Deepali Hooda', type: 'Call', when: '3 Dec · 2:00 PM', stage: 'Contacting', status: 'Upcoming', note: 'Compare quarterly vs annual' },
    { id: 'FU-2195', lead: 'Vikram Rathore', agent: 'Omkar Qureshi', type: 'Call', when: 'Completed · Today 9:40 AM', stage: 'Qualified', status: 'Completed', note: 'Confirmed budget, wants invoice' },
    { id: 'FU-2194', lead: 'Priya Malhotra', agent: 'Zara Eapen', type: 'WhatsApp', when: 'Completed · Today 8:55 AM', stage: 'Contacting', status: 'Completed', note: 'Shared timetable, asked to call Friday' }
  ];

  const LEAVES = [
    { id: 'LV-332', emp: 'Mitali Jain', type: 'Casual leave', days: 2, from: '4 Dec', to: '5 Dec', status: 'Waiting for you', reason: 'Family function out of town' },
    { id: 'LV-331', emp: 'Fardeen Khan', type: 'Sick leave', days: 1, from: '1 Dec', to: '1 Dec', status: 'Waiting for you', reason: 'Fever, doctor advised rest' },
    { id: 'LV-330', emp: 'Rupali Desai', type: 'Comp-off', days: 1, from: '6 Dec', to: '6 Dec', status: 'Waiting for you', reason: 'Worked Diwali weekend shift' },
    { id: 'LV-329', emp: 'Sameer Kulkarni', type: 'Casual leave', days: 3, from: '10 Dec', to: '12 Dec', status: 'Waiting for you', reason: 'Trip planned with family' },
    { id: 'LV-328', emp: 'Ayesha Siddiqui', type: 'Paid leave', days: 2, from: '18 Nov', to: '19 Nov', status: 'Approved', reason: 'Personal' },
    { id: 'LV-327', emp: 'Vivek Chauhan', type: 'Loss of pay', days: 1, from: '15 Nov', to: '15 Nov', status: 'Approved', reason: 'Exhausted casual quota' },
    { id: 'LV-326', emp: 'Nandini Rao', type: 'Sick leave', days: 2, from: '12 Nov', to: '13 Nov', status: 'Rejected', reason: 'Insufficient documents attached' }
  ];

  const PAYS = ['Apr 2026', 'May 2026', 'Jun 2026', 'Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026'];
  const PAYROLL = PAYPSLIPS();
  function PAYPSLIPS() {
    return PAYS.map((m, i) => ({
      month: m, gross: int(58000, 82000), deductions: int(4000, 11000), net: 0, status: i === 7 ? 'Processing' : 'Paid', paidOn: i === 7 ? null : new Date(2026, 3 + i, 28)
    })).map(p => ({ ...p, net: p.gross - p.deductions }));
  }

  const DOCUMENTS = [
    { id: 'DOC-101', name: 'Aadhaar card — front & back.pdf', cat: 'ID & Address', size: '1.8 MB', updated: '22 Nov 2026', status: 'Verified' },
    { id: 'DOC-102', name: 'PAN card.pdf', cat: 'ID & Address', size: '0.4 MB', updated: '22 Nov 2026', status: 'Verified' },
    { id: 'DOC-103', name: 'Rental agreement.pdf', cat: 'ID & Address', size: '3.2 MB', updated: '18 Nov 2026', status: 'Pending review' },
    { id: 'DOC-104', name: 'Graduation certificate.pdf', cat: 'Education & Employment', size: '2.1 MB', updated: '12 Nov 2026', status: 'Verified' },
    { id: 'DOC-105', name: 'Relieving letter — previous employer.pdf', cat: 'Education & Employment', size: '0.9 MB', updated: '12 Nov 2026', status: 'Verified' },
    { id: 'DOC-106', name: 'Form 16 — FY 2025-26.pdf', cat: 'Tax proofs', size: '0.6 MB', updated: '30 Nov 2026', status: 'New' },
    { id: 'DOC-107', name: 'HRA rent receipts — Q2.pdf', cat: 'Tax proofs', size: '1.1 MB', updated: '30 Nov 2026', status: 'New' },
    { id: 'DOC-108', name: 'Medical insurance declaration.pdf', cat: 'Medical & Other', size: '0.7 MB', updated: '5 Nov 2026', status: 'Verified' }
  ];

  const PUNCH_LOG = [
    { emp: 'Deepali Hooda', branch: 'Ashok Vihar', punchIn: '06:02', punchOut: null, status: 'Present', code: 'P', device: 'Kiosk · Main gate' },
    { emp: 'Omkar Qureshi', branch: 'Ashok Vihar', punchIn: '09:14', punchOut: null, status: 'Short hours', code: 'PS', device: 'Mobile GPS' },
    { emp: 'Zara Eapen', branch: 'Gurgaon Sector 102', punchIn: '06:00', punchOut: '14:04', status: 'Present', code: 'P', device: 'Kiosk · Main gate' },
    { emp: 'Chetan Ghosh', branch: 'Gurgaon Sector 102', punchIn: null, punchOut: null, status: 'Absent — not marked', code: 'A', device: '—' },
    { emp: 'Jyoti Lamba', branch: 'Saket', punchIn: '09:41', punchOut: null, status: 'Missed punch', code: 'MP', device: 'Kiosk · Reception' },
    { emp: 'Arjun Mehta', branch: 'Saket', punchIn: '08:59', punchOut: '18:03', status: 'Present', code: 'P', device: 'Mobile GPS' },
    { emp: 'Nisha Verma', branch: 'Noida Sector 62', punchIn: '09:06', punchOut: '17:58', status: 'Present', code: 'P', device: 'Mobile GPS' },
    { emp: 'Rahul Bhatt', branch: 'Noida Sector 62', punchIn: '10:22', punchOut: null, status: 'Half day', code: 'HD', device: 'Kiosk · Main gate' },
    { emp: 'Nitin', branch: 'Ashok Vihar', punchIn: null, punchOut: null, status: 'Weekly off', code: 'WO', device: '—' },
    { emp: 'Bilal Khan', branch: 'Gurgaon Sector 102', punchIn: '09:02', punchOut: null, status: 'Present', code: 'P', device: 'Mobile GPS' }
  ];

  const ANNOUNCEMENTS = [
    { id: 1, author: 'Super Admin', title: 'Annual health camp — 12 Dec', body: 'Free BMI, vitals and physio consult at HQ · Ashok Vihar between 9 AM and 2 PM. Slots open on the HRMS home screen.', when: 'Today · 9:20 AM', audience: 'All branches' },
    { id: 2, author: 'Jyoti Lamba', title: 'New Year roster preferences', body: 'Submit shift preferences for the last week of December before 5 Dec. Late preferences will be auto-assigned.', when: 'Yesterday · 4:40 PM', audience: 'All branches' }
  ];

  const WHATSAPP_CHATS = [
    { id: 1, name: 'Kabir Anand', leadStage: 'Contacting', unread: 3, mine: true, last: 'Sending the annual plan details now — quick call at 6?', time: '10:42 AM', msgs: [
      { me: false, text: 'Hi, is the annual membership still on discount?', time: '10:28 AM' },
      { me: true, text: 'Yes! Annual is ₹21,999 with 2 months free + 1 PT session', time: '10:30 AM' },
      { me: false, text: 'Sounds good. Can you share the breakup?', time: '10:38 AM' },
      { me: false, text: 'And also the group class timings', time: '10:39 AM' },
      { me: false, text: 'Preferably early morning slots 🙏', time: '10:40 AM' }
    ]},
    { id: 2, name: 'Meera Joshi', leadStage: 'Visit scheduled', unread: 1, mine: true, last: 'Confirmed, see you at 4 👍', time: '10:12 AM', msgs: [
      { me: true, text: 'Reminder: studio tour today 4 PM at HQ · Ashok Vihar', time: '9:58 AM' },
      { me: false, text: 'Confirmed, see you at 4 👍', time: '10:12 AM' }
    ]},
    { id: 3, name: 'Priya Malhotra', leadStage: 'Contacting', unread: 0, mine: false, last: 'Will decide by Friday, thanks!', time: 'Yesterday', msgs: [
      { me: true, text: 'Shared the quarterly vs annual comparison above', time: 'Yst 5:40 PM' },
      { me: false, text: 'Will decide by Friday, thanks!', time: 'Yst 6:02 PM' }
    ]},
    { id: 4, name: 'Rohan Kapoor', leadStage: 'Visit scheduled', unread: 2, mine: false, last: 'Can we move the trial to evening?', time: 'Yesterday', msgs: [
      { me: true, text: 'Trial session booked for tomorrow 12:30 PM', time: 'Yst 3:10 PM' },
      { me: false, text: 'Can we move the trial to evening?', time: 'Yst 5:45 PM' },
      { me: false, text: 'Work has a review call at noon', time: 'Yst 5:45 PM' }
    ]},
    { id: 5, name: 'Kavya Reddy', leadStage: 'New', unread: 1, mine: true, last: 'Just submitted the website form', time: 'Yesterday', msgs: [
      { me: false, text: 'Just submitted the website form', time: 'Yst 2:22 PM' }
    ]}
  ];

  const NOTIFICATIONS = {
    lms: [
      { ic: 'target', tone: 'indigo', t: '18 new leads captured overnight', s: 'Website form & WhatsApp — all branches', time: '2m' },
      { ic: 'phone-call', tone: 'red', t: '3 follow-ups overdue', s: 'Assigned to Deepali Hooda', time: '20m' },
      { ic: 'user-plus', tone: 'green', t: 'Lead converted — Ananya Iyer', s: '₹34,500 annual · Ashok Vihar', time: '1h' }
    ],
    hrms: [
      { ic: 'calendar-check', tone: 'amber', t: '2 leave requests waiting for you', s: 'Mitali Jain, Fardeen Khan', time: '8m' },
      { ic: 'timer', tone: 'red', t: 'Shift regularization pending', s: 'Jyoti Lamba — missed punch 9:41 AM', time: '35m' },
      { ic: 'scan-face', tone: 'blue', t: '4 face registrations need HR review', s: 'New hires — Gurgaon Sector 102', time: '2h' }
    ],
    tasks: [
      { ic: 'alert-triangle', tone: 'red', t: 'TSK-839 is overdue by 1 day', s: 'Reconcile November Gurgaon invoices', time: '12m' },
      { ic: 'kanban', tone: 'indigo', t: 'Arjun moved TSK-840 to In Progress', s: 'Membership pricing deck', time: '1h' },
      { ic: 'clipboard-check', tone: 'green', t: 'TSK-834 marked as Done', s: 'Quarterly member NPS survey launch', time: '3h' }
    ],
    tms: [
      { ic: 'alert-triangle', tone: 'red', t: 'SLA breach — TCK-2026-00030', s: 'Card machine payments · Ashok Vihar', time: '5m' },
      { ic: 'message-square', tone: 'blue', t: 'New note on TCK-2026-00028', s: 'Bilal Khan: spare part ordered, ETA Friday', time: '40m' },
      { ic: 'check-circle', tone: 'green', t: 'TCK-2026-00013 resolved', s: 'Guest rated the fix 5/5', time: '2h' }
    ],
    admin: [
      { ic: 'key', tone: 'purple', t: 'API token expiring in 7 days', s: 'lms-webhook-prod · created by Nitin', time: '1h' },
      { ic: 'building', tone: 'indigo', t: 'New branch provisioned', s: 'HQ · Dwarka — go-live checklist pending', time: '1d' }
    ],
    sa: [
      { ic: 'rocket', tone: 'indigo', t: 'Module update shipped', s: 'LMS v2.14 — bulk assign performance 3× faster', time: '30m' }
    ]
  };

  const ACTIVITY = [
    { t: 'Lead stage changed', s: 'New → Contacting', who: 'Deepali Hooda', time: 'Today · 11:42 AM', accent: true },
    { t: 'Call logged · 6m 20s', s: 'Discussed annual plan, asked for breakup on WhatsApp', who: 'Deepali Hooda', time: 'Today · 11:38 AM' },
    { t: 'Follow-up scheduled', s: 'Call · Tomorrow 10:00 AM', who: 'Deepali Hooda', time: 'Today · 11:37 AM' },
    { t: 'Lead created', s: 'Source: Website form · Campaign: Winter Offer 2026', who: 'System', time: 'Today · 9:12 AM' }
  ];

  function initials(name) {
    return name.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }
  function avatarColor(name) {
    let h = 0; for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return h % 8;
  }
  function avatarHtml(name, size) {
    const cls = ['sm', '', 'lg', 'xl'][size] || '';
    return '<span class="avatar ' + cls + ' ac-' + avatarColor(name) + '">' + initials(name) + '</span>';
  }

  const USER = { name: 'Super Admin', role: 'Super Admin', email: 'super.admin@company.com', branch: 'All branches' };

  return {
    BRANCHES, BRANCH_SHORT, AGENTS, CAMPAIGNS, SOURCES,
    LEADS, STAGES, OUTCOMES,
    TICKETS, TICKET_STATES, TICKET_PRIORITIES, TICKET_CATEGORIES,
    EMPLOYEES, DEPTS, TASKS, FOLLOWUPS, LEAVES, PAYROLL, DOCUMENTS,
    PUNCH_LOG, ANNOUNCEMENTS, WHATSAPP_CHATS, NOTIFICATIONS, ACTIVITY,
    initials, avatarColor, avatarHtml, USER
  };
})();
