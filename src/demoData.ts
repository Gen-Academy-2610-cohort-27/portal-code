import type { TeamMember, WorkspaceData } from './types'

export const demoData: WorkspaceData = {
  tasks: [
    { id:'t1', title:'Frame the project opportunity', description:'Turn the problem space into a crisp, testable challenge.', status:'Done', owner:'Vishal Gadhia', due_date:'2026-10-12', priority:'High' },
    { id:'t2', title:'Map the agent workflow', description:'Document tools, handoffs, and human checkpoints.', status:'In Progress', owner:'Abish Vazhayil', due_date:'2026-10-22', priority:'High' },
    { id:'t3', title:'Draft evaluation rubric', description:'Define success, failure, and safety criteria.', status:'Ready', owner:'James Bowen', due_date:'2026-10-24', priority:'Medium' },
    { id:'t4', title:'Test shared persistence', description:'Verify updates across two authenticated sessions.', status:'Review', owner:'Sabari Sathya Udayachandran', due_date:'2026-10-25', priority:'High' },
    { id:'t5', title:'Record final walkthrough', description:'Capture a concise demo for cohort review.', status:'Backlog', owner:'Tiffany Meyers', due_date:'2026-10-29', priority:'Medium' },
    { id:'t6', title:'Confirm API allowance', description:'Waiting on project constraint clarification.', status:'Blocked', owner:'Nilesh Shrimali', due_date:'2026-10-21', priority:'Low' }
  ],
  decisions: [
    { id:'d1', title:'Prototype one narrow workflow', context:'Breadth would weaken the evaluation window.', outcome:'Build one end-to-end path with visible human approval.', decided_on:'2026-10-14', owner:'Group 27' },
    { id:'d2', title:'Use shared cloud persistence', context:'The cohort needs one dependable source of truth.', outcome:'Supabase is the production datastore; demo mode stays local-only.', decided_on:'2026-10-16', owner:'Group 27' }
  ],
  meetings: [
    { id:'m1', title:'Weekly studio', scheduled_at:'2026-10-22T17:00', agenda:'Prototype review · blockers · next experiment', notes:'Bring one concrete user journey and one open question.' },
    { id:'m2', title:'Demo rehearsal', scheduled_at:'2026-10-28T17:30', agenda:'Run the five-minute story end to end', notes:'Assign narrator and backup screen-sharer.' }
  ],
  resources: [
    { id:'r1', title:'Project brief', url:'', category:'Brief', note:'Add the shared brief URL when the Drive folder is ready.' },
    { id:'r2', title:'Evaluation notes', url:'https://example.com', category:'Research', note:'Illustrative demo link only.' }
  ],
  links: [
    { id:'l1', label:'Gen Academy', url:'https://thegenacademy.com/' },
    { id:'l2', label:'Mastering AI Agents course', url:'https://maven.com/aishwarya-srinivasan/mastering-ai-agents' }
  ],
  polls: [
    { id:'p1', question:'Which day works for the rehearsal?', options:['Tuesday','Wednesday','Thursday'], votes:{ Tuesday:2, Wednesday:4, Thursday:1 }, status:'Open' },
    { id:'p2', question:'Which prototype direction should lead?', options:['Guided copilot','Autonomous runner'], votes:{'Guided copilot':5,'Autonomous runner':2}, status:'Closed' }
  ]
}

// Private roster rendered only inside the member/demo workspace.
export const teamSeed: TeamMember[] = [
  { id:'u1', name:'Vishal Gadhia', role:'Team member', email:'vishal.gadhia@gmail.com', linkedin:'https://www.linkedin.com/in/vishalgadhia', location:'Bolingbrook, IL' },
  { id:'u2', name:'Abish Vazhayil', role:'Team member', email:'absvaz@gmail.com', linkedin:'https://www.linkedin.com/in/abishvazhayil', location:'Buffalo Grove, IL' },
  { id:'u3', name:'James Bowen', role:'Coordinator', email:'jsbowenpe@gmail.com', linkedin:'https://www.linkedin.com/in/jim-bowen-360b6112', location:'Chatsworth, IL' },
  { id:'u4', name:'Sabari Sathya Udayachandran', role:'Team member', email:'sabarisathya@gmail.com', linkedin:'https://www.linkedin.com/in/sabari-sathya-pmp-71071954/', location:'Chicago, IL' },
  { id:'u5', name:'Tiffany Meyers', role:'Team member', email:'meyers.tiffany@gmail.com', linkedin:'https://www.linkedin.com/in/tiffanymeyers', location:'Chicago, IL' },
  { id:'u6', name:'Nilesh Shrimali', role:'Team member', email:'nshrimali@salesforce.com', linkedin:'https://www.linkedin.com/in/nilesh-shrimali', location:'Naperville, IL' }
]
