package com.hostel.repository;

import com.hostel.model.HostelStudent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface HostelRepository extends JpaRepository<HostelStudent, Long> {

    List<HostelStudent> findByStudentNameContainingIgnoreCase(String name);

    List<HostelStudent> findByRoomNumberIgnoreCase(String roomNumber);

    @Query("select coalesce(sum(s.totalFees), 0) from HostelStudent s")
    BigDecimal sumTotalFees();

    @Query("select coalesce(sum(s.feesPaid), 0) from HostelStudent s")
    BigDecimal sumFeesPaid();

    @Query("select coalesce(sum(s.pendingFees), 0) from HostelStudent s")
    BigDecimal sumPendingFees();
}
