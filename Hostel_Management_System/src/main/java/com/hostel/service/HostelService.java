package com.hostel.service;

import com.hostel.dto.SummaryResponse;
import com.hostel.model.HostelStudent;

import java.util.List;

public interface HostelService {
    HostelStudent addStudent(HostelStudent student);
    List<HostelStudent> getAllStudents();
    HostelStudent getStudentById(Long id);
    HostelStudent updateStudent(Long id, HostelStudent student);
    void deleteStudent(Long id);
    List<HostelStudent> searchByName(String name);
    List<HostelStudent> getByRoom(String roomNumber);
    SummaryResponse getSummary();
}
