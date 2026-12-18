package com.jobportal.controller;

import com.jobportal.model.Job;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/jobs")
@CrossOrigin(origins = "*", maxAge = 3600)
public class JobController {

    @Autowired
    private JobService jobService;

    @Autowired
    private ApplicationRepository applicationRepository;

    private Set<Long> getAppliedJobIdSet(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return Set.of();
        }
        boolean isJobSeeker = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_JOBSEEKER"));
        if (!isJobSeeker) {
            return Set.of();
        }
        return new HashSet<>(applicationRepository.findAppliedJobIdsByApplicantEmail(authentication.getName()));
    }

    private void populateHasApplied(Page<Job> jobs, Authentication authentication) {
        Set<Long> appliedIds = getAppliedJobIdSet(authentication);
        if (!appliedIds.isEmpty()) {
            jobs.forEach(job -> job.setHasApplied(appliedIds.contains(job.getId())));
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllJobs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            Authentication authentication) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).descending());
        Page<Job> jobs = jobService.findAllActiveJobs(pageable);
        populateHasApplied(jobs, authentication);
        return ResponseEntity.ok(jobs);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getJobById(@PathVariable Long id, Authentication authentication) {
        Job job = jobService.findById(id);
        Set<Long> appliedIds = getAppliedJobIdSet(authentication);
        job.setHasApplied(appliedIds.contains(job.getId()));
        return ResponseEntity.ok(job);
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchJobs(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Job> jobs = jobService.searchJobs(keyword, pageable);
        populateHasApplied(jobs, authentication);
        return ResponseEntity.ok(jobs);
    }

    @GetMapping("/company/{companyId}")
    public ResponseEntity<?> getJobsByCompany(
            @PathVariable Long companyId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Job> jobs = jobService.findByCompanyId(companyId, pageable);
        populateHasApplied(jobs, authentication);
        return ResponseEntity.ok(jobs);
    }

    @GetMapping("/search/advanced")
    public ResponseEntity<?> advancedSearch(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) List<Job.JobType> jobTypes,
            @RequestParam(required = false) Job.JobType jobType,
            @RequestParam(required = false) Job.WorkMode workMode,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String experienceLevel,
            @RequestParam(defaultValue = "latest") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        List<Job.JobType> effectiveJobTypes = jobTypes;
        if ((effectiveJobTypes == null || effectiveJobTypes.isEmpty()) && jobType != null) {
            effectiveJobTypes = List.of(jobType);
        }

        Sort sort = switch (sortBy) {
            case "oldest" -> Sort.by("createdAt").ascending();
            case "salaryHigh" -> Sort.by(Sort.Order.desc("salaryMax"), Sort.Order.desc("salaryMin"));
            case "salaryLow" -> Sort.by(Sort.Order.asc("salaryMin"), Sort.Order.asc("salaryMax"));
            default -> Sort.by("createdAt").descending();
        };

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Job> jobs = jobService.advancedSearch(keyword, location, effectiveJobTypes, workMode, category, experienceLevel, pageable);
        populateHasApplied(jobs, authentication);
        return ResponseEntity.ok(jobs);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<?> createJob(@RequestBody Job job) {
        Job savedJob = jobService.createJob(job);
        return ResponseEntity.ok(savedJob);
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYER')")
    public ResponseEntity<?> getJobsByStatus(@PathVariable Job.JobStatus status) {
        return ResponseEntity.ok(jobService.findByStatus(status));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateJobStatus(@PathVariable Long id, @RequestParam Job.JobStatus status) {
        Job updatedJob = jobService.updateJobStatus(id, status);
        return ResponseEntity.ok(updatedJob);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<?> updateJob(@PathVariable Long id, @RequestBody Job jobDetails) {
        Job updatedJob = jobService.updateJob(id, jobDetails);
        return ResponseEntity.ok(updatedJob);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('EMPLOYER', 'ADMIN')")
    public ResponseEntity<?> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.ok("Job deleted successfully");
    }
}
