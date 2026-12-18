package com.jobportal.config;

import com.jobportal.model.Role;
import com.jobportal.model.User;
import com.jobportal.repository.CVTemplateRepository;
import com.jobportal.repository.CompanyRepository;
import com.jobportal.repository.RoleRepository;
import com.jobportal.repository.SystemSettingRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.model.Company;
import com.jobportal.model.CVTemplate;
import com.jobportal.model.SystemSetting;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Component
public class DataInitializer implements CommandLineRunner {

        private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

        private final UserRepository userRepository;
        private final RoleRepository roleRepository;
        private final CVTemplateRepository cvTemplateRepository;
        private final SystemSettingRepository systemSettingRepository;
        private final CompanyRepository companyRepository;
        private final PasswordEncoder passwordEncoder;

        public DataInitializer(UserRepository userRepository,
                        RoleRepository roleRepository,
                        CVTemplateRepository cvTemplateRepository,
                        SystemSettingRepository systemSettingRepository,
                        CompanyRepository companyRepository,
                        PasswordEncoder passwordEncoder) {
                this.userRepository = userRepository;
                this.roleRepository = roleRepository;
                this.cvTemplateRepository = cvTemplateRepository;
                this.systemSettingRepository = systemSettingRepository;
                this.companyRepository = companyRepository;
                this.passwordEncoder = passwordEncoder;
        }

        @Override
        @Transactional
        public void run(String... args) throws Exception {
                ensureRole(Role.RoleName.ROLE_ADMIN, "System Administrator");
                ensureRole(Role.RoleName.ROLE_EMPLOYER, "Employer User");
                ensureRole(Role.RoleName.ROLE_JOBSEEKER, "Job Seeker User");

                // Initialize Admin User
                User admin = userRepository.findByEmail("admin@sjp.com").orElse(null);
                if (admin == null) {
                        admin = createUser("admin@sjp.com", "admin123", "System", "Admin",
                                        Role.RoleName.ROLE_ADMIN);
                        logger.info("Default admin user initialized (admin@sjp.com)");
                }
                ensureUserRoleAndStatus(admin, Role.RoleName.ROLE_ADMIN);
                userRepository.save(admin);

                // Initialize Employer Demo User
                User employer = userRepository.findByEmail("hr@techcorp.com").orElse(null);
                if (employer == null) {
                        employer = createUser("hr@techcorp.com", "employer123", "TechCorp", "HR",
                                        Role.RoleName.ROLE_EMPLOYER);
                        logger.info("Demo employer user initialized (hr@techcorp.com)");
                }
                ensureUserRoleAndStatus(employer, Role.RoleName.ROLE_EMPLOYER);
                employer = userRepository.save(employer);

                Long employerId = employer.getId();
                if (employerId != null && !companyRepository.existsByUserId(employerId)) {
                        companyRepository.save(Company.builder()
                                        .user(employer)
                                        .name("AddisTech Solutions")
                                        .industry("Technology")
                                        .companySize("1000-5000")
                                        .city("Addis Ababa")
                                        .country("Ethiopia")
                                        .isVerified(true)
                                        .verificationStatus(Company.VerificationStatus.APPROVED)
                                        .build());
                        logger.info("Demo company initialized for TechCorp.");
                }

                // Initialize Job Seeker Demo User
                User seeker = userRepository.findByEmail("john@example.com").orElse(null);
                if (seeker == null) {
                        seeker = createUser("john@example.com", "seeker123", "John", "Doe",
                                        Role.RoleName.ROLE_JOBSEEKER);
                        logger.info("Demo job seeker user initialized (john@example.com)");
                }
                ensureUserRoleAndStatus(seeker, Role.RoleName.ROLE_JOBSEEKER);
                userRepository.save(seeker);

                // Initialize CV Templates
                Set<String> templateNames = cvTemplateRepository.findAll().stream()
                                .map(CVTemplate::getName)
                                .collect(java.util.stream.Collectors.toSet());
                if (!templateNames.contains("Professional Modern")) {
                        cvTemplateRepository.save(CVTemplate.builder()
                                        .name("Professional Modern")
                                        .status("Active")
                                        .color("#2c3e50")
                                        .layouts("2-Column")
                                        .description("Personal Info, Education, Skills, Work Exp, Certifications.")
                                        .build());
                }
                if (!templateNames.contains("Clean Minimalist")) {
                        cvTemplateRepository.save(CVTemplate.builder()
                                        .name("Clean Minimalist")
                                        .status("Active")
                                        .color("#1abc9c")
                                        .layouts("1-Column")
                                        .description("Personal Info, Summary, Experience, Education.")
                                        .build());
                }

                // Initialize System Settings
                ensureSetting("website_name", "ET Job Connect", "General");
                ensureSetting("support_email", "support@etjobconnect.et", "General");
                ensureSetting("language", "English", "General");
                ensureSetting("timezone", "(GMT+03:00) Addis Ababa", "General");
                ensureSetting("default_location", "Addis Ababa, Ethiopia", "General");
                ensureSetting("default_currency", "ETB", "General");
        }

        private User createUser(String email, String rawPassword, String firstName, String lastName,
                        Role.RoleName roleName) {
                Role role = roleRepository.findByName(roleName)
                                .orElseThrow(() -> new IllegalStateException("Required role not found: " + roleName));
                Set<Role> roles = new HashSet<>();
                roles.add(role);

                User user = User.builder()
                                .email(email)
                                .password(passwordEncoder.encode(rawPassword))
                                .firstName(firstName)
                                .lastName(lastName)
                                .isActive(true)
                                .isVerified(true)
                                .isEmailVerified(true)
                                .roles(roles)
                                .build();
                return userRepository.save(user);
        }

        private void ensureRole(Role.RoleName name, String description) {
                if (roleRepository.findByName(name).isEmpty()) {
                        roleRepository.save(Role.builder().name(name).description(description).build());
                }
        }

        private void ensureUserRoleAndStatus(User user, Role.RoleName roleName) {
                Role role = roleRepository.findByName(roleName)
                                .orElseThrow(() -> new IllegalStateException("Required role not found: " + roleName));
                Set<Role> roles = user.getRoles();
                if (roles == null) {
                        roles = new HashSet<>();
                        user.setRoles(roles);
                }
                boolean hasRole = roles.stream()
                                .filter(existing -> existing != null)
                                .anyMatch(existing -> existing.getName() == roleName);
                if (!hasRole) {
                        roles.add(role);
                }
                user.setIsActive(true);
                user.setIsVerified(true);
                user.setIsEmailVerified(true);
        }

        private void ensureSetting(String key, String value, String category) {
                if (systemSettingRepository.findByKey(key).isEmpty()) {
                        systemSettingRepository.save(SystemSetting.builder()
                                        .key(key)
                                        .value(value)
                                        .category(category)
                                        .build());
                }
        }
}
