package com.hostel.dto;

import java.math.BigDecimal;

public record SummaryResponse(long totalStudents,
                              BigDecimal totalHostelFees,
                              BigDecimal feesCollected,
                              BigDecimal pendingFees) {
}
