package com.hostel.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "HostelStudents")
public class HostelStudent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @NotBlank(message = "Student name is required")
    @Pattern(regexp = "^[A-Za-z]+(?: [A-Za-z]+)*$",
             message = "Student name must contain English letters only, with single spaces between names")
    @Column(name = "student_name", nullable = false, length = 100)
    private String studentName;

    @NotBlank(message = "Room number is required")
    @Pattern(regexp = "^(101|102|103|104|105|106|107|108|109|110|201|202|203|204|205|206|207|208|209|210)$",
             message = "Please select a valid room number")
    @Column(name = "room_number", nullable = false, length = 20)
    private String roomNumber;

    @NotNull(message = "Admission date is required")
    @Column(name = "admission_date", nullable = false)
    private LocalDate admissionDate;

    @NotNull(message = "Total fees is required")
    @DecimalMin(value = "0.0", message = "Total fees cannot be negative")
    @Column(name = "total_fees", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalFees;

    @NotNull(message = "Fees paid is required")
    @DecimalMin(value = "0.0", message = "Fees paid cannot be negative")
    @Column(name = "fees_paid", nullable = false, precision = 12, scale = 2)
    private BigDecimal feesPaid;

    // Always calculated on the server: totalFees - feesPaid
    @Column(name = "pending_fees", nullable = false, precision = 12, scale = 2)
    private BigDecimal pendingFees = BigDecimal.ZERO;

    @PrePersist
    @PreUpdate
    public void calculatePending() {
        if (totalFees != null && feesPaid != null) {
            this.pendingFees = totalFees.subtract(feesPaid);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    public LocalDate getAdmissionDate() { return admissionDate; }
    public void setAdmissionDate(LocalDate admissionDate) { this.admissionDate = admissionDate; }
    public BigDecimal getTotalFees() { return totalFees; }
    public void setTotalFees(BigDecimal totalFees) { this.totalFees = totalFees; }
    public BigDecimal getFeesPaid() { return feesPaid; }
    public void setFeesPaid(BigDecimal feesPaid) { this.feesPaid = feesPaid; }
    public BigDecimal getPendingFees() { return pendingFees; }
    public void setPendingFees(BigDecimal pendingFees) { this.pendingFees = pendingFees; }
}
