-- PRIVATE development seed. Run only after schema migration; never expose these records publicly.
insert into public.tasks (title, description, status, owner, due_date, priority) values
('Frame the project opportunity','Turn the problem space into a crisp, testable challenge.','Done','Vishal Gadhia','2026-10-12','High'),
('Map the agent workflow','Document tools, handoffs, and human checkpoints.','In Progress','Abish Vazhayil','2026-10-22','High'),
('Draft evaluation rubric','Define success, failure, and safety criteria.','Ready','James Bowen','2026-10-24','Medium'),
('Test shared persistence','Verify updates across two authenticated sessions.','Review','Sabari Sathya Udayachandran','2026-10-25','High'),
('Record final walkthrough','Capture a concise demo for cohort review.','Backlog','Tiffany Meyers','2026-10-29','Medium'),
('Confirm API allowance','Waiting on project constraint clarification.','Blocked','Nilesh Shrimali','2026-10-21','Low');
insert into public.decisions (title, context, outcome, decided_on, owner) values
('Prototype one narrow workflow','Breadth would weaken the evaluation window.','Build one end-to-end path with visible human approval.','2026-10-14','Group 27');
insert into public.meetings (title, scheduled_at, agenda, notes) values
('Weekly studio','2026-10-22T17:00:00Z','Prototype review · blockers · next experiment','Bring one concrete user journey and one open question.');
insert into public.resources (title, category, note) values
('Project brief','Brief','Add the private Drive URL after setup.');
insert into public.polls (question, options, votes, status) values
('Which day works for the rehearsal?','["Tuesday","Wednesday","Thursday"]','{"Tuesday":2,"Wednesday":4,"Thursday":1}','Open');
insert into public.team_members (name, role, email, linkedin, location) values
('Vishal Gadhia','Team member','vishal.gadhia@gmail.com','https://www.linkedin.com/in/vishalgadhia','Bolingbrook, IL'),
('Abish Vazhayil','Team member','absvaz@gmail.com','https://www.linkedin.com/in/abishvazhayil','Buffalo Grove, IL'),
('James Bowen','Coordinator','jsbowenpe@gmail.com','https://www.linkedin.com/in/jim-bowen-360b6112','Chatsworth, IL'),
('Sabari Sathya Udayachandran','Team member','sabarisathya@gmail.com','https://www.linkedin.com/in/sabari-sathya-pmp-71071954/','Chicago, IL'),
('Tiffany Meyers','Team member','meyers.tiffany@gmail.com','https://www.linkedin.com/in/tiffanymeyers','Chicago, IL'),
('Nilesh Shrimali','Team member','nshrimali@salesforce.com','https://www.linkedin.com/in/nilesh-shrimali','Naperville, IL');
