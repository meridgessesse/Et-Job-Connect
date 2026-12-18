-- Sample Data for ET Job Connect Database
USE job_portal_db;

-- Insert Roles
INSERT INTO roles (name, description) VALUES
('ROLE_JOBSEEKER', 'Job Seeker who can search and apply for jobs'),
('ROLE_EMPLOYER', 'Employer who can post jobs and manage applications'),
('ROLE_ADMIN', 'System Administrator with full access');

-- Insert Sample Users (password is 'password123' encrypted with BCrypt)
INSERT INTO users (email, password, first_name, last_name, phone, city, state, country, is_active, is_verified, is_email_verified) VALUES
('admin@etjobconnect.et', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Abebe', 'Bikila', '+251911000001', 'Addis Ababa', 'Addis Ababa', 'Ethiopia', TRUE, TRUE, TRUE),
('dawit.tadesse@email.et', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Dawit', 'Tadesse', '+251911223344', 'Addis Ababa', 'Addis Ababa', 'Ethiopia', TRUE, TRUE, TRUE),
('tigist.alemayehu@email.et', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Tigist', 'Alemayehu', '+251912334455', 'Bahir Dar', 'Amhara', 'Ethiopia', TRUE, TRUE, TRUE),
('hr@addistech.et', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Addis', 'Tech', '+251913445566', 'Addis Ababa', 'Addis Ababa', 'Ethiopia', TRUE, TRUE, TRUE),
('careers@habeshadigital.et', '$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6', 'Habesha', 'Digital', '+251914556677', 'Hawassa', 'Sidama', 'Ethiopia', TRUE, TRUE, TRUE);

-- Assign Roles to Users
INSERT INTO user_roles (user_id, role_id) VALUES
(1, 3), -- Admin user
(2, 1), -- Dawit Tadesse - Job Seeker
(3, 1), -- Tigist Alemayehu - Job Seeker
(4, 2), -- AddisTech Solutions - Employer
(5, 2); -- Habesha Digital Plc - Employer

-- Insert Companies
INSERT INTO companies (user_id, name, description, industry, company_size, website, city, state, country, contact_phone, contact_email, is_verified, verification_status, verified_at) VALUES
(4, 'AddisTech Solutions PLC', 'Leading Ethiopian technology solutions provider specializing in fintech, cloud systems, and enterprise software.', 'Technology', '100-500', 'https://addistech.et', 'Addis Ababa', 'Addis Ababa', 'Ethiopia', '+251913445566', 'hr@addistech.et', TRUE, 'APPROVED', NOW()),
(5, 'Habesha Digital Ventures', 'Innovation-driven software development and digital transformation company serving East Africa.', 'Software Development', '50-200', 'https://habeshadigital.et', 'Hawassa', 'Sidama', 'Ethiopia', '+251914556677', 'careers@habeshadigital.et', TRUE, 'APPROVED', NOW());

-- Insert Jobs
INSERT INTO jobs (company_id, title, description, requirements, responsibilities, benefits, location, city, state, country, job_type, work_mode, category, experience_level, education_level, skills_required, salary_min, salary_max, salary_currency, salary_period, is_salary_negotiable, openings, application_deadline, is_active, status, published_at) VALUES
(1, 'Senior Full Stack Developer', 'We are looking for an experienced Full Stack Developer to build scalable fintech and enterprise platforms in Addis Ababa.',
'5+ years of experience in full-stack development\nProficiency in React, Spring Boot, and MySQL\nExperience with cloud platforms and REST APIs\nStrong problem-solving skills',
'Develop and maintain web applications\nCollaborate with cross-functional teams\nWrite clean, maintainable code\nParticipate in code reviews',
'Competitive ETB salary\nMedical insurance\nTransport allowance\nFlexible hybrid work hours\nProfessional development budget',
'Addis Ababa, Ethiopia', 'Addis Ababa', 'Addis Ababa', 'Ethiopia', 'FULL_TIME', 'HYBRID', 'Development', 'Senior Level', 'Bachelor',
'React, Java, Spring Boot, MySQL, Docker', 45000.00, 75000.00, 'ETB', 'MONTHLY', TRUE, 2, DATE_ADD(NOW(), INTERVAL 30 DAY), TRUE, 'OPEN', NOW()),

(1, 'Cloud & DevOps Engineer', 'Join our Addis Ababa engineering team as a DevOps Engineer to manage CI/CD pipelines and cloud infrastructure.',
'3+ years in DevOps/SRE role\nExperience with CI/CD pipelines\nKnowledge of containerization\nScripting skills (Python, Bash)',
'Manage cloud infrastructure\nImplement CI/CD pipelines\nMonitor system performance\nAutomate deployment processes',
'Competitive salary\nHealth benefits\nRemote flexibility\nLearning opportunities',
'Debre Birhan, Ethiopia', 'Debre Birhan', 'Amhara', 'Ethiopia', 'FULL_TIME', 'REMOTE', 'Development', 'Mid Level', 'Bachelor',
'AWS, Docker, Kubernetes, Linux, Python', 35000.00, 55000.00, 'ETB', 'MONTHLY', TRUE, 3, DATE_ADD(NOW(), INTERVAL 45 DAY), TRUE, 'OPEN', NOW()),

(2, 'Frontend React Developer', 'Looking for a creative Frontend Developer to craft modern, accessible web interfaces for Ethiopian businesses.',
'2+ years of frontend development\nExpert in React and modern CSS\nExperience with responsive design\nKnowledge of web accessibility',
'Build responsive web applications\nCollaborate with designers\nOptimize performance\nEnsure cross-browser compatibility',
'Flexible schedule\nRemote-first culture\nHealth insurance\nAnnual bonuses',
'Hawassa, Ethiopia', 'Hawassa', 'Sidama', 'Ethiopia', 'CONTRACT', 'REMOTE', 'Development', 'Mid Level', 'Bachelor',
'React, TypeScript, HTML5, CSS3, JavaScript', 28000.00, 42000.00, 'ETB', 'MONTHLY', FALSE, 1, DATE_ADD(NOW(), INTERVAL 30 DAY), TRUE, 'OPEN', NOW()),

(2, 'UX/UI Product Designer', 'Seeking a talented UX/UI Designer to create intuitive digital experiences for mobile and web platforms.',
'3+ years in UX/UI design\nProficiency in Figma and Adobe XD\nStrong portfolio\nUnderstanding of user-centered design',
'Create wireframes and prototypes\nConduct user research\nDesign intuitive interfaces\nCollaborate with development team',
'Creative environment\nFlexible hours\nProfessional growth\nHealth benefits',
'Bahir Dar, Ethiopia', 'Bahir Dar', 'Amhara', 'Ethiopia', 'FULL_TIME', 'HYBRID', 'Design', 'Mid Level', 'Bachelor',
'Figma, Adobe XD, User Research, Prototyping', 25000.00, 38000.00, 'ETB', 'MONTHLY', TRUE, 1, DATE_ADD(NOW(), INTERVAL 60 DAY), TRUE, 'OPEN', NOW());

-- Insert Sample CVs
INSERT INTO cvs (user_id, title, summary, experience, education, skills, is_default, is_public) VALUES
(2, 'Dawit Tadesse - Software Developer',
'Experienced full-stack developer with 6 years in web and enterprise software development in Ethiopia',
'Senior Developer at AddisTech (2022-Present)\nSoftware Engineer at Nile Systems (2019-2022)',
'BSc in Computer Science, Addis Ababa University (2019)',
'JavaScript, React, Java, Spring Boot, MySQL, AWS',
TRUE, TRUE),

(3, 'Tigist Alemayehu - Frontend Specialist',
'Creative frontend developer passionate about user experience and accessible web design',
'Frontend Developer at Bahir Dar Digital (2021-Present)\nJunior Developer at Lake Tech (2019-2021)',
'BSc in Software Engineering, Bahir Dar University (2019)',
'React, TypeScript, HTML5, CSS3, UI/UX Design',
TRUE, TRUE);

-- Insert Sample Applications
INSERT INTO applications (job_id, applicant_id, cv_id, cover_letter, status) VALUES
(1, 2, 1, 'I am excited to apply for the Senior Full Stack Developer position at AddisTech Solutions. With my experience in React and Spring Boot, I am confident I can contribute immediately.', 'SUBMITTED'),
(3, 3, 2, 'I am very interested in the Frontend React Developer role at Habesha Digital Ventures. My background in responsive React apps aligns well with your requirements.', 'REVIEWED');

-- Insert Sample Notifications
INSERT INTO notifications (user_id, title, message, type, is_read) VALUES
(2, 'Application Submitted', 'Your application for Senior Full Stack Developer has been submitted successfully.', 'JOB_APPLICATION', FALSE),
(3, 'Application Reviewed', 'Your application for Frontend React Developer has been reviewed by the employer.', 'APPLICATION_STATUS', FALSE),
(4, 'New Application', 'You have received a new application for Senior Full Stack Developer position.', 'JOB_APPLICATION', FALSE);

-- Insert Sample Blogs
INSERT INTO blogs (title, content, category, author, image_url, summary, created_at, updated_at) VALUES
('Top 10 Career Skills in Ethiopia for 2026', '<h3>Essential Skills for the Modern Workplace</h3><p>In 2026, Ethiopian employers are seeking a blend of digital fluency, software engineering, and strong communication skills.</p><h4>1. Digital & AI Literacy</h4><p>Understanding how to leverage modern digital tools to boost productivity is essential...</p>', 'Career Advice', 'Selamawit Bekele', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80', 'The Ethiopian job market is evolving rapidly. Discover the essential technical and soft skills that will set you apart in 2026.', NOW(), NOW()),
('How to Ace Your Remote Job Interview', '<h3>Mastering Virtual Selection</h3><p>Remote interviews require preparation—from reliable connectivity to clear communication and structured answers.</p><h4>Lighting & Audio</h4><p>Ensure a quiet space and clear audio so interviewers can focus on your strengths...</p>', 'Interview Tips', 'Yohannes Girma', 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=800&q=80', 'Remote and hybrid roles are growing across Addis Ababa, Hawassa, and Bahir Dar. Learn how to prepare for a standout virtual interview.', NOW(), NOW()),
('The Future of Work in East Africa: Hybrid Models', '<h3>The Shift in Workplace Culture</h3><p>Flexible hybrid models are helping Ethiopian tech and service companies attract top talent nationwide.</p>', 'Industry Trends', 'Meron Hailu', 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80', 'Explore how leading Ethiopian employers are adopting hybrid work models to keep teams productive and engaged.', NOW(), NOW());
