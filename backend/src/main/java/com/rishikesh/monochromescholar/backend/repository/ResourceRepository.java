package com.rishikesh.monochromescholar.backend.repository;

import com.rishikesh.monochromescholar.backend.entity.Resource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long> {

        List<Resource> findBySemesterAndStatus(Integer semester, Resource.ApprovalStatus status);

        List<Resource> findBySubjectIgnoreCaseAndStatus(String subject, Resource.ApprovalStatus status);

        List<Resource> findByStatus(Resource.ApprovalStatus status);

        List<Resource> findBySemesterAndSubjectIgnoreCaseAndStatus(
                        Integer semester, String subject, Resource.ApprovalStatus status);

        List<Resource> findByTypeAndStatus(Resource.ResourceType type, Resource.ApprovalStatus status);

        @Query("SELECT r FROM Resource r WHERE " +
                        "LOWER(r.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
                        "LOWER(r.subject) LIKE LOWER(CONCAT('%', :query, '%'))")
        List<Resource> searchOverall(@Param("query") String query);

        List<Resource> findByUploadedByUidOrderByCreatedAtDesc(String uid);
}
